const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

/**
 * Validates the X-Twilio-Signature header using HMAC-SHA1 per Twilio's spec.
 * https://www.twilio.com/docs/usage/security#validating-requests
 */
async function validateTwilioSignature(
  authToken: string,
  twilioSignature: string,
  url: string,
  params: Record<string, string>
): Promise<boolean> {
  // Build the string to sign: URL + sorted key+value pairs
  const sortedKeys = Object.keys(params).sort();
  let str = url;
  for (const key of sortedKeys) {
    str += key + params[key];
  }

  const encoder = new TextEncoder();
  const keyData = encoder.encode(authToken);
  const msgData = encoder.encode(str);

  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"]
  );

  const signatureBuffer = await crypto.subtle.sign("HMAC", cryptoKey, msgData);
  const signatureBytes = new Uint8Array(signatureBuffer);
  // Convert to Base64
  const computed = btoa(String.fromCharCode(...signatureBytes));

  return computed === twilioSignature;
}

/**
 * Twilio Voice URL webhook.
 *
 * Twilio calls this endpoint when an outbound call is placed via the
 * Voice SDK (device.connect). It reads the `To` parameter (the lead's
 * phone number) that was passed in device.connect({ params: { To } })
 * and responds with TwiML instructing Twilio to dial that number.
 *
 * Point your TwiML App's Voice URL to:
 *   https://<project-ref>.supabase.co/functions/v1/twilio-voice
 * HTTP method: POST
 */
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authToken = Deno.env.get("TWILIO_AUTH_TOKEN");
    const twilioSignature = req.headers.get("X-Twilio-Signature");

    // Read raw body once — needed both for signature validation and param parsing
    const rawBody = await req.text();
    const params = new URLSearchParams(rawBody);
    const paramsObj = Object.fromEntries(params.entries());

    // Validate Twilio signature when authToken is configured and signature is present
    if (authToken && twilioSignature) {
      const isValid = await validateTwilioSignature(
        authToken,
        twilioSignature,
        req.url,
        paramsObj
      );

      if (!isValid) {
        console.error("twilio-voice: invalid Twilio signature — request rejected");
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?><Response><Say>Forbidden.</Say></Response>`,
          { status: 403, headers: { ...corsHeaders, "Content-Type": "text/xml" } }
        );
      }
    } else if (!authToken) {
      // Auth token not configured — log warning but allow through to avoid breaking production
      console.warn("twilio-voice: TWILIO_AUTH_TOKEN not set, skipping signature validation");
    }

    let to: string | null = null;

    const contentType = req.headers.get("content-type") ?? "";

    if (
      contentType.includes("application/x-www-form-urlencoded") ||
      contentType === ""
    ) {
      to = params.get("To");
    } else if (contentType.includes("application/json")) {
      try {
        const body = JSON.parse(rawBody);
        to = body?.To ?? null;
      } catch {
        to = params.get("To");
      }
    } else {
      to = params.get("To");
    }

    // Final fallback: read from URL query params (handles HTTP GET from Twilio)
    if (!to) {
      const url = new URL(req.url);
      to = url.searchParams.get("To");
    }

    if (!to) {
      console.error("twilio-voice: missing 'To' parameter");
      return new Response(
        `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say>Sorry, we could not connect your call. No destination number provided.</Say>
</Response>`,
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "text/xml" },
        }
      );
    }

    console.log(`twilio-voice: dialling ${to}`);

    // Strip any spaces from UAE numbers so Twilio formats correctly
    const cleanTo = to.replace(/\s+/g, "");

    const transcriptUrl = `wss://suupyjhfavhledfjnjma.supabase.co/functions/v1/transcript-stream?callSid=${paramsObj["CallSid"] || "unknown"}&role=twilio`;

    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Start>
    <Stream url="${transcriptUrl}" track="both_channels" />
  </Start>
  <Dial callerId="${Deno.env.get("TWILIO_CALLER_ID") ?? ""}">
    <Number>${cleanTo}</Number>
  </Dial>
</Response>`;

    return new Response(twiml, {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "text/xml" },
    });
  } catch (err) {
    console.error("twilio-voice error:", err);
    return new Response(
      `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say>An internal error occurred. Please try again.</Say>
</Response>`,
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "text/xml" },
      }
    );
  }
});

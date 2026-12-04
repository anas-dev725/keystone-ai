/**
 * Real-time transcription relay with both-channel support:
 * - Browser connects with ?callSid=X&role=browser
 * - Twilio Media Stream connects with ?callSid=X&role=twilio (via <Stream track="both_channels">)
 * - Inbound audio (client) and outbound audio (agent) each get their own Deepgram connection
 * - Transcription results are relayed back to the browser WebSocket
 */

const sessions = new Map<string, {
  browserWs: WebSocket | null;
  twilioWs: WebSocket | null;
  deepgramInbound: WebSocket | null;  // Client audio
  deepgramOutbound: WebSocket | null; // Agent audio
  streamSid: string | null;
}>();

function getOrCreateSession(callSid: string) {
  if (!sessions.has(callSid)) {
    sessions.set(callSid, {
      browserWs: null, twilioWs: null,
      deepgramInbound: null, deepgramOutbound: null,
      streamSid: null,
    });
  }
  return sessions.get(callSid)!;
}

function cleanupSession(callSid: string) {
  const session = sessions.get(callSid);
  if (session) {
    try { session.deepgramInbound?.close(); } catch {}
    try { session.deepgramOutbound?.close(); } catch {}
    sessions.delete(callSid);
  }
}

function sendToBrowser(session: ReturnType<typeof getOrCreateSession>, speaker: string, text: string) {
  if (session.browserWs && session.browserWs.readyState === WebSocket.OPEN) {
    session.browserWs.send(JSON.stringify({ speaker, text }));
  }
}

function createDeepgramConnection(callSid: string, label: "Client" | "Agent"): WebSocket | null {
  const session = getOrCreateSession(callSid);
  const DEEPGRAM_API_KEY = Deno.env.get("DEEPGRAM_API_KEY");

  if (!DEEPGRAM_API_KEY) {
    console.error("DEEPGRAM_API_KEY not configured");
    sendToBrowser(session, "System", "Transcription unavailable: API key not configured");
    return null;
  }

  const dgUrl = "wss://api.deepgram.com/v1/listen?" + new URLSearchParams({
    encoding: "mulaw",
    sample_rate: "8000",
    channels: "1",
    model: "nova-2",
    punctuate: "true",
    smart_format: "true",
    interim_results: "false",
    utterance_end_ms: "1500",
    vad_events: "false",
  }).toString();

  const dgWs = new WebSocket(dgUrl, ["token", DEEPGRAM_API_KEY]);

  dgWs.onopen = () => {
    console.log(`[${callSid}] Deepgram ${label} connected`);
  };

  dgWs.onmessage = (event) => {
    try {
      const result = JSON.parse(event.data);
      const transcript = result.channel?.alternatives?.[0]?.transcript;
      if (transcript && transcript.trim()) {
        sendToBrowser(session, label, transcript.trim());
      }
    } catch (e) {
      console.error(`[${callSid}] Deepgram ${label} parse error:`, e);
    }
  };

  dgWs.onerror = (e) => {
    console.error(`[${callSid}] Deepgram ${label} error:`, e);
  };

  dgWs.onclose = () => {
    console.log(`[${callSid}] Deepgram ${label} disconnected`);
  };

  return dgWs;
}

Deno.serve(async (req) => {
  const upgrade = req.headers.get("upgrade") || "";
  if (upgrade.toLowerCase() !== "websocket") {
    return new Response("Expected WebSocket upgrade", { status: 426 });
  }

  const url = new URL(req.url);
  const callSid = url.searchParams.get("callSid") || "unknown";
  const role = url.searchParams.get("role") || "browser";

  const { socket, response } = Deno.upgradeWebSocket(req);

  if (role === "browser") {
    const session = getOrCreateSession(callSid);
    session.browserWs = socket;

    socket.onopen = () => {
      console.log(`[${callSid}] Browser WS connected`);
      sendToBrowser(session, "System", "Waiting for call audio...");
    };

    socket.onclose = () => {
      console.log(`[${callSid}] Browser WS closed`);
      if (session.browserWs === socket) session.browserWs = null;
    };

    socket.onerror = (e) => console.error(`[${callSid}] Browser WS error:`, e);

  } else if (role === "twilio") {
    const session = getOrCreateSession(callSid);
    session.twilioWs = socket;

    socket.onopen = () => {
      console.log(`[${callSid}] Twilio Media Stream connected`);
    };

    socket.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);

        switch (msg.event) {
          case "connected":
            console.log(`[${callSid}] Twilio stream connected`);
            break;

          case "start":
            session.streamSid = msg.streamSid;
            console.log(`[${callSid}] Twilio stream started, streamSid: ${msg.streamSid}`);
            // Create two Deepgram connections — one per track
            session.deepgramInbound = createDeepgramConnection(callSid, "Client");
            session.deepgramOutbound = createDeepgramConnection(callSid, "Agent");
            sendToBrowser(session, "System", "Live transcription active");
            break;

          case "media": {
            // Route audio to the correct Deepgram connection based on track
            const track = msg.media?.track; // "inbound" or "outbound"
            const audioBuffer = Uint8Array.from(atob(msg.media.payload), c => c.charCodeAt(0));

            if (track === "outbound") {
              // Agent's voice (outbound from Twilio = what the agent is saying)
              if (session.deepgramOutbound && session.deepgramOutbound.readyState === WebSocket.OPEN) {
                session.deepgramOutbound.send(audioBuffer);
              }
            } else {
              // Client's voice (inbound = what the client is saying)
              if (session.deepgramInbound && session.deepgramInbound.readyState === WebSocket.OPEN) {
                session.deepgramInbound.send(audioBuffer);
              }
            }
            break;
          }

          case "stop":
            console.log(`[${callSid}] Twilio stream stopped`);
            try { session.deepgramInbound?.send(new Uint8Array(0)); } catch {}
            try { session.deepgramOutbound?.send(new Uint8Array(0)); } catch {}
            sendToBrowser(session, "System", "Call audio stream ended");
            break;

          default:
            break;
        }
      } catch (e) {
        console.error(`[${callSid}] Twilio message parse error:`, e);
      }
    };

    socket.onclose = () => {
      console.log(`[${callSid}] Twilio WS closed`);
      cleanupSession(callSid);
    };

    socket.onerror = (e) => console.error(`[${callSid}] Twilio WS error:`, e);
  }

  return response;
});

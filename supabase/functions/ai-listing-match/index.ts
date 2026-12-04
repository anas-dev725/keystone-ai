import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const AI_GATEWAY_API_KEY = Deno.env.get("AI_GATEWAY_API_KEY");
    if (!AI_GATEWAY_API_KEY) {
      return new Response(
        JSON.stringify({ error: "AI_GATEWAY_API_KEY is not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { type, buyerProfile, listing, sentiment } = await req.json();

    if (type === "justification") {
      const prompt = `You are a UAE real estate advisor writing an internal analysis (NOT a message to the client).

Buyer Profile:
- Name: ${buyerProfile.name}
- Budget: ${buyerProfile.budget}
- Timeline: ${buyerProfile.timeline}
- Preferred locations: ${buyerProfile.locations?.join(", ") || "Not specified"}
- Bedrooms needed: ${buyerProfile.beds || "Not specified"}
- Must-haves: ${buyerProfile.mustHaves?.join(", ") || "None specified"}
- Key objections: ${buyerProfile.objections?.join(", ") || "None"}

Property:
- Title: ${listing.title || listing.address}
- Price: AED ${listing.price?.toLocaleString()}
- Location: ${listing.address}
- Bedrooms: ${listing.beds}, Bathrooms: ${listing.baths}
- Size: ${listing.sqft} sqft
- Type: ${listing.type}
- Amenities: ${listing.amenities?.join(", ") || "Not listed"}
- Description: ${(listing.description || "").slice(0, 300)}

Write a concise 3-4 sentence analysis starting with "This property..." explaining why it fits this buyer. Reference their budget, location preferences, and must-haves. If there are risks or objection matches, mention them briefly. Be specific, not generic.

IMPORTANT RULES:
- Do NOT start with "Dear" or any greeting — this is an internal note, not a client message
- Do NOT use any asterisks or markdown formatting (no **, no *, no #)
- Write in plain text only
- Start directly with "This property..."`;


      const response = await fetch((Deno.env.get("AI_GATEWAY_URL") || "https://api.openai.com/v1/chat/completions"), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${AI_GATEWAY_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [{ role: "user", content: prompt }],
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          return new Response(JSON.stringify({ error: "Rate limited, please try again later." }), {
            status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (response.status === 402) {
          return new Response(JSON.stringify({ error: "Payment required." }), {
            status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const t = await response.text();
        console.error("AI gateway error:", response.status, t);
        return new Response(JSON.stringify({ error: "AI gateway error" }), {
          status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const data = await response.json();
      const justification = data.choices?.[0]?.message?.content || "No justification generated.";

      return new Response(
        JSON.stringify({ justification }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (type === "pitch") {
      const buyerType = (() => {
        const budgetMatch = buyerProfile.budget?.match(/[\d.]+/g);
        const maxBudget = budgetMatch ? Math.max(...budgetMatch.map(Number)) : 0;
        if (maxBudget >= 8) return "Luxury";
        if (buyerProfile.mustHaves?.some((m: string) => /roi|invest|rental/i.test(m))) return "Investor";
        return "Budget-Conscious";
      })();

      const prompt = `You are a top UAE real estate agent drafting a personalized message to share a property with a client.

Client Profile:
- Name: ${buyerProfile.name}
- Type: ${buyerType} buyer
- Budget: ${buyerProfile.budget}
- Call sentiment: ${sentiment || "Neutral"}
- Must-haves: ${buyerProfile.mustHaves?.join(", ") || "Not specified"}

Property:
- Title: ${listing.title || listing.address}
- Price: AED ${listing.price?.toLocaleString()}
- Location: ${listing.address}
- Beds: ${listing.beds} | Baths: ${listing.baths} | ${listing.sqft} sqft
- Type: ${listing.type}

Write a warm, professional property pitch message with this EXACT structure:

Line 1: A warm greeting using the client's first name
(blank line)
Line 2-4: The main pitch body (2-3 sentences) explaining why this property fits them, referencing their must-haves and budget
(blank line)
Line 5: A clear call-to-action to schedule a viewing

IMPORTANT RULES:
- Use line breaks between sections
- Do NOT include a subject line
- Do NOT use any asterisks or markdown formatting (no **, no *, no #)
- Write in plain text only, no bold or italic markers`;

      const response = await fetch((Deno.env.get("AI_GATEWAY_URL") || "https://api.openai.com/v1/chat/completions"), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${AI_GATEWAY_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [{ role: "user", content: prompt }],
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          return new Response(JSON.stringify({ error: "Rate limited." }), {
            status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const t = await response.text();
        console.error("AI error:", response.status, t);
        return new Response(JSON.stringify({ error: "AI error" }), {
          status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const data = await response.json();
      const pitch = data.choices?.[0]?.message?.content || "Check out this property!";

      return new Response(
        JSON.stringify({ pitch }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Invalid type. Use 'justification' or 'pitch'." }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

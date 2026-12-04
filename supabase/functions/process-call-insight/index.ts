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
    const { callId, leadName, transcript, duration } = await req.json();
    if (!callId || !transcript) {
      return new Response(JSON.stringify({ error: "callId and transcript required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const AI_GATEWAY_API_KEY = Deno.env.get("AI_GATEWAY_API_KEY");
    if (!AI_GATEWAY_API_KEY) {
      return new Response(JSON.stringify({ error: "AI_GATEWAY_API_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch lead's budget from DB to enrich AI insights if needed
    const { data: callRow } = await supabase.from("calls").select("lead_id").eq("id", callId).single();
    let leadBudget: string | null = null;
    if (callRow?.lead_id) {
      const { data: leadRow } = await supabase.from("leads").select("budget").eq("id", callRow.lead_id).single();
      leadBudget = leadRow?.budget || null;
    }

    // Use tool calling to extract structured data
    const systemPrompt = `You are an AI assistant analyzing a real estate sales call transcript from a UAE property brokerage. Extract structured buyer intelligence from the conversation.`;

    const userPrompt = `Analyze this call transcript between an agent and ${leadName || "a client"}. Duration: ${duration || "unknown"}.

TRANSCRIPT:
${transcript}

Extract the buyer's requirements and call details using the provided tool.`;

    const response = await fetch((Deno.env.get("AI_GATEWAY_URL") || "https://api.openai.com/v1/chat/completions"), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${AI_GATEWAY_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "extract_call_insights",
              description: "Extract structured buyer insights from a real estate call transcript.",
              parameters: {
                type: "object",
                properties: {
                  sentiment: {
                    type: "string",
                    enum: ["Positive", "Neutral", "Negative"],
                    description: "Overall sentiment of the buyer during the call",
                  },
                  summary: {
                    type: "string",
                    description: "Exactly 3 concise sentences summarizing what was discussed, what the buyer wants, and next steps",
                  },
                  budget: {
                    type: "string",
                    description: "Budget range mentioned, e.g. 'AED 1.5M - AED 2M'. If not mentioned, say 'Not specified'",
                  },
                  timeline: {
                    type: "string",
                    description: "Purchase timeline, e.g. '2 months', '6 months'. If not mentioned, say 'Not specified'",
                  },
                  location: {
                    type: "array",
                    items: { type: "string" },
                    description: "Preferred locations/areas mentioned",
                  },
                  beds: {
                    type: "string",
                    description: "Bedroom requirement, e.g. '2', '3+'. If not mentioned, say '—'",
                  },
                  must_haves: {
                    type: "array",
                    items: { type: "string" },
                    description: "Must-have features like 'Sea Views', 'Private Pool', 'Covered Parking'",
                  },
                  objections: {
                    type: "array",
                    items: { type: "string" },
                    description: "Concerns or objections raised by the buyer",
                  },
                  financing_type: {
                    type: "string",
                    description: "Financing preference: 'Cash Buyer', 'Mortgage (Pre-approved)', 'Mortgage (Exploring)', or 'Not specified'",
                  },
                  key_insight: {
                    type: "string",
                    description: "One powerful sentence capturing the buyer's core motivation or deal-breaker for the agent to act on",
                  },
                },
                required: ["sentiment", "summary", "budget", "timeline", "location", "beds", "must_haves", "objections", "financing_type", "key_insight"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "extract_call_insights" } },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("AI gateway error:", response.status, errText);
      // Still update with basic info so the row isn't stuck
      await supabase.from("calls").update({
        sentiment: "Neutral",
        summary: `Call with ${leadName || "client"} completed. Duration: ${duration}.`,
      }).eq("id", callId);
      return new Response(JSON.stringify({ error: "AI processing failed, basic update applied" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiData = await response.json();
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];

    let insights: Record<string, unknown>;
    if (toolCall?.function?.arguments) {
      insights = JSON.parse(toolCall.function.arguments);
    } else {
      // Fallback
      insights = {
        sentiment: "Neutral",
        summary: `Call with ${leadName || "client"} completed. Duration: ${duration}.`,
        budget: "Not specified",
        timeline: "Not specified",
        location: [],
        beds: "—",
        must_haves: [],
        objections: [],
        financing_type: "Not specified",
        key_insight: "No specific insight extracted.",
      };
    }

    // Enrich budget from leads table if AI couldn't extract it
    if ((!insights.budget || insights.budget === "Not specified") && leadBudget) {
      insights.budget = leadBudget;
    }

    // Update the calls row
    const { error: updateError } = await supabase
      .from("calls")
      .update({
        sentiment: insights.sentiment as string,
        summary: insights.summary as string,
        ai_insights: insights,
      })
      .eq("id", callId);

    if (updateError) {
      console.error("DB update error:", updateError);
      return new Response(JSON.stringify({ error: "Failed to update call record" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`Successfully processed insights for call ${callId}`);
    return new Response(JSON.stringify({ success: true, insights }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("process-call-insight error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

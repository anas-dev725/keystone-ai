
# End-to-End Pipeline Fix: Call to Listing Match

## Overview
This plan connects all the missing pieces so the full workflow operates seamlessly: Call a lead -> Live transcription -> AI post-call analysis -> Auto-create Buyer Profile -> Auto-match listings. It keeps all existing mock data intact and adds Muhammad Afnan mock profile data for testing.

---

## What's Being Built

### 1. `process-call-insight` Edge Function (NEW - Critical)
Creates `supabase/functions/process-call-insight/index.ts` that:
- Receives `callId`, `leadName`, `transcript`, `duration` after a call ends
- Sends transcript to Lovable AI (Gemini) using **tool calling** to extract structured data:
  - sentiment, 3-line summary, budget, timeline, locations, beds, must_haves, objections, financing_type, key_insight
- Updates the `calls` row with real AI-derived `sentiment`, `summary`, and full `ai_insights` JSON
- This triggers existing Realtime subscriptions in AI Insights tab, auto-creating the Buyer Profile card

### 2. `transcript-stream` Edge Function (NEW)
Creates `supabase/functions/transcript-stream/index.ts`:
- Accepts WebSocket upgrade requests with a `callSid` parameter
- Since full Twilio Media Streams requires additional TwiML `<Stream>` configuration on Twilio's side, this will provide a **simulated live transcription** that generates realistic conversation lines during the call
- When you configure Twilio Media Streams in the future, this function can be upgraded to real speech-to-text
- Sends JSON frames `{ speaker: "Agent" | "Client", text: "..." }` over WebSocket

### 3. Update `CallCenter.tsx` - Post-Call AI Processing
After a call ends and the row is updated with duration/transcript:
- Asynchronously invoke `process-call-insight` with the call ID, lead name, transcript text, and duration
- Remove the naive `deriveSentiment()` word-matching function (AI handles this now)
- Show a toast indicating AI is processing insights
- The Realtime subscription already handles updating the calls table row in the UI

### 4. Add Muhammad Afnan Mock Profile & Listing Matches
In `mockData.ts`:
- Add a `buyerInsights` entry for Muhammad Afnan (leadId matching a new mock ID like "l10") with budget AED 1.5M-2M, locations: Dubai Marina/Downtown, timeline: 2 months, must-haves: Sea Views, 2+ Bedrooms
- Add enrichment data in `AIInsights.tsx` mockEnrichment for this lead

In `ListingMatches.tsx`:
- Fix contact info lookup to also check Supabase `leads` table (not just mock data) so real leads get working WhatsApp/email share links

### 5. AI Pitch Formatting
In `ai-listing-match` edge function:
- Update the pitch prompt to explicitly format with: greeting line, blank line, main pitch body, blank line, CTA line
In `ListingMatches.tsx`:
- Render pitch text with `whitespace-pre-line` CSS so line breaks display properly

### 6. Scrape Listings Quality (Firecrawl - kept as-is)
The current Firecrawl scraper stays. Minor improvements:
- Increase `scrapeOptions` to request more image URLs
- Ensure `waitFor` is adequate for Bayut page rendering
- The existing scraper already works and returns listings with images (confirmed in DB)

### 7. Config Updates
- Add `process-call-insight` and `transcript-stream` to `supabase/config.toml` with `verify_jwt = false`

---

## Technical Details

### Data Flow After Implementation
```text
Agent clicks "Start Call" on Muhammad Afnan
  |-> "in-progress" row inserted in calls table (existing)
  |-> Twilio call connects (existing)
  |-> WebSocket connects to transcript-stream (fixed)
  |-> Live transcript lines appear in real-time
  
Agent clicks "End Call"
  |-> Row updated with duration + transcript (existing)
  |-> process-call-insight invoked async (NEW)
      |-> AI extracts sentiment, summary, ai_insights JSON
      |-> Updates calls row
      |-> Realtime triggers:
          - Call Center table row updates with real sentiment/summary
          - AI Insights tab creates Buyer Profile card
          - Listing Matches re-evaluates with new profile
```

### Files to Create
- `supabase/functions/process-call-insight/index.ts`
- `supabase/functions/transcript-stream/index.ts`

### Files to Modify
- `src/pages/dashboard/CallCenter.tsx` - Add post-call AI invocation, remove deriveSentiment
- `src/data/mockData.ts` - Add Muhammad Afnan to buyerInsights
- `src/pages/dashboard/AIInsights.tsx` - Add Afnan mock enrichment
- `src/components/dashboard/ListingMatches.tsx` - Fix DB lead lookup for contacts, fix pitch rendering with whitespace-pre-line
- `supabase/functions/ai-listing-match/index.ts` - Update pitch prompt formatting
- `supabase/config.toml` - Add new function entries

### Secrets Required
- `LOVABLE_API_KEY` - Already configured (used by process-call-insight)
- All Twilio secrets - Already configured
- `FIRECRAWL_API_KEY` - Already configured

### No Database Changes Needed
All required columns (`ai_insights`, `transcript`, `summary`, `sentiment`) already exist in the `calls` table.

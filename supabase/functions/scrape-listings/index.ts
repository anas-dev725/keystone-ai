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
    const apiKey = Deno.env.get("FIRECRAWL_API_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({ success: false, error: "FIRECRAWL_API_KEY not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { location = "Dubai", propertyType = "", maxResults = 5 } = await req.json().catch(() => ({}));

    const searchQuery = `${propertyType || "apartment villa"} for sale in ${location} UAE price AED bayut.com`;
    console.log("Searching:", searchQuery);

    // Use Firecrawl search WITH scrapeOptions to get markdown content in one call
    const searchRes = await fetch("https://api.firecrawl.dev/v1/search", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: searchQuery,
        limit: maxResults,
        scrapeOptions: { formats: ["markdown", "links"] },
      }),
    });

    const searchData = await searchRes.json();
    if (!searchRes.ok) {
      console.error("Search failed:", JSON.stringify(searchData).slice(0, 500));
      return new Response(
        JSON.stringify({ success: false, error: searchData.error || "Search failed" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const results = searchData.data || [];
    console.log(`Search returned ${results.length} results`);

    // Filter for Bayut detail pages only
    const detailPages = results.filter((r: any) => {
      if (!r.url || !r.url.includes("bayut.com")) return false;
      return r.url.includes("details-") || /\/\d{5,}/.test(r.url);
    });

    const toProcess = detailPages.length > 0 ? detailPages : results.filter((r: any) => r.url);
    console.log(`Processing ${toProcess.length} results`);

    // Scrape up to 3 detail pages IN PARALLEL using extract format
    const scrapePromises = toProcess.slice(0, 3).map(async (result: any) => {
      try {
        const propUrl = result.url;
        console.log("Extracting:", propUrl);

        const propRes = await fetch("https://api.firecrawl.dev/v1/scrape", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            url: propUrl,
            formats: ["extract", "links"],
            extract: {
              schema: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  price: { type: "number" },
                  address: { type: "string" },
                  beds: { type: "number" },
                  baths: { type: "number" },
                  sqft: { type: "number" },
                  type: { type: "string" },
                  description: { type: "string" },
                  amenities: { type: "array", items: { type: "string" } },
                  developer: { type: "string" },
                  furnishing: { type: "string" },
                  images: { type: "array", items: { type: "string" } },
                },
              },
              prompt: "Extract property listing details. Price as number in AED. Type: Villa/Apartment/Townhouse/Penthouse/Studio. Images: full URLs of property photos only.",
            },
            waitFor: 2000,
          }),
        });

        const propData = await propRes.json();
        if (!propRes.ok) {
          console.error("Extract failed:", propUrl);
          return parseFromMarkdown(result, location);
        }

        const ext = propData.data?.extract || propData.extract || {};
        let images = ext.images || [];
        if (images.length === 0) {
          const links = propData.data?.links || propData.links || [];
          images = links.filter((l: string) =>
            /\.(jpg|jpeg|png|webp)/i.test(l) && !/logo|icon|avatar|sprite/i.test(l)
          ).slice(0, 10);
        }

        console.log(`Extracted: ${ext.title} - AED ${ext.price}`);

        return {
          title: ext.title || propData.data?.metadata?.title || result.title || "Property",
          address: ext.address || location,
          price: ext.price || 0,
          beds: ext.beds || 0,
          baths: ext.baths || 0,
          sqft: ext.sqft || 0,
          type: ext.type || "Apartment",
          status: "Active",
          images: images.slice(0, 10),
          description: ext.description || "",
          amenities: ext.amenities || [],
          developer: ext.developer || "",
          furnishing: ext.furnishing || "Unknown",
          source_url: propUrl,
          raw_data: propData.data || propData,
        };
      } catch (err) {
        console.error("Error:", err);
        return parseFromMarkdown(result, location);
      }
    });

    // Also parse remaining results from markdown (no extra API calls)
    const markdownParsed = toProcess.slice(3).map((r: any) => parseFromMarkdown(r, location)).filter(Boolean);

    const scraped = await Promise.all(scrapePromises);
    const listings = [...scraped.filter(Boolean), ...markdownParsed];

    console.log(`Total listings to insert: ${listings.length}`);

    if (listings.length > 0) {
      const { error: insertError } = await supabase
        .from("scraped_listings")
        .insert(listings);

      if (insertError) {
        console.error("Insert error:", insertError);
        return new Response(
          JSON.stringify({ success: false, error: insertError.message }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    console.log(`Stored ${listings.length} listings`);

    return new Response(
      JSON.stringify({ success: true, count: listings.length }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function parseFromMarkdown(result: any, location: string) {
  const md = result?.markdown || "";
  const title = result?.title || "Property in " + location;

  const priceMatch = md.match(/AED\s*([\d,]+)/i) || md.match(/([\d,]+)\s*AED/i);
  const price = priceMatch ? parseInt(priceMatch[1].replace(/,/g, "")) : 0;
  const bedsMatch = md.match(/(\d+)\s*(?:bed|bedroom|br)/i);
  const bathsMatch = md.match(/(\d+)\s*(?:bath|bathroom)/i);
  const sqftMatch = md.match(/([\d,]+)\s*(?:sq\.?\s*ft|sqft)/i);

  let type = "Apartment";
  if (/villa/i.test(md)) type = "Villa";
  else if (/townhouse/i.test(md)) type = "Townhouse";
  else if (/penthouse/i.test(md)) type = "Penthouse";

  if (price === 0 && !bedsMatch) return null;

  return {
    title,
    address: location,
    price,
    beds: bedsMatch ? parseInt(bedsMatch[1]) : 0,
    baths: bathsMatch ? parseInt(bathsMatch[1]) : 0,
    sqft: sqftMatch ? parseInt(sqftMatch[1].replace(/,/g, "")) : 0,
    type,
    status: "Active",
    images: [] as string[],
    description: md.slice(0, 500),
    amenities: [] as string[],
    developer: "",
    furnishing: "Unknown",
    source_url: result?.url || "",
    raw_data: { markdown: md.slice(0, 2000) },
  };
}

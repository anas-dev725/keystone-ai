import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface ScrapedListing {
  id: string;
  title: string | null;
  address: string | null;
  price: number | null;
  beds: number | null;
  baths: number | null;
  sqft: number | null;
  type: string | null;
  status: string | null;
  images: string[] | null;
  description: string | null;
  amenities: string[] | null;
  developer: string | null;
  furnishing: string | null;
  source_url: string | null;
  scraped_at: string;
  raw_data: unknown;
}

export function useScrapedListings() {
  return useQuery({
    queryKey: ["scraped-listings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("scraped_listings")
        .select("*")
        .order("scraped_at", { ascending: false });

      if (error) throw error;
      return (data || []) as unknown as ScrapedListing[];
    },
  });
}

export function useScrapeListings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params?: { location?: string; propertyType?: string; maxPages?: number }) => {
      const { data, error } = await supabase.functions.invoke("scrape-listings", {
        body: params || {},
      });

      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || "Scraping failed");
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scraped-listings"] });
    },
  });
}

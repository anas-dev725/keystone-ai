
CREATE TABLE public.scraped_listings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT,
  address TEXT,
  price NUMERIC,
  beds INT,
  baths INT,
  sqft NUMERIC,
  type TEXT DEFAULT 'Apartment',
  status TEXT DEFAULT 'Active',
  images TEXT[] DEFAULT '{}',
  description TEXT,
  amenities TEXT[] DEFAULT '{}',
  developer TEXT,
  furnishing TEXT,
  source_url TEXT,
  scraped_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  raw_data JSONB
);

ALTER TABLE public.scraped_listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can select scraped_listings"
ON public.scraped_listings FOR SELECT
USING (true);

CREATE POLICY "Authenticated users can insert scraped_listings"
ON public.scraped_listings FOR INSERT
WITH CHECK (true);

CREATE POLICY "Authenticated users can update scraped_listings"
ON public.scraped_listings FOR UPDATE
USING (true);

CREATE POLICY "Authenticated users can delete scraped_listings"
ON public.scraped_listings FOR DELETE
USING (true);

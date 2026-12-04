
-- Create calls table
CREATE TABLE public.calls (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lead_id uuid NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  date timestamptz NOT NULL,
  duration text NOT NULL,
  sentiment text NOT NULL,
  summary text,
  recorded boolean NOT NULL DEFAULT false,
  transcript text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.calls ENABLE ROW LEVEL SECURITY;

-- Permissive policy matching leads table pattern
CREATE POLICY "Allow all operations on calls"
  ON public.calls
  AS PERMISSIVE
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Index for FK lookups
CREATE INDEX idx_calls_lead_id ON public.calls(lead_id);
CREATE INDEX idx_calls_date ON public.calls(date DESC);

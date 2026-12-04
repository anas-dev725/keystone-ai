
-- Fix leads table: replace permissive open policy with authenticated-only access
DROP POLICY IF EXISTS "Allow all operations on leads" ON public.leads;

CREATE POLICY "Authenticated users can select leads"
  ON public.leads FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert leads"
  ON public.leads FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update leads"
  ON public.leads FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated users can delete leads"
  ON public.leads FOR DELETE TO authenticated USING (true);

-- Fix calls table: replace permissive open policy with authenticated-only access
DROP POLICY IF EXISTS "Allow all operations on calls" ON public.calls;

CREATE POLICY "Authenticated users can select calls"
  ON public.calls FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert calls"
  ON public.calls FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update calls"
  ON public.calls FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated users can delete calls"
  ON public.calls FOR DELETE TO authenticated USING (true);

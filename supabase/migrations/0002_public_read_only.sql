-- Smart Rainwater Monitoring Dashboard
-- Enable strict public read-only access for the dashboard (anon role).
-- Does not modify 0001_init.sql or expose device_secrets.

-- 1. Allow anon SELECT on devices (read-only)
GRANT SELECT ON TABLE public.devices TO anon;

CREATE POLICY "Public anon users can read devices"
  ON public.devices
  FOR SELECT
  TO anon
  USING (true);

-- 2. Allow anon SELECT on readings (read-only)
GRANT SELECT ON TABLE public.readings TO anon;

CREATE POLICY "Public anon users can read readings"
  ON public.readings
  FOR SELECT
  TO anon
  USING (true);

-- 3. Allow anon to execute historical aggregation RPC (SECURITY INVOKER, respects RLS)
GRANT EXECUTE ON FUNCTION public.readings_series(TEXT, TIMESTAMPTZ, INT) TO anon;

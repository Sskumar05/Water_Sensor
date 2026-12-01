-- Smart Rainwater Monitoring Dashboard – Priority 4
-- Read-only historical analytics RPC (avg, min, max) for Rain and Water ADC.
-- Preserves existing readings_series, RLS policies, and public read-only security.

CREATE OR REPLACE FUNCTION public.readings_analytics(
  p_device_id TEXT,
  p_since TIMESTAMPTZ
)
RETURNS TABLE (
  rain_avg DOUBLE PRECISION,
  rain_min SMALLINT,
  rain_max SMALLINT,
  water_avg DOUBLE PRECISION,
  water_min SMALLINT,
  water_max SMALLINT,
  sample_count BIGINT
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT
    avg(r.rain_adc)::DOUBLE PRECISION AS rain_avg,
    min(r.rain_adc)::SMALLINT AS rain_min,
    max(r.rain_adc)::SMALLINT AS rain_max,
    avg(r.water_adc)::DOUBLE PRECISION AS water_avg,
    min(r.water_adc)::SMALLINT AS water_min,
    max(r.water_adc)::SMALLINT AS water_max,
    count(r.id)::BIGINT AS sample_count
  FROM public.readings r
  WHERE r.device_id = p_device_id
    AND r.recorded_at >= p_since
    AND p_device_id IS NOT NULL
    AND p_since IS NOT NULL;
$$;

REVOKE ALL ON FUNCTION public.readings_analytics(TEXT, TIMESTAMPTZ) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.readings_analytics(TEXT, TIMESTAMPTZ) TO anon, authenticated;

-- Smart Rainwater Monitoring Dashboard – Phase 2
-- Initial Supabase schema, RLS policies, RPC functions, Realtime, and retention.

-- 1. Extensions
CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- 2. Tables
CREATE TABLE IF NOT EXISTS public.devices (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  last_seen_at TIMESTAMPTZ,
  wifi_rssi SMALLINT,
  firmware_version TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.device_secrets (
  device_id TEXT PRIMARY KEY REFERENCES public.devices(id) ON DELETE CASCADE,
  key_hash TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.readings (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  device_id TEXT NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  rain_adc SMALLINT CHECK (rain_adc BETWEEN 0 AND 4095),
  water_adc SMALLINT CHECK (water_adc BETWEEN 0 AND 4095),
  rain_detected BOOLEAN,
  pump_running BOOLEAN,
  status TEXT CHECK (char_length(status) <= 24),
  wifi_rssi SMALLINT
);

CREATE INDEX IF NOT EXISTS readings_device_time_idx
  ON public.readings (device_id, recorded_at DESC);

-- 3. Row Level Security & Table Privileges
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_secrets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.readings ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.device_secrets FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.devices FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.readings FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.devices TO authenticated;
GRANT SELECT ON TABLE public.readings TO authenticated;

CREATE POLICY "Authenticated users can read devices"
  ON public.devices
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can read readings"
  ON public.readings
  FOR SELECT
  TO authenticated
  USING (true);

-- 4. Device Ingestion RPC
CREATE OR REPLACE FUNCTION public.ingest_reading(
  p_device_id TEXT,
  p_device_key TEXT,
  p_rain_adc INT,
  p_water_adc INT,
  p_rain_detected BOOLEAN,
  p_pump_running BOOLEAN,
  p_status TEXT,
  p_wifi_rssi INT DEFAULT NULL,
  p_firmware TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_key_hash TEXT;
  v_now TIMESTAMPTZ := now();
BEGIN
  IF p_device_id IS NULL OR btrim(p_device_id) = '' OR p_device_key IS NULL OR p_device_key = '' THEN
    RAISE EXCEPTION 'Invalid device credentials' USING ERRCODE = '28000';
  END IF;

  v_key_hash := encode(extensions.digest(p_device_key, 'sha256'), 'hex');

  IF NOT EXISTS (
    SELECT 1
    FROM public.device_secrets ds
    WHERE ds.device_id = p_device_id
      AND ds.key_hash = v_key_hash
  ) THEN
    RAISE EXCEPTION 'Invalid device credentials' USING ERRCODE = '28000';
  END IF;

  INSERT INTO public.readings (
    device_id,
    recorded_at,
    rain_adc,
    water_adc,
    rain_detected,
    pump_running,
    status,
    wifi_rssi
  )
  VALUES (
    p_device_id,
    v_now,
    p_rain_adc::SMALLINT,
    p_water_adc::SMALLINT,
    p_rain_detected,
    p_pump_running,
    p_status,
    p_wifi_rssi::SMALLINT
  );

  UPDATE public.devices
  SET
    last_seen_at = v_now,
    wifi_rssi = COALESCE(p_wifi_rssi::SMALLINT, wifi_rssi),
    firmware_version = COALESCE(p_firmware, firmware_version)
  WHERE id = p_device_id;
END;
$$;

REVOKE ALL ON FUNCTION public.ingest_reading(
  TEXT, TEXT, INT, INT, BOOLEAN, BOOLEAN, TEXT, INT, TEXT
) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.ingest_reading(
  TEXT, TEXT, INT, INT, BOOLEAN, BOOLEAN, TEXT, INT, TEXT
) TO anon;

-- 5. Historical Readings RPC
CREATE OR REPLACE FUNCTION public.readings_series(
  p_device_id TEXT,
  p_since TIMESTAMPTZ,
  p_bucket_seconds INT
)
RETURNS TABLE (
  t TIMESTAMPTZ,
  rain_avg DOUBLE PRECISION,
  water_avg DOUBLE PRECISION,
  pump_on BOOLEAN,
  rain_on BOOLEAN
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT
    to_timestamp(
      floor(extract(epoch FROM r.recorded_at) / p_bucket_seconds) * p_bucket_seconds
    ) AS t,
    avg(r.rain_adc)::DOUBLE PRECISION AS rain_avg,
    avg(r.water_adc)::DOUBLE PRECISION AS water_avg,
    bool_or(r.pump_running) AS pump_on,
    bool_or(r.rain_detected) AS rain_on
  FROM public.readings r
  WHERE r.device_id = p_device_id
    AND r.recorded_at >= p_since
    AND p_device_id IS NOT NULL
    AND p_since IS NOT NULL
    AND p_bucket_seconds BETWEEN 1 AND 86400
  GROUP BY 1
  ORDER BY 1 ASC;
$$;

REVOKE ALL ON FUNCTION public.readings_series(TEXT, TIMESTAMPTZ, INT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.readings_series(TEXT, TIMESTAMPTZ, INT) TO authenticated;

-- 6. Realtime Publication
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = 'devices'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.devices;
    END IF;

    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = 'readings'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.readings;
    END IF;
  END IF;
END
$$;

-- 7. Data Retention (Daily 03:15 UTC cleanup of readings older than 30 days)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_available_extensions WHERE name = 'pg_cron') THEN
    CREATE EXTENSION IF NOT EXISTS pg_cron;

    IF NOT EXISTS (
      SELECT 1 FROM cron.job WHERE jobname = 'cleanup-old-readings'
    ) THEN
      PERFORM cron.schedule(
        'cleanup-old-readings',
        '15 3 * * *',
        'DELETE FROM public.readings WHERE recorded_at < now() - interval ''30 days'';'
      );
    END IF;
  END IF;
EXCEPTION
  WHEN insufficient_privilege OR undefined_table OR undefined_function THEN
    RAISE NOTICE 'pg_cron job not scheduled automatically; enable pg_cron in Supabase Dashboard if needed.';
END
$$;

import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { buildSeriesWithNullGaps, formatChartLabel } from '../lib/format';
import {
  RANGE_CONFIG,
  type AlertItem,
  type ChartPoint,
  type DeviceRow,
  type RangeKey,
  type ReadingRow,
  type ReadingSeriesRow,
  type ReadingsAnalyticsRow,
  type RealtimeStatus,
  type TimelineEvent,
} from '../types';

export interface UseDeviceLiveResult {
  device: DeviceRow | null;
  latestReading: ReadingRow | null;
  series: ChartPoint[];
  analytics: ReadingsAnalyticsRow | null;
  timelineEvents: TimelineEvent[];
  readingAlerts: AlertItem[];
  pumpChangedAt: string | null;
  realtimeStatus: RealtimeStatus;
  loading: boolean;
  seriesLoading: boolean;
  error: string | null;
  retry: () => void;
}

function buildTimelineEvents(readingsDesc: readonly ReadingRow[]): TimelineEvent[] {
  if (readingsDesc.length < 2) return [];
  const chronological = [...readingsDesc].reverse();
  const events: TimelineEvent[] = [];

  for (let i = 1; i < chronological.length; i++) {
    const prev = chronological[i - 1];
    const curr = chronological[i];
    if (!prev || !curr) continue;

    if (prev.rain_detected !== null && curr.rain_detected !== null && prev.rain_detected !== curr.rain_detected) {
      events.push({
        id: `${curr.id}-rain`,
        kind: curr.rain_detected ? 'rain_detected' : 'rain_stopped',
        title: curr.rain_detected ? 'Rain detected' : 'Rain stopped',
        description:
          curr.rain_adc !== null
            ? `Rain sensor ADC ${curr.rain_adc}`
            : 'Rain sensor state changed',
        timestamp: curr.recorded_at,
      });
    }

    if (prev.pump_running !== null && curr.pump_running !== null && prev.pump_running !== curr.pump_running) {
      events.push({
        id: `${curr.id}-pump`,
        kind: curr.pump_running ? 'pump_started' : 'pump_stopped',
        title: curr.pump_running ? 'Pump started' : 'Pump stopped',
        description:
          curr.water_adc !== null
            ? `Water sensor ADC ${curr.water_adc}`
            : 'Pump state changed',
        timestamp: curr.recorded_at,
      });
    }

    if (curr.status && prev.status && curr.status !== prev.status) {
      events.push({
        id: `${curr.id}-status`,
        kind: 'status_changed',
        title: 'Status changed',
        description: `Firmware status: ${curr.status}`,
        timestamp: curr.recorded_at,
      });
    }
  }

  return events.reverse();
}

function computePumpChangedAt(
  recentReadings: readonly ReadingRow[],
): string | null {
  if (recentReadings.length < 2) return null;
  const newest = recentReadings[0];
  if (!newest || newest.pump_running === null) return null;

  for (let i = 1; i < recentReadings.length; i++) {
    const r = recentReadings[i];
    if (!r || r.pump_running === null) continue;
    if (r.pump_running !== newest.pump_running) {
      const prev = recentReadings[i - 1];
      return prev ? prev.recorded_at : newest.recorded_at;
    }
  }

  return null;
}

export function useDeviceLive(
  deviceId: string,
  range: RangeKey,
  enabled: boolean,
): UseDeviceLiveResult {
  const [device, setDevice] = useState<DeviceRow | null>(null);
  const [recentReadings, setRecentReadings] = useState<ReadingRow[]>([]);
  const [series, setSeries] = useState<ChartPoint[]>([]);
  const [analytics, setAnalytics] = useState<ReadingsAnalyticsRow | null>(null);
  const [readingAlerts, setReadingAlerts] = useState<AlertItem[]>([]);
  const [pumpChangedAt, setPumpChangedAt] = useState<string | null>(null);
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeStatus>('CONNECTING');
  const [loading, setLoading] = useState<boolean>(true);
  const [seriesLoading, setSeriesLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const rangeRef = useRef<RangeKey>(range);
  rangeRef.current = range;

  const hasSubscribedOnceRef = useRef<boolean>(false);
  const seenReadingIdsRef = useRef<Set<number>>(new Set());
  const lastStateRef = useRef<{ rain_detected: boolean | null; pump_running: boolean | null } | null>(
    null,
  );

  const fetchSeries = useCallback(
    async (targetRange: RangeKey): Promise<void> => {
      if (!supabase || !enabled) return;
      setSeriesLoading(true);

      const cfg = RANGE_CONFIG[targetRange];
      const sinceIso = new Date(Date.now() - cfg.durationMs).toISOString();

      const [seriesRes, analyticsRes] = await Promise.all([
        supabase.rpc('readings_series', {
          p_device_id: deviceId,
          p_since: sinceIso,
          p_bucket_seconds: cfg.bucketSeconds,
        }),
        supabase.rpc('readings_analytics', {
          p_device_id: deviceId,
          p_since: sinceIso,
        }),
      ]);

      if (seriesRes.error) {
        setError(seriesRes.error.message);
        setSeriesLoading(false);
        return;
      }

      const rows = (seriesRes.data ?? []) as ReadingSeriesRow[];
      setSeries(buildSeriesWithNullGaps(rows, cfg.bucketSeconds, targetRange));

      if (!analyticsRes.error) {
        const analyticsRows = (analyticsRes.data ?? []) as ReadingsAnalyticsRow[];
        setAnalytics(analyticsRows[0] ?? null);
      }

      setSeriesLoading(false);
    },
    [deviceId, enabled],
  );

  const fetchSnapshot = useCallback(async (): Promise<void> => {
    if (!supabase || !enabled) return;

    setError(null);

    const [deviceRes, readingsRes] = await Promise.all([
      supabase
        .from('devices')
        .select('id, name, last_seen_at, wifi_rssi, firmware_version, created_at')
        .eq('id', deviceId)
        .maybeSingle(),
      supabase
        .from('readings')
        .select(
          'id, device_id, recorded_at, rain_adc, water_adc, rain_detected, pump_running, status, wifi_rssi',
        )
        .eq('device_id', deviceId)
        .order('recorded_at', { ascending: false })
        .limit(120),
    ]);

    if (deviceRes.error) {
      setError(deviceRes.error.message);
      setLoading(false);
      return;
    }

    if (readingsRes.error) {
      setError(readingsRes.error.message);
      setLoading(false);
      return;
    }

    setDevice((deviceRes.data as DeviceRow | null) ?? null);
    const recent = (readingsRes.data ?? []) as ReadingRow[];
    for (const r of recent) {
      seenReadingIdsRef.current.add(r.id);
    }
    if (recent[0]) {
      lastStateRef.current = {
        rain_detected: recent[0].rain_detected,
        pump_running: recent[0].pump_running,
      };
    }
    setRecentReadings(recent);
    setPumpChangedAt(computePumpChangedAt(recent));
    setLoading(false);
  }, [deviceId, enabled]);

  const loadAll = useCallback(async (): Promise<void> => {
    setLoading(true);
    await Promise.all([fetchSnapshot(), fetchSeries(rangeRef.current)]);
  }, [fetchSnapshot, fetchSeries]);

  // Initial load + Realtime subscription
  useEffect(() => {
    if (!supabase || !enabled) {
      setLoading(false);
      setSeriesLoading(false);
      return;
    }

    const client = supabase;
    hasSubscribedOnceRef.current = false;
    void loadAll();

    const channel = client
      .channel(`device-live-${deviceId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'readings',
          filter: `device_id=eq.${deviceId}`,
        },
        (payload) => {
          const next = payload.new as ReadingRow;
          const isNew = !seenReadingIdsRef.current.has(next.id);
          seenReadingIdsRef.current.add(next.id);

          if (isNew) {
            const prevState = lastStateRef.current;
            const newAlerts: AlertItem[] = [];

            if (
              prevState &&
              prevState.rain_detected !== null &&
              next.rain_detected !== null &&
              prevState.rain_detected !== next.rain_detected
            ) {
              newAlerts.push({
                id: `${next.id}-rain-alert`,
                title: next.rain_detected ? 'Rain detected' : 'Rain stopped',
                description:
                  next.rain_adc !== null
                    ? `Rain sensor ADC ${next.rain_adc}`
                    : 'Rain sensor state changed',
                timestamp: next.recorded_at,
                severity: 'info',
              });
            }

            if (
              prevState &&
              prevState.pump_running !== null &&
              next.pump_running !== null &&
              prevState.pump_running !== next.pump_running
            ) {
              if (next.pump_running) {
                setPumpChangedAt(next.recorded_at);
              } else {
                setPumpChangedAt(next.recorded_at);
              }
              newAlerts.push({
                id: `${next.id}-pump-alert`,
                title: next.pump_running ? 'Pump started' : 'Pump stopped',
                description:
                  next.water_adc !== null
                    ? `Water sensor ADC ${next.water_adc}`
                    : 'Pump state changed',
                timestamp: next.recorded_at,
                severity: next.pump_running ? 'success' : 'info',
              });
            }

            lastStateRef.current = {
              rain_detected: next.rain_detected,
              pump_running: next.pump_running,
            };

            if (newAlerts.length > 0) {
              setReadingAlerts((prev) => [...newAlerts, ...prev].slice(0, 20));
            }

            setRecentReadings((prev) => [next, ...prev].slice(0, 120));
          }

          if (rangeRef.current === '1H') {
            const ts = Date.parse(next.recorded_at);
            if (!Number.isNaN(ts)) {
              const cutoff = Date.now() - RANGE_CONFIG['1H'].durationMs;
              setSeries((prev) => {
                const appended: ChartPoint = {
                  ts,
                  label: formatChartLabel(ts, '1H'),
                  rain_avg: next.rain_adc,
                  water_avg: next.water_adc,
                };
                return [...prev.filter((p) => p.ts >= cutoff), appended];
              });
            }
          }
        },
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'devices',
          filter: `id=eq.${deviceId}`,
        },
        (payload) => {
          const updated = payload.new as DeviceRow;
          setDevice((prev) =>
            prev
              ? {
                  ...prev,
                  last_seen_at: updated.last_seen_at,
                  wifi_rssi: updated.wifi_rssi,
                  firmware_version: updated.firmware_version,
                }
              : updated,
          );
        },
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setRealtimeStatus('SUBSCRIBED');
          if (hasSubscribedOnceRef.current) {
            void loadAll();
          }
          hasSubscribedOnceRef.current = true;
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setRealtimeStatus('ERROR');
        } else if (status === 'CLOSED') {
          setRealtimeStatus('DISCONNECTED');
        } else {
          setRealtimeStatus('CONNECTING');
        }
      });

    return () => {
      void client.removeChannel(channel);
    };
  }, [deviceId, enabled, loadAll]);

  // Refetch series when range changes; refresh non-1H ranges every 60s
  useEffect(() => {
    if (!supabase || !enabled) return;

    void fetchSeries(range);

    if (range === '1H') return;

    const intervalId = window.setInterval(() => {
      void fetchSeries(range);
    }, 60_000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [range, enabled, fetchSeries]);

  const retry = useCallback(() => {
    void loadAll();
  }, [loadAll]);

  const latestReading = recentReadings[0] ?? null;
  const timelineEvents = buildTimelineEvents(recentReadings);

  return {
    device,
    latestReading,
    series,
    analytics,
    timelineEvents,
    readingAlerts,
    pumpChangedAt,
    realtimeStatus,
    loading,
    seriesLoading,
    error,
    retry,
  };
}

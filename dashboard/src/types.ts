export const THRESHOLDS = {
  RAIN_WET: 2500,
  RAIN_DRY: 3000,
  WATER_HIGH: 2200,
  WATER_LOW: 1400,
  PUMP_MAX_RUN_S: 60,
  OFFLINE_AFTER_MS: 35_000,
} as const;

export const FIRMWARE_STATUS_LABELS = [
  'INITIALIZING',
  'NO RAIN',
  'COLLECTING',
  'WATER HIGH',
  'TRANSFERRING',
  'LEVEL LOW',
  'MAX RUN STOP',
  'COOLDOWN',
] as const;

export type FirmwareStatus = (typeof FIRMWARE_STATUS_LABELS)[number];

export interface DeviceRow {
  id: string;
  name: string;
  last_seen_at: string | null;
  wifi_rssi: number | null;
  firmware_version: string | null;
  created_at: string;
}

export interface ReadingRow {
  id: number;
  device_id: string;
  recorded_at: string;
  rain_adc: number | null;
  water_adc: number | null;
  rain_detected: boolean | null;
  pump_running: boolean | null;
  status: string | null;
  wifi_rssi: number | null;
}

export interface ReadingSeriesRow {
  t: string;
  rain_avg: number | null;
  water_avg: number | null;
  pump_on: boolean | null;
  rain_on: boolean | null;
}

export interface ChartPoint {
  ts: number;
  label: string;
  rain_avg: number | null;
  water_avg: number | null;
}

export type RangeKey = '1H' | '6H' | '24H' | '7D' | '30D';

export const RANGE_CONFIG: Record<
  RangeKey,
  { label: string; durationMs: number; bucketSeconds: number }
> = {
  '1H': { label: '1H', durationMs: 60 * 60 * 1000, bucketSeconds: 10 },
  '6H': { label: '6H', durationMs: 6 * 60 * 60 * 1000, bucketSeconds: 60 },
  '24H': { label: '24H', durationMs: 24 * 60 * 60 * 1000, bucketSeconds: 300 },
  '7D': { label: '7D', durationMs: 7 * 24 * 60 * 60 * 1000, bucketSeconds: 1800 },
  '30D': { label: '30D', durationMs: 30 * 24 * 60 * 60 * 1000, bucketSeconds: 7200 },
};

export interface ReadingsAnalyticsRow {
  rain_avg: number | null;
  rain_min: number | null;
  rain_max: number | null;
  water_avg: number | null;
  water_min: number | null;
  water_max: number | null;
  sample_count: number;
}

export type RealtimeStatus = 'CONNECTING' | 'SUBSCRIBED' | 'DISCONNECTED' | 'ERROR';

export type AlertSeverity = 'info' | 'warning' | 'success';

export interface AlertItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  severity: AlertSeverity;
}

export type TimelineEventKind =
  | 'rain_detected'
  | 'rain_stopped'
  | 'pump_started'
  | 'pump_stopped'
  | 'status_changed';

export interface TimelineEvent {
  id: string;
  kind: TimelineEventKind;
  title: string;
  description: string;
  timestamp: string;
}

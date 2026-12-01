import { THRESHOLDS, type ChartPoint, type RangeKey, type ReadingSeriesRow } from '../types';

export function formatRelativeTime(iso: string | null, nowMs: number): string {
  if (!iso) return 'Never';
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return 'Unknown';

  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 5) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;

  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;

  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;

  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}d ago`;
}

export function formatTimestamp(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatDurationSeconds(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return rem > 0 ? `${mins}m ${rem}s` : `${mins}m`;
}

export function interpretWaterLevel(waterAdc: number | null): string {
  if (waterAdc === null) return 'No reading';
  if (waterAdc >= THRESHOLDS.WATER_HIGH) return 'High level';
  if (waterAdc <= THRESHOLDS.WATER_LOW) return 'Low level';
  return 'Normal level';
}

export function interpretRssi(rssi: number | null): string {
  if (rssi === null) return 'No signal data';
  if (rssi >= -60) return 'Strong signal';
  if (rssi >= -75) return 'Fair signal';
  return 'Weak signal';
}

export function formatChartLabel(ts: number, range: RangeKey): string {
  const d = new Date(ts);
  if (range === '7D' || range === '30D') {
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }
  return d.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    ...(range === '1H' ? { second: '2-digit' } : {}),
  });
}

export function buildSeriesWithNullGaps(
  rows: readonly ReadingSeriesRow[],
  bucketSeconds: number,
  range: RangeKey,
): ChartPoint[] {
  if (rows.length === 0) return [];

  const maxGapMs = bucketSeconds * 3 * 1000;
  const points: ChartPoint[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!row) continue;
    const ts = Date.parse(row.t);
    if (Number.isNaN(ts)) continue;

    const prev = points[points.length - 1];
    if (prev && ts - prev.ts > maxGapMs) {
      const gapTs = prev.ts + bucketSeconds * 1000;
      points.push({
        ts: gapTs,
        label: formatChartLabel(gapTs, range),
        rain_avg: null,
        water_avg: null,
      });
    }

    points.push({
      ts,
      label: formatChartLabel(ts, range),
      rain_avg: row.rain_avg,
      water_avg: row.water_avg,
    });
  }

  return points;
}

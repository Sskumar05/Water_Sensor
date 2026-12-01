import type { ReadingRow } from '../types';

export type ExportRangePreset = '1H' | '6H' | '24H' | '7D' | 'CUSTOM';

export const EXPORT_PRESET_LABELS: Record<ExportRangePreset, string> = {
  '1H': 'Last 1 hour',
  '6H': 'Last 6 hours',
  '24H': 'Last 24 hours',
  '7D': 'Last 7 days',
  CUSTOM: 'Custom date range',
};

const PRESET_MS: Record<Exclude<ExportRangePreset, 'CUSTOM'>, number> = {
  '1H': 60 * 60 * 1000,
  '6H': 6 * 60 * 60 * 1000,
  '24H': 24 * 60 * 60 * 1000,
  '7D': 7 * 24 * 60 * 60 * 1000,
};

export const CSV_HEADERS = [
  'id',
  'device_id',
  'recorded_at',
  'rain_adc',
  'water_adc',
  'rain_detected',
  'pump_running',
  'status',
  'wifi_rssi',
] as const;

export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function readingsToCsv(rows: readonly ReadingRow[]): string {
  const headerLine = CSV_HEADERS.join(',');
  const dataLines = rows.map((r) =>
    [
      escapeCsvCell(r.id),
      escapeCsvCell(r.device_id),
      escapeCsvCell(r.recorded_at),
      escapeCsvCell(r.rain_adc),
      escapeCsvCell(r.water_adc),
      escapeCsvCell(r.rain_detected),
      escapeCsvCell(r.pump_running),
      escapeCsvCell(r.status),
      escapeCsvCell(r.wifi_rssi),
    ].join(','),
  );

  return `\uFEFF${[headerLine, ...dataLines].join('\r\n')}`;
}

export function downloadCsv(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function resolveExportRange(
  preset: ExportRangePreset,
  customStart: string,
  customEnd: string,
): { ok: true; startIso: string; endIso: string } | { ok: false; error: string } {
  if (preset !== 'CUSTOM') {
    const now = Date.now();
    return {
      ok: true,
      startIso: new Date(now - PRESET_MS[preset]).toISOString(),
      endIso: new Date(now).toISOString(),
    };
  }

  if (!customStart || !customEnd) {
    return { ok: false, error: 'Please select both start and end dates.' };
  }

  const startMs = Date.parse(customStart);
  const endMs = Date.parse(customEnd);
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
    return { ok: false, error: 'Invalid custom date range.' };
  }
  if (startMs >= endMs) {
    return { ok: false, error: 'Start date must be earlier than end date.' };
  }

  return {
    ok: true,
    startIso: new Date(startMs).toISOString(),
    endIso: new Date(endMs).toISOString(),
  };
}

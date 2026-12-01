import { useState } from 'react';
import { Calendar, Download, FileDown } from 'lucide-react';
import {
  EXPORT_PRESET_LABELS,
  downloadCsv,
  readingsToCsv,
  resolveExportRange,
  type ExportRangePreset,
} from '../lib/csv';
import { supabase } from '../lib/supabase';
import type { ReadingRow } from '../types';

export interface CsvExportCardProps {
  deviceId: string;
}

const PRESETS: ExportRangePreset[] = ['1H', '6H', '24H', '7D', 'CUSTOM'];
const MAX_EXPORT_ROWS = 5000;

export function CsvExportCard({ deviceId }: CsvExportCardProps) {
  const [preset, setPreset] = useState<ExportRangePreset>('24H');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [exporting, setExporting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'info' | 'error'; text: string } | null>(
    null,
  );

  async function handleExport() {
    setFeedback(null);

    if (!supabase) {
      setFeedback({ type: 'error', text: 'Supabase client is not configured.' });
      return;
    }

    const range = resolveExportRange(preset, customStart, customEnd);
    if (!range.ok) {
      setFeedback({ type: 'error', text: range.error });
      return;
    }

    setExporting(true);

    const { data, error } = await supabase
      .from('readings')
      .select(
        'id, device_id, recorded_at, rain_adc, water_adc, rain_detected, pump_running, status, wifi_rssi',
      )
      .eq('device_id', deviceId)
      .gte('recorded_at', range.startIso)
      .lte('recorded_at', range.endIso)
      .order('recorded_at', { ascending: false })
      .limit(MAX_EXPORT_ROWS);

    setExporting(false);

    if (error) {
      setFeedback({ type: 'error', text: error.message });
      return;
    }

    const rows = (data ?? []) as ReadingRow[];
    if (rows.length === 0) {
      setFeedback({
        type: 'info',
        text: 'No readings available for the selected date range.',
      });
      return;
    }

    const csv = readingsToCsv(rows);
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    downloadCsv(`${deviceId}-readings-${stamp}.csv`, csv);
    setFeedback({
      type: 'info',
      text: `Exported ${rows.length} reading${rows.length === 1 ? '' : 's'}.`,
    });
  }

  return (
    <section
      aria-label="Downloadable CSV Reports"
      className="rounded-[24px] border border-[#EAE9F2] bg-white p-6 shadow-[0_8px_24px_-6px_rgba(25,26,48,0.06)]"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F1EFFB] text-[#6045E8]">
            <FileDown className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-bold text-[#20203B]">Downloadable CSV Reports</h2>
            <p className="mt-0.5 text-xs text-[#85849B]">
              Export actual recorded readings (up to {MAX_EXPORT_ROWS.toLocaleString()} rows)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label
              htmlFor="export-range"
              className="block text-[11px] font-medium text-[#85849B]"
            >
              Date range
            </label>
            <div className="relative mt-1 flex items-center">
              <Calendar
                className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-[#6045E8]"
                aria-hidden="true"
              />
              <select
                id="export-range"
                value={preset}
                onChange={(e) => {
                  setPreset(e.target.value as ExportRangePreset);
                  setFeedback(null);
                }}
                className="rounded-full border border-[#EAE9F2] bg-[#F1EFFB] py-2 pr-4 pl-9 text-xs font-semibold text-[#20203B] focus:border-[#6045E8] focus:outline-none focus:ring-2 focus:ring-[#6045E8]/20"
              >
                {PRESETS.map((p) => (
                  <option key={p} value={p}>
                    {EXPORT_PRESET_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {preset === 'CUSTOM' ? (
            <>
              <div>
                <label
                  htmlFor="export-start"
                  className="block text-[11px] font-medium text-[#85849B]"
                >
                  Start
                </label>
                <input
                  id="export-start"
                  type="datetime-local"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="mt-1 rounded-full border border-[#EAE9F2] bg-[#F1EFFB] px-4 py-1.5 text-xs text-[#20203B] focus:border-[#6045E8] focus:outline-none focus:ring-2 focus:ring-[#6045E8]/20"
                />
              </div>
              <div>
                <label
                  htmlFor="export-end"
                  className="block text-[11px] font-medium text-[#85849B]"
                >
                  End
                </label>
                <input
                  id="export-end"
                  type="datetime-local"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="mt-1 rounded-full border border-[#EAE9F2] bg-[#F1EFFB] px-4 py-1.5 text-xs text-[#20203B] focus:border-[#6045E8] focus:outline-none focus:ring-2 focus:ring-[#6045E8]/20"
                />
              </div>
            </>
          ) : null}

          <button
            type="button"
            disabled={exporting}
            onClick={() => void handleExport()}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#6045E8] to-[#7962F2] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_6px_18px_-4px_rgba(96,69,232,0.45)] transition-opacity hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-[#6045E8]/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{exporting ? 'Exporting...' : 'Export CSV'}</span>
          </button>
        </div>
      </div>

      {feedback ? (
        <p
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`mt-3 text-xs ${
            feedback.type === 'error' ? 'text-[#E47777]' : 'text-[#85849B]'
          }`}
        >
          {feedback.text}
        </p>
      ) : null}
    </section>
  );
}

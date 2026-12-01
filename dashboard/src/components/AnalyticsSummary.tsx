import { CloudRain, Droplets } from 'lucide-react';
import { RANGE_CONFIG, type RangeKey, type ReadingsAnalyticsRow } from '../types';

export interface AnalyticsSummaryProps {
  analytics: ReadingsAnalyticsRow | null;
  range: RangeKey;
}

function formatAdc(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return String(Math.round(value));
}

export function AnalyticsSummary({ analytics, range }: AnalyticsSummaryProps) {
  const hasSamples = (analytics?.sample_count ?? 0) > 0;
  const rangeLabel = RANGE_CONFIG[range].label;

  return (
    <div className="overflow-hidden rounded-xl border border-[#E5EAF2] border-t-2 border-t-[#5145CD] bg-white shadow-[0_1px_3px_rgba(23,32,51,0.06),0_8px_20px_-6px_rgba(23,32,51,0.05)]">
      <div className="grid grid-cols-1 divide-y divide-[#E5EAF2] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
        <article className="p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#172033]">
              <CloudRain className="h-4 w-4 text-[#5145CD]" aria-hidden="true" />
              <span>Rain Sensor Analytics ({rangeLabel})</span>
            </div>
            <span className="text-[11px] font-medium text-[#687386]">
              {hasSamples ? `${analytics?.sample_count} samples` : 'No readings'}
            </span>
          </div>

          <dl className="mt-5 grid grid-cols-3 divide-x divide-[#E5EAF2] rounded-lg border border-[#E5EAF2]">
            <div className="p-3.5">
              <dt className="text-[11px] font-medium text-[#687386]">Average</dt>
              <dd className="mt-1 text-lg font-semibold text-[#172033] tabular-nums">
                {hasSamples ? formatAdc(analytics?.rain_avg) : '—'}
              </dd>
            </div>
            <div className="p-3.5">
              <dt className="text-[11px] font-medium text-[#687386]">Minimum</dt>
              <dd className="mt-1 text-lg font-semibold text-[#172033] tabular-nums">
                {hasSamples ? formatAdc(analytics?.rain_min) : '—'}
              </dd>
            </div>
            <div className="p-3.5">
              <dt className="text-[11px] font-medium text-[#687386]">Maximum</dt>
              <dd className="mt-1 text-lg font-semibold text-[#172033] tabular-nums">
                {hasSamples ? formatAdc(analytics?.rain_max) : '—'}
              </dd>
            </div>
          </dl>
        </article>

        <article className="p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#172033]">
              <Droplets className="h-4 w-4 text-[#2878D0]" aria-hidden="true" />
              <span>Water-Level Sensor Analytics ({rangeLabel})</span>
            </div>
            <span className="text-[11px] font-medium text-[#687386]">
              {hasSamples ? `${analytics?.sample_count} samples` : 'No readings'}
            </span>
          </div>

          <dl className="mt-5 grid grid-cols-3 divide-x divide-[#E5EAF2] rounded-lg border border-[#E5EAF2]">
            <div className="p-3.5">
              <dt className="text-[11px] font-medium text-[#687386]">Average</dt>
              <dd className="mt-1 text-lg font-semibold text-[#172033] tabular-nums">
                {hasSamples ? formatAdc(analytics?.water_avg) : '—'}
              </dd>
            </div>
            <div className="p-3.5">
              <dt className="text-[11px] font-medium text-[#687386]">Minimum</dt>
              <dd className="mt-1 text-lg font-semibold text-[#172033] tabular-nums">
                {hasSamples ? formatAdc(analytics?.water_min) : '—'}
              </dd>
            </div>
            <div className="p-3.5">
              <dt className="text-[11px] font-medium text-[#687386]">Maximum</dt>
              <dd className="mt-1 text-lg font-semibold text-[#172033] tabular-nums">
                {hasSamples ? formatAdc(analytics?.water_max) : '—'}
              </dd>
            </div>
          </dl>
        </article>
      </div>
    </div>
  );
}

import { CloudRain, Droplets } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  RANGE_CONFIG,
  type ChartPoint,
  type RangeKey,
  type ReadingsAnalyticsRow,
} from '../types';

export interface AnalyticsSummaryProps {
  analytics: ReadingsAnalyticsRow | null;
  series: ChartPoint[];
  range: RangeKey;
  onRangeChange: (range: RangeKey) => void;
}

const RANGE_KEYS: RangeKey[] = ['1H', '6H', '24H', '7D', '30D'];

function formatAdc(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return String(Math.round(value));
}

function MiniAnalyticsChart({
  data,
  dataKey,
  title,
}: {
  data: ChartPoint[];
  dataKey: 'rain_avg' | 'water_avg';
  title: string;
}) {
  if (data.length === 0) {
    return (
      <div className="mt-4 flex h-40 items-center justify-center rounded-2xl border border-dashed border-[#EAE9F2] bg-[#F8F7FD] px-4 text-center text-xs text-[#85859A]">
        No readings in the selected time range.
      </div>
    );
  }

  const gradId = `analytics-grad-${dataKey}`;

  return (
    <div className="mt-4 h-40 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6045E8" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#6045E8" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#EAE9F2" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            stroke="#85859A"
            tick={{ fill: '#85859A', fontSize: 10 }}
            tickLine={false}
            axisLine={{ stroke: '#EAE9F2' }}
            minTickGap={28}
          />
          <YAxis
            domain={[0, 4095]}
            stroke="#85859A"
            tick={{ fill: '#85859A', fontSize: 10 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #EAE9F2',
              borderRadius: '0.75rem',
              color: '#24243A',
              fontSize: '12px',
              boxShadow: '0 8px 24px -6px rgba(25,26,48,0.12)',
            }}
            labelStyle={{ color: '#85859A', marginBottom: '2px' }}
            formatter={(val: unknown) =>
              typeof val === 'number' ? [Math.round(val), title] : ['—', title]
            }
          />
          <Area
            type="monotone"
            dataKey={dataKey}
            stroke="#6045E8"
            strokeWidth={2}
            fill={`url(#${gradId})`}
            dot={{ r: 2.5, fill: '#FFFFFF', stroke: '#6045E8', strokeWidth: 2 }}
            activeDot={{ r: 4, strokeWidth: 0, fill: '#6045E8' }}
            connectNulls={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AnalyticsSummary({
  analytics,
  series,
  range,
  onRangeChange,
}: AnalyticsSummaryProps) {
  const hasSamples = (analytics?.sample_count ?? 0) > 0;
  const rangeLabel = RANGE_CONFIG[range].label;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <article className="rounded-[22px] border border-[#EAE9F2] bg-white p-6 shadow-[0_8px_24px_-6px_rgba(25,26,48,0.06)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F2F0FA]">
              <CloudRain className="h-4 w-4 text-[#6045E8]" aria-hidden="true" />
            </span>
            <h3 className="text-sm font-semibold text-[#24243A]">
              Rain Sensor Analytics ({rangeLabel})
            </h3>
          </div>

          <select
            aria-label="Rain analytics time range"
            value={range}
            onChange={(e) => onRangeChange(e.target.value as RangeKey)}
            className="rounded-full bg-[#F2F0FA] px-3 py-1 text-xs font-semibold text-[#6045E8] focus:outline-none focus:ring-2 focus:ring-[#6045E8]/30"
          >
            {RANGE_KEYS.map((k) => (
              <option key={k} value={k}>
                {RANGE_CONFIG[k].label}
              </option>
            ))}
          </select>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-[#F2F0FA] p-3.5">
            <dt className="text-[11px] text-[#85859A]">Average ADC</dt>
            <dd className="mt-1 text-lg font-bold text-[#24243A] tabular-nums">
              {hasSamples ? formatAdc(analytics?.rain_avg) : '—'}
            </dd>
          </div>
          <div className="rounded-2xl bg-[#F2F0FA] p-3.5">
            <dt className="text-[11px] text-[#85859A]">Minimum ADC</dt>
            <dd className="mt-1 text-lg font-bold text-[#24243A] tabular-nums">
              {hasSamples ? formatAdc(analytics?.rain_min) : '—'}
            </dd>
          </div>
          <div className="rounded-2xl bg-[#F2F0FA] p-3.5">
            <dt className="text-[11px] text-[#85859A]">Maximum ADC</dt>
            <dd className="mt-1 text-lg font-bold text-[#24243A] tabular-nums">
              {hasSamples ? formatAdc(analytics?.rain_max) : '—'}
            </dd>
          </div>
        </dl>

        <MiniAnalyticsChart data={series} dataKey="rain_avg" title="Rain ADC" />
      </article>

      <article className="rounded-[22px] border border-[#EAE9F2] bg-white p-6 shadow-[0_8px_24px_-6px_rgba(25,26,48,0.06)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F2F0FA]">
              <Droplets className="h-4 w-4 text-[#6045E8]" aria-hidden="true" />
            </span>
            <h3 className="text-sm font-semibold text-[#24243A]">
              Water-Level Sensor Analytics ({rangeLabel})
            </h3>
          </div>

          <select
            aria-label="Water analytics time range"
            value={range}
            onChange={(e) => onRangeChange(e.target.value as RangeKey)}
            className="rounded-full bg-[#F2F0FA] px-3 py-1 text-xs font-semibold text-[#6045E8] focus:outline-none focus:ring-2 focus:ring-[#6045E8]/30"
          >
            {RANGE_KEYS.map((k) => (
              <option key={k} value={k}>
                {RANGE_CONFIG[k].label}
              </option>
            ))}
          </select>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-[#F2F0FA] p-3.5">
            <dt className="text-[11px] text-[#85859A]">Average ADC</dt>
            <dd className="mt-1 text-lg font-bold text-[#24243A] tabular-nums">
              {hasSamples ? formatAdc(analytics?.water_avg) : '—'}
            </dd>
          </div>
          <div className="rounded-2xl bg-[#F2F0FA] p-3.5">
            <dt className="text-[11px] text-[#85859A]">Minimum ADC</dt>
            <dd className="mt-1 text-lg font-bold text-[#24243A] tabular-nums">
              {hasSamples ? formatAdc(analytics?.water_min) : '—'}
            </dd>
          </div>
          <div className="rounded-2xl bg-[#F2F0FA] p-3.5">
            <dt className="text-[11px] text-[#85859A]">Maximum ADC</dt>
            <dd className="mt-1 text-lg font-bold text-[#24243A] tabular-nums">
              {hasSamples ? formatAdc(analytics?.water_max) : '—'}
            </dd>
          </div>
        </dl>

        <MiniAnalyticsChart data={series} dataKey="water_avg" title="Water ADC" />
      </article>
    </div>
  );
}

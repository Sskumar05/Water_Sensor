import { Activity } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ChartPoint } from '../types';

export interface ThresholdLine {
  value: number;
  label: string;
  color: string;
}

export interface TimeSeriesChartProps {
  title: string;
  subtitle: string;
  data: ChartPoint[];
  dataKey: 'water_avg' | 'rain_avg';
  strokeColor: string;
  loading?: boolean;
  thresholds?: ThresholdLine[];
}

export function TimeSeriesChart({
  title,
  subtitle,
  data,
  dataKey,
  strokeColor,
  loading = false,
  thresholds = [],
}: TimeSeriesChartProps) {
  return (
    <section className="rounded-xl border border-[#E5EAF2] bg-white p-6 shadow-[0_1px_3px_rgba(23,32,51,0.06),0_8px_20px_-6px_rgba(23,32,51,0.05)]">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5EAF2] pb-3">
        <div>
          <h3 className="text-sm font-semibold text-[#172033]">{title}</h3>
          <p className="text-xs text-[#687386]">{subtitle}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#687386]">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: strokeColor }}
            aria-hidden="true"
          />
          ADC
        </span>
      </div>

      {loading && data.length === 0 ? (
        <div className="h-52 w-full animate-pulse rounded-lg border border-[#E5EAF2] bg-white motion-reduce:animate-none" />
      ) : data.length === 0 ? (
        <div className="flex h-52 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#E5EAF2] bg-white px-4 text-center">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#5145CD]/8 text-[#5145CD]">
            <Activity className="h-4 w-4" aria-hidden="true" />
          </span>
          <p className="text-xs font-medium text-[#687386]">
            No readings in the selected time range.
          </p>
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="#E5EAF2" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="#687386"
                tick={{ fill: '#687386', fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: '#E5EAF2' }}
                minTickGap={28}
              />
              <YAxis
                domain={[0, 4095]}
                stroke="#687386"
                tick={{ fill: '#687386', fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: '#E5EAF2' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5EAF2',
                  borderRadius: '0.5rem',
                  color: '#172033',
                  fontSize: '12px',
                  boxShadow: '0 4px 16px -4px rgba(23,32,51,0.1)',
                }}
                labelStyle={{ color: '#687386', marginBottom: '4px' }}
                formatter={(val: unknown) =>
                  typeof val === 'number' ? [Math.round(val), title] : ['—', title]
                }
              />
              {thresholds.map((t) => (
                <ReferenceLine
                  key={t.label}
                  y={t.value}
                  stroke={t.color}
                  strokeDasharray="4 4"
                  strokeOpacity={0.7}
                  label={{
                    value: t.label,
                    position: 'insideTopRight',
                    fill: '#687386',
                    fontSize: 10,
                  }}
                />
              ))}
              <Line
                type="monotone"
                dataKey={dataKey}
                stroke={strokeColor}
                strokeWidth={2.25}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0, fill: strokeColor }}
                connectNulls={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

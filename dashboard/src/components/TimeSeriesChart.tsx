import { Activity, CloudRain, Droplets } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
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
  subtitle?: string;
  legendLabel?: string;
  data: ChartPoint[];
  dataKey: 'water_avg' | 'rain_avg';
  strokeColor: string;
  loading?: boolean;
  thresholds?: ThresholdLine[];
  variant?: 'light' | 'dark';
}

export function TimeSeriesChart({
  title,
  legendLabel = 'ADC',
  data,
  dataKey,
  strokeColor,
  loading = false,
  thresholds = [],
  variant = 'light',
}: TimeSeriesChartProps) {
  const isDark = variant === 'dark';
  const HeaderIcon = dataKey === 'water_avg' ? Droplets : CloudRain;
  const gradientId = `area-grad-${dataKey}`;

  return (
    <section
      className={`flex flex-col justify-between rounded-[20px] p-5 ${
        isDark
          ? 'border border-white/10 bg-gradient-to-br from-[#37336F] to-[#5140A0] text-white shadow-lg'
          : 'border border-[#EAE9F2] bg-white shadow-[0_8px_24px_-6px_rgba(25,26,48,0.06)]'
      }`}
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <HeaderIcon
            className={`h-4 w-4 ${isDark ? 'text-white/90' : 'text-[#6045E8]'}`}
            aria-hidden="true"
          />
          <h3 className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-[#24243A]'}`}>
            {title}
          </h3>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
            isDark ? 'text-white/80' : 'text-[#6045E8]'
          }`}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: strokeColor }}
            aria-hidden="true"
          />
          {legendLabel}
        </span>
      </div>

      {loading && data.length === 0 ? (
        <div
          className={`h-56 w-full animate-pulse rounded-2xl motion-reduce:animate-none ${
            isDark ? 'bg-white/10' : 'bg-[#F3F2FC]'
          }`}
        />
      ) : data.length === 0 ? (
        <div
          className={`flex h-56 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-4 text-center ${
            isDark ? 'border-white/20 bg-white/5' : 'border-[#EAE9F2] bg-[#F8F7FD]'
          }`}
        >
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-xl ${
              isDark ? 'bg-white/15 text-white' : 'bg-[#6045E8]/10 text-[#6045E8]'
            }`}
          >
            <Activity className="h-4 w-4" aria-hidden="true" />
          </span>
          <p className={`text-xs font-medium ${isDark ? 'text-white/80' : 'text-[#85859A]'}`}>
            No readings in the selected time range.
          </p>
        </div>
      ) : (
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={strokeColor} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={strokeColor} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke={isDark ? 'rgba(255,255,255,0.12)' : '#EAE9F2'}
                strokeDasharray="3 3"
              />
              <XAxis
                dataKey="label"
                stroke={isDark ? 'rgba(255,255,255,0.65)' : '#85859A'}
                tick={{ fill: isDark ? 'rgba(255,255,255,0.65)' : '#85859A', fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: isDark ? 'rgba(255,255,255,0.15)' : '#EAE9F2' }}
                minTickGap={28}
              />
              <YAxis
                domain={[0, 4095]}
                stroke={isDark ? 'rgba(255,255,255,0.65)' : '#85859A'}
                tick={{ fill: isDark ? 'rgba(255,255,255,0.65)' : '#85859A', fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: isDark ? 'rgba(255,255,255,0.15)' : '#EAE9F2' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#191A30' : '#FFFFFF',
                  border: isDark ? '1px solid rgba(255,255,255,0.15)' : '1px solid #EAE9F2',
                  borderRadius: '0.875rem',
                  color: isDark ? '#FFFFFF' : '#24243A',
                  fontSize: '12px',
                  boxShadow: '0 8px 24px -6px rgba(25,26,48,0.2)',
                }}
                labelStyle={{
                  color: isDark ? 'rgba(255,255,255,0.7)' : '#85859A',
                  marginBottom: '4px',
                }}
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
                    fill: isDark ? 'rgba(255,255,255,0.7)' : '#85859A',
                    fontSize: 10,
                  }}
                />
              ))}
              <Area
                type="monotone"
                dataKey={dataKey}
                stroke={strokeColor}
                strokeWidth={2.5}
                fill={`url(#${gradientId})`}
                dot={{
                  r: 2.5,
                  fill: '#FFFFFF',
                  stroke: strokeColor,
                  strokeWidth: 2,
                }}
                activeDot={{ r: 5, strokeWidth: 0, fill: '#FFFFFF' }}
                connectNulls={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

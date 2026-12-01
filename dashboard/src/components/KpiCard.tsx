import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { StatusChip, type StatusTone } from './StatusChip';

export interface KpiCardProps {
  title: string;
  value: string;
  subtitle: string;
  badgeLabel: string;
  badgeTone: StatusTone;
  icon: LucideIcon;
  accentClass: string;
  iconBgClass?: string;
  illustration?: ReactNode;
  stale?: boolean;
}

export function KpiCard({
  title,
  value,
  subtitle,
  badgeLabel,
  badgeTone,
  icon: Icon,
  accentClass,
  iconBgClass = 'bg-[#6045E8]/10',
  illustration,
}: KpiCardProps) {
  return (
    <article className="relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-[#EAE9F2] bg-white p-5 shadow-[0_8px_24px_-6px_rgba(25,26,48,0.06)]">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-[#85859A]">{title}</span>
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconBgClass}`}
        >
          <Icon className={`h-4 w-4 ${accentClass}`} aria-hidden="true" />
        </span>
      </div>

      <div className="mt-3 pr-16">
        <p className="text-[24px] font-bold tracking-tight text-[#24243A] tabular-nums sm:text-[26px]">
          {value}
        </p>
        <p className="mt-1 text-xs text-[#85859A]">{subtitle}</p>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <StatusChip label={badgeLabel} tone={badgeTone} />
      </div>

      {illustration ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-4 bottom-3 opacity-90"
        >
          {illustration}
        </div>
      ) : null}
    </article>
  );
}

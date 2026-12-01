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
  iconBgClass = 'bg-[#5145CD]/10',
  stale = false,
}: KpiCardProps) {
  return (
    <article
      className={`bg-white p-5 transition-opacity ${
        stale ? 'opacity-60' : 'opacity-100'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 text-xs font-semibold tracking-wide text-[#687386] uppercase">
          <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconBgClass}`}>
            <Icon className={`h-4 w-4 shrink-0 ${accentClass}`} aria-hidden="true" />
          </span>
          <span>{title}</span>
        </div>
        <StatusChip label={badgeLabel} tone={badgeTone} />
      </div>

      <p className="mt-4 text-[26px] font-bold tracking-tight text-[#172033] tabular-nums sm:text-[28px]">
        {value}
      </p>
      <p className="mt-1.5 text-xs leading-relaxed text-[#687386]">{subtitle}</p>
    </article>
  );
}

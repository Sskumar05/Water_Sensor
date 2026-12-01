import type { LucideIcon } from 'lucide-react';

export type StatusTone = 'water' | 'rain' | 'pump' | 'offline' | 'error' | 'neutral';

const TONE_CLASSES: Record<StatusTone, string> = {
  water: 'border-[#6045E8]/20 bg-[#6045E8]/10 text-[#6045E8]',
  rain: 'border-[#7964F2]/25 bg-[#7964F2]/10 text-[#6045E8]',
  pump: 'border-[#45B987]/25 bg-[#45B987]/12 text-[#2E8B63]',
  offline: 'border-[#E5A05A]/30 bg-[#E5A05A]/15 text-[#B46B1E]',
  error: 'border-[#E47777]/30 bg-[#E47777]/15 text-[#C44949]',
  neutral: 'border-[#EAE9F2] bg-white text-[#85859A]',
};

export interface StatusChipProps {
  label: string;
  tone?: StatusTone;
  icon?: LucideIcon;
}

export function StatusChip({ label, tone = 'neutral', icon: Icon }: StatusChipProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${TONE_CLASSES[tone]}`}
    >
      {Icon ? (
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      )}
      <span>{label}</span>
    </span>
  );
}

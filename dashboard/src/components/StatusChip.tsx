import type { LucideIcon } from 'lucide-react';

export type StatusTone = 'water' | 'rain' | 'pump' | 'offline' | 'error' | 'neutral';

const TONE_CLASSES: Record<StatusTone, string> = {
  water: 'border-[#2878D0]/25 bg-[#2878D0]/8 text-[#2878D0]',
  rain: 'border-[#5145CD]/25 bg-[#5145CD]/8 text-[#5145CD]',
  pump: 'border-[#16A36A]/25 bg-[#16A36A]/8 text-[#16A36A]',
  offline: 'border-[#E59A27]/30 bg-[#E59A27]/10 text-[#B47210]',
  error: 'border-[#DC5353]/30 bg-[#DC5353]/10 text-[#DC5353]',
  neutral: 'border-[#E5EAF2] bg-white text-[#687386]',
};

export interface StatusChipProps {
  label: string;
  tone?: StatusTone;
  icon?: LucideIcon;
}

export function StatusChip({ label, tone = 'neutral', icon: Icon }: StatusChipProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${TONE_CLASSES[tone]}`}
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

import { RANGE_CONFIG, type RangeKey } from '../types';

export interface RangeTabsProps {
  value: RangeKey;
  onChange: (range: RangeKey) => void;
}

const KEYS: RangeKey[] = ['1H', '6H', '24H', '7D', '30D'];

export function RangeTabs({ value, onChange }: RangeTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Time range"
      className="inline-flex rounded-full border border-[#EAE9F2] bg-white p-1 shadow-xs"
    >
      {KEYS.map((key) => {
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(key)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all focus:outline-none focus:ring-2 focus:ring-[#6045E8]/30 ${
              active
                ? 'bg-gradient-to-r from-[#5140D8] to-[#7864F4] text-white shadow-xs'
                : 'text-[#85859A] hover:text-[#24243A]'
            }`}
          >
            {RANGE_CONFIG[key].label}
          </button>
        );
      })}
    </div>
  );
}

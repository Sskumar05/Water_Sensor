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
      className="inline-flex rounded-lg border border-[#E5EAF2] bg-white p-0.5"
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
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#5145CD]/30 ${
              active
                ? 'bg-[#5145CD] text-white'
                : 'text-[#687386] hover:text-[#172033]'
            }`}
          >
            {RANGE_CONFIG[key].label}
          </button>
        );
      })}
    </div>
  );
}

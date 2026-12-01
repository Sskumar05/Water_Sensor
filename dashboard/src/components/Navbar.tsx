import { Droplets } from 'lucide-react';

export type NavSectionId =
  | 'overview'
  | 'live-monitoring'
  | 'historical-analytics'
  | 'alerts-activity'
  | 'device-health'
  | 'reports';

export interface NavItem {
  readonly id: NavSectionId;
  readonly label: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'live-monitoring', label: 'Live Monitoring' },
  { id: 'historical-analytics', label: 'Historical Analytics' },
  { id: 'alerts-activity', label: 'Alerts & Activity' },
  { id: 'device-health', label: 'Device Health' },
  { id: 'reports', label: 'Reports' },
];

export interface NavbarProps {
  activeSection: NavSectionId;
  onNavigate: (id: NavSectionId) => void;
}

export function Navbar({ activeSection, onNavigate }: NavbarProps) {
  return (
    <nav
      aria-label="Dashboard sections"
      className="sticky top-0 z-30 border-b border-[#E5EAF2] bg-white/95 backdrop-blur-sm"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 pt-3 sm:px-6 md:flex-row md:items-center md:justify-between md:py-0 lg:px-8">
        <div className="flex shrink-0 items-center gap-2.5 md:py-3.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#5145CD] text-white">
            <Droplets className="h-4 w-4 shrink-0" aria-hidden="true" />
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-xs font-bold tracking-wider uppercase text-[#172033]">
              Infynux
            </span>
            <span className="hidden text-xs text-[#687386] sm:inline">
              Rainwater Telemetry
            </span>
          </div>
        </div>

        <div className="flex max-w-full items-center gap-1 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'location' : undefined}
                className={`shrink-0 whitespace-nowrap border-b-2 px-3 py-3 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#5145CD]/30 ${
                  active
                    ? 'border-[#5145CD] text-[#5145CD]'
                    : 'border-transparent text-[#687386] hover:border-[#E5EAF2] hover:text-[#172033]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

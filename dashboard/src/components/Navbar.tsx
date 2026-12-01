import {
  Activity,
  BarChart3,
  Bell,
  Cpu,
  FileDown,
  LayoutDashboard,
  User,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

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
  readonly icon: LucideIcon;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'live-monitoring', label: 'Live Monitoring', icon: Activity },
  { id: 'historical-analytics', label: 'Historical Analytics', icon: BarChart3 },
  { id: 'alerts-activity', label: 'Alerts & Activity', icon: Bell },
  { id: 'device-health', label: 'Device Health', icon: Cpu },
  { id: 'reports', label: 'Reports', icon: FileDown },
];

export interface NavbarProps {
  activeSection: NavSectionId;
  onNavigate: (id: NavSectionId) => void;
}

export function Navbar({ activeSection, onNavigate }: NavbarProps) {
  return (
    <nav
      aria-label="Dashboard sections"
      className="relative z-40 shrink-0 border-b border-[#EAE9F2] bg-[#F3F2FC]/95 backdrop-blur-md"
    >
      <div className="flex w-full flex-col gap-2.5 px-4 py-1 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex shrink-0 items-center">
          <img
            src="/water-sensor-logo.png"
            alt="Water Sensor — Smart Rainwater Monitor"
            className="h-12 w-auto max-w-[200px] object-contain sm:h-14 sm:max-w-[230px] lg:h-20 lg:max-w-[370px]"
          />
        </div>

        <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-[#191A30] p-1 shadow-sm">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'location' : undefined}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-all focus:outline-none focus:ring-2 focus:ring-[#7964F2]/50 ${
                  active
                    ? 'bg-gradient-to-r from-[#5140D8] to-[#7864F4] text-white shadow-sm'
                    : 'text-[#85859A] hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={() => onNavigate('alerts-activity')}
            aria-label="Jump to Alerts & Activity"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE9F2] bg-white text-[#85859A] transition-colors hover:text-[#6045E8]"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
          </button>
          {/* <button
            type="button"
            onClick={() => onNavigate('device-health')}
            aria-label="Jump to Device Health"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE9F2] bg-white text-[#85859A] transition-colors hover:text-[#6045E8]"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </button> */}
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE9F2] bg-white text-[#24243A]"
          >
            <User className="h-4 w-4" />
          </span>
        </div>
      </div>
    </nav>
  );
}

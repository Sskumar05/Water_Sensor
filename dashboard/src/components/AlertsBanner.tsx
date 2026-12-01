import { AlertTriangle, Bell, CheckCircle2, Info } from 'lucide-react';
import { formatTimestamp } from '../lib/format';
import type { AlertItem, AlertSeverity } from '../types';

export interface AlertsBannerProps {
  alerts: readonly AlertItem[];
  selectedAlertId: string | null;
  onSelectAlert: (id: string) => void;
}

function severityBadgeClass(severity: AlertSeverity, selected: boolean): string {
  if (selected) {
    return 'bg-white text-[#5140D8]';
  }
  switch (severity) {
    case 'success':
      return 'bg-[#45B987]/20 text-[#45B987]';
    case 'warning':
      return 'bg-[#E5A05A]/20 text-[#E5A05A]';
    case 'info':
      return 'bg-[#7964F2]/25 text-[#B4A7FF]';
  }
}

function severityIcon(severity: AlertSeverity) {
  switch (severity) {
    case 'success':
      return CheckCircle2;
    case 'warning':
      return AlertTriangle;
    case 'info':
      return Info;
  }
}

export function AlertsBanner({
  alerts,
  selectedAlertId,
  onSelectAlert,
}: AlertsBannerProps) {
  return (
    <section aria-label="Smart Alerts and Notifications" className="flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-[#7964F2]" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-white">Smart Alerts</h2>
        </div>
        <span className="rounded-full bg-[#232542] px-2.5 py-0.5 text-[11px] font-medium text-[#85859A]">
          {alerts.length} {alerts.length === 1 ? 'alert' : 'alerts'}
        </span>
      </div>

      {alerts.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-2xl bg-[#232542]/40 px-4 py-10 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#6045E8]/30 to-[#7964F2]/20 text-[#A799FF]">
            <Bell className="h-7 w-7" aria-hidden="true" />
          </span>
          <p className="text-xs text-[#85859A]">
            No state-change alerts recorded in this session.
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {alerts.map((alert) => {
            const Icon = severityIcon(alert.severity);
            const selected = alert.id === selectedAlertId;
            return (
              <li key={alert.id}>
                <button
                  type="button"
                  onClick={() => onSelectAlert(alert.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left transition-all focus:outline-none focus:ring-2 focus:ring-[#7964F2]/50 ${
                    selected
                      ? 'bg-gradient-to-r from-[#5140D8] to-[#7864F4] text-white shadow-md'
                      : 'bg-[#232542] text-white hover:bg-[#2A2D4F]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold">{alert.title}</p>
                      <p
                        className={`truncate text-[11px] ${
                          selected ? 'text-white/80' : 'text-[#85859A]'
                        }`}
                      >
                        {formatTimestamp(alert.timestamp)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${severityBadgeClass(
                      alert.severity,
                      selected,
                    )}`}
                  >
                    {alert.severity}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

import { AlertTriangle, Bell, CheckCircle2, Info } from 'lucide-react';
import { formatTimestamp } from '../lib/format';
import type { AlertItem, AlertSeverity } from '../types';
import { StatusChip, type StatusTone } from './StatusChip';

export interface AlertsBannerProps {
  alerts: readonly AlertItem[];
}

function severityTone(severity: AlertSeverity): StatusTone {
  switch (severity) {
    case 'success':
      return 'pump';
    case 'warning':
      return 'offline';
    case 'info':
      return 'water';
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

export function AlertsBanner({ alerts }: AlertsBannerProps) {
  return (
    <section
      aria-label="Smart Alerts and Notifications"
      className="flex h-full flex-col rounded-xl border border-[#E5EAF2] bg-white p-6 shadow-[0_1px_3px_rgba(23,32,51,0.06),0_8px_20px_-6px_rgba(23,32,51,0.05)]"
    >
      <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#E5EAF2] pb-3">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-[#5145CD]" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-[#172033]">
            Smart Alerts &amp; Notifications
          </h2>
        </div>
        <StatusChip
          label={`${alerts.length} ${alerts.length === 1 ? 'alert' : 'alerts'}`}
          tone={alerts.length > 0 ? 'water' : 'neutral'}
        />
      </div>

      {alerts.length === 0 ? (
        <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-[#E5EAF2] bg-white px-4 py-6 text-center text-xs text-[#687386]">
          No state-change alerts recorded in this session.
        </div>
      ) : (
        <ul className="divide-y divide-[#E5EAF2]">
          {alerts.map((alert) => {
            const Icon = severityIcon(alert.severity);
            return (
              <li
                key={alert.id}
                className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusChip
                    label={alert.title}
                    tone={severityTone(alert.severity)}
                    icon={Icon}
                  />
                  <time
                    dateTime={alert.timestamp}
                    className="text-[11px] text-[#687386] tabular-nums"
                  >
                    {formatTimestamp(alert.timestamp)}
                  </time>
                </div>
                <p className="text-xs text-[#172033]">{alert.description}</p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

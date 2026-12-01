import { Activity, CloudRain, History, Info } from 'lucide-react';
import { formatTimestamp } from '../lib/format';
import type { AlertItem, TimelineEvent, TimelineEventKind } from '../types';

export interface ActivityTimelineProps {
  events: readonly TimelineEvent[];
  selectedAlert: AlertItem | null;
}

function eventIcon(kind: TimelineEventKind) {
  switch (kind) {
    case 'rain_detected':
    case 'rain_stopped':
      return CloudRain;
    case 'pump_started':
    case 'pump_stopped':
      return Activity;
    case 'status_changed':
      return Info;
  }
}

export function ActivityTimeline({ events, selectedAlert }: ActivityTimelineProps) {
  return (
    <section
      aria-label="Selected Activity and Timeline"
      className="flex h-full flex-col rounded-[18px] bg-gradient-to-br from-[#5140D8] to-[#7864F4] p-5 text-white shadow-lg"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-white/90" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-semibold text-white">
              {selectedAlert ? 'Selected Alert Details' : 'System Activity Timeline'}
            </h2>
            <p className="text-xs text-white/75">
              {selectedAlert
                ? formatTimestamp(selectedAlert.timestamp)
                : 'Recorded state transitions from recent readings'}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white">
          {events.length} events
        </span>
      </div>

      {selectedAlert ? (
        <div className="mb-4 rounded-2xl border border-white/15 bg-white/12 p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-white/75">
            {selectedAlert.title}
          </p>
          <p className="mt-1 text-sm font-semibold text-white">
            {selectedAlert.description}
          </p>
        </div>
      ) : null}

      {events.length === 0 ? (
        <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-white/25 bg-white/10 px-4 py-8 text-center text-xs text-white/80">
          No state-change events recorded yet.
        </div>
      ) : (
        <ol className="space-y-2.5">
          {events.slice(0, 6).map((ev) => {
            const Icon = eventIcon(ev.kind);
            return (
              <li
                key={ev.id}
                className="flex flex-col gap-1.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15">
                    <Icon className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-white">{ev.title}</p>
                    <p className="text-[11px] text-white/80">{ev.description}</p>
                  </div>
                </div>
                <time
                  dateTime={ev.timestamp}
                  className="shrink-0 text-[11px] text-white/75 tabular-nums"
                >
                  {formatTimestamp(ev.timestamp)}
                </time>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

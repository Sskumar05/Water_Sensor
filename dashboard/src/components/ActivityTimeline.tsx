import { Activity, CloudRain, History, Info } from 'lucide-react';
import { formatTimestamp } from '../lib/format';
import type { TimelineEvent, TimelineEventKind } from '../types';
import { StatusChip, type StatusTone } from './StatusChip';

export interface ActivityTimelineProps {
  events: readonly TimelineEvent[];
}

function eventTone(kind: TimelineEventKind): StatusTone {
  switch (kind) {
    case 'rain_detected':
      return 'rain';
    case 'rain_stopped':
      return 'neutral';
    case 'pump_started':
      return 'pump';
    case 'pump_stopped':
      return 'neutral';
    case 'status_changed':
      return 'water';
  }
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

export function ActivityTimeline({ events }: ActivityTimelineProps) {
  return (
    <section
      aria-label="System Activity Timeline"
      className="flex h-full flex-col rounded-xl border border-[#E5EAF2] bg-white p-6 shadow-[0_1px_3px_rgba(23,32,51,0.06),0_8px_20px_-6px_rgba(23,32,51,0.05)]"
    >
      <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#E5EAF2] pb-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-[#2878D0]" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-semibold text-[#172033]">
              System Activity Timeline
            </h2>
            <p className="text-xs text-[#687386]">
              Recorded state transitions from recent readings
            </p>
          </div>
        </div>
        <StatusChip label={`${events.length} events`} tone="neutral" />
      </div>

      {events.length === 0 ? (
        <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-[#E5EAF2] bg-white px-4 py-6 text-center text-xs text-[#687386]">
          No state-change events recorded yet.
        </div>
      ) : (
        <ol className="divide-y divide-[#E5EAF2]">
          {events.map((ev) => {
            const Icon = eventIcon(ev.kind);
            return (
              <li
                key={ev.id}
                className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <StatusChip label={ev.title} tone={eventTone(ev.kind)} icon={Icon} />
                  <span className="text-xs text-[#172033]">{ev.description}</span>
                </div>
                <time
                  dateTime={ev.timestamp}
                  className="shrink-0 text-[11px] text-[#687386] tabular-nums"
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

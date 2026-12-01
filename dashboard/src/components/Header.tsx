import { Radio, Wifi, WifiOff } from 'lucide-react';
import type { RealtimeStatus } from '../types';
import { formatRelativeTime } from '../lib/format';
import { StatusChip, type StatusTone } from './StatusChip';

export interface HeaderProps {
  deviceName: string;
  deviceId: string;
  firmwareStatus: string | null;
  lastSeenAt: string | null;
  nowMs: number;
  isOnline: boolean;
  realtimeStatus: RealtimeStatus;
}

function realtimeTone(status: RealtimeStatus): StatusTone {
  switch (status) {
    case 'SUBSCRIBED':
      return 'pump';
    case 'CONNECTING':
      return 'neutral';
    case 'DISCONNECTED':
      return 'offline';
    case 'ERROR':
      return 'error';
  }
}

export function Header({
  deviceName,
  deviceId,
  firmwareStatus,
  lastSeenAt,
  nowMs,
  isOnline,
  realtimeStatus,
}: HeaderProps) {
  return (
    <header className="border-b border-[#E5EAF2] pb-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#5145CD]">
            Enterprise Monitoring Console
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            <h1 className="truncate text-2xl font-semibold tracking-tight text-[#172033] sm:text-3xl">
              {deviceName}
            </h1>
            <code className="rounded-md border border-[#E5EAF2] bg-white px-2 py-0.5 text-xs font-medium text-[#687386]">
              {deviceId}
            </code>
          </div>
          <p className="mt-1.5 text-xs text-[#687386]">
            Last communication: <span className="font-medium text-[#172033]">{formatRelativeTime(lastSeenAt, nowMs)}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusChip
            label={isOnline ? 'Online' : 'Offline'}
            tone={isOnline ? 'pump' : 'offline'}
            icon={isOnline ? Wifi : WifiOff}
          />
          {firmwareStatus ? (
            <StatusChip label={firmwareStatus} tone="neutral" />
          ) : null}
          <StatusChip
            label={`Realtime: ${realtimeStatus}`}
            tone={realtimeTone(realtimeStatus)}
            icon={Radio}
          />
        </div>
      </div>
    </header>
  );
}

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
    <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="truncate text-2xl font-bold tracking-tight text-[#24243A] sm:text-[28px]">
            {deviceName}
          </h1>
          <code className="rounded-full border border-[#EAE9F2] bg-white px-2.5 py-0.5 text-xs font-medium text-[#6045E8]">
            {deviceId}
          </code>
        </div>
        <p className="mt-1 text-xs text-[#85859A]">
          Monitor rainwater collection, tank level, and pump telemetry in real time. Last seen:{' '}
          <span className="font-medium text-[#24243A]">
            {formatRelativeTime(lastSeenAt, nowMs)}
          </span>
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <StatusChip
          label={isOnline ? 'Online' : 'Offline'}
          tone={isOnline ? 'pump' : 'offline'}
          icon={isOnline ? Wifi : WifiOff}
        />
        {firmwareStatus ? <StatusChip label={firmwareStatus} tone="neutral" /> : null}
        <StatusChip
          label={`Realtime: ${realtimeStatus}`}
          tone={realtimeTone(realtimeStatus)}
          icon={Radio}
        />
      </div>
    </header>
  );
}

import { Calendar, Clock, Cpu, Wifi, WifiOff } from 'lucide-react';
import { formatRelativeTime, formatTimestamp, interpretRssi } from '../lib/format';
import type { DeviceRow } from '../types';
import { StatusChip } from './StatusChip';

export interface DeviceHealthProps {
  device: DeviceRow | null;
  lastSeenAt: string | null;
  wifiRssi: number | null;
  nowMs: number;
  isOnline: boolean;
}

export function DeviceHealth({
  device,
  lastSeenAt,
  wifiRssi,
  nowMs,
  isOnline,
}: DeviceHealthProps) {
  const connectionText = isOnline ? 'Online' : 'Offline';
  const rssiText =
    wifiRssi !== null ? `${wifiRssi} dBm (${interpretRssi(wifiRssi)})` : 'Not available';
  const lastCommText = lastSeenAt
    ? `${formatTimestamp(lastSeenAt)} (${formatRelativeTime(lastSeenAt, nowMs)})`
    : 'Not available';
  const firmwareText = device?.firmware_version ?? 'Not available';
  const createdText = device?.created_at
    ? formatTimestamp(device.created_at)
    : 'Not available';

  return (
    <section
      aria-label="Device Health Monitor"
      className="overflow-hidden rounded-xl border border-[#E5EAF2] border-t-2 border-t-[#16A36A] bg-white shadow-[0_1px_3px_rgba(23,32,51,0.06),0_8px_20px_-6px_rgba(23,32,51,0.05)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5EAF2] px-6 py-4">
        <div>
          <h2 className="text-sm font-semibold text-[#172033]">Device Health Monitor</h2>
          <p className="text-xs text-[#687386]">
            Hardware connectivity and registration metadata
          </p>
        </div>
        <StatusChip
          label={connectionText}
          tone={isOnline ? 'pump' : 'offline'}
          icon={isOnline ? Wifi : WifiOff}
        />
      </div>

      <dl className="grid grid-cols-1 divide-y divide-[#E5EAF2] sm:grid-cols-2 sm:divide-x lg:grid-cols-5 lg:divide-y-0">
        <div className="p-5">
          <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#687386] uppercase">
            {isOnline ? (
              <Wifi className="h-3.5 w-3.5 text-[#16A36A]" aria-hidden="true" />
            ) : (
              <WifiOff className="h-3.5 w-3.5 text-[#E59A27]" aria-hidden="true" />
            )}
            <span>Connection</span>
          </dt>
          <dd className="mt-2 text-sm font-semibold text-[#172033]">{connectionText}</dd>
        </div>

        <div className="p-5">
          <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#687386] uppercase">
            <Wifi className="h-3.5 w-3.5 text-[#2878D0]" aria-hidden="true" />
            <span>Wi-Fi Signal</span>
          </dt>
          <dd className="mt-2 text-sm font-semibold text-[#172033] tabular-nums">
            {rssiText}
          </dd>
        </div>

        <div className="p-5">
          <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#687386] uppercase">
            <Clock className="h-3.5 w-3.5 text-[#5145CD]" aria-hidden="true" />
            <span>Last Communication</span>
          </dt>
          <dd className="mt-2 text-sm font-semibold text-[#172033]">{lastCommText}</dd>
        </div>

        <div className="p-5">
          <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#687386] uppercase">
            <Cpu className="h-3.5 w-3.5 text-[#5145CD]" aria-hidden="true" />
            <span>Firmware Version</span>
          </dt>
          <dd className="mt-2 text-sm font-semibold text-[#172033]">{firmwareText}</dd>
        </div>

        <div className="p-5">
          <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#687386] uppercase">
            <Calendar className="h-3.5 w-3.5 text-[#687386]" aria-hidden="true" />
            <span>Registered</span>
          </dt>
          <dd className="mt-2 text-sm font-semibold text-[#172033]">{createdText}</dd>
        </div>
      </dl>
    </section>
  );
}

import { Activity, Calendar, Clock, Cpu, Wifi, WifiOff } from 'lucide-react';
import { formatTimestamp } from '../lib/format';
import type { DeviceRow } from '../types';
import { StatusChip } from './StatusChip';

export interface DeviceHealthProps {
  device: DeviceRow | null;
  lastSeenAt: string | null;
  wifiRssi: number | null;
  nowMs: number;
  isOnline: boolean;
}

function SignalBars({ rssi }: { rssi: number }) {
  const level = rssi >= -60 ? 4 : rssi >= -70 ? 3 : rssi >= -80 ? 2 : 1;
  return (
    <span className="inline-flex items-end gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4].map((bar) => (
        <span
          key={bar}
          style={{ height: `${bar * 3 + 4}px` }}
          className={`w-1 rounded-xs ${
            bar <= level ? 'bg-[#16B98A]' : 'bg-[#D6D3EA]'
          }`}
        />
      ))}
    </span>
  );
}

export function DeviceHealth({
  device,
  lastSeenAt,
  wifiRssi,
  isOnline,
}: DeviceHealthProps) {
  const connectionText = isOnline ? 'Online' : 'Offline';
  const rssiText = wifiRssi !== null ? `${wifiRssi} dBm` : 'Not available';
  const lastCommText = lastSeenAt ? formatTimestamp(lastSeenAt) : 'Not available';
  const firmwareText = device?.firmware_version ?? 'Not available';
  const createdText = device?.created_at
    ? formatTimestamp(device.created_at)
    : 'Not available';

  return (
    <section
      aria-label="Device Health Monitor"
      className="rounded-[24px] border border-[#EAE9F2] bg-white p-6 shadow-[0_8px_24px_-6px_rgba(25,26,48,0.06)]"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F1EFFB] text-[#6045E8]">
            <Activity className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-bold text-[#20203B]">Device Health Monitor</h2>
            <p className="text-xs text-[#85849B]">
              Hardware connectivity and registration metadata
            </p>
          </div>
        </div>
        <StatusChip
          label={connectionText}
          tone={isOnline ? 'pump' : 'error'}
          icon={isOnline ? Wifi : WifiOff}
        />
      </div>

      <dl className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-[18px] bg-[#F1EFFB] p-4">
          <dt className="flex items-center gap-2 text-xs font-medium text-[#85849B]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#6045E8] shadow-2xs">
              {isOnline ? (
                <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </span>
            <span>Connection</span>
          </dt>
          <dd
            className={`mt-3 text-base font-bold ${
              isOnline ? 'text-[#16B98A]' : 'text-[#E47777]'
            }`}
          >
            {connectionText}
          </dd>
        </div>

        <div className="rounded-[18px] bg-[#F1EFFB] p-4">
          <dt className="flex items-center gap-2 text-xs font-medium text-[#85849B]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#6045E8] shadow-2xs">
              <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span>Wi-Fi Signal</span>
          </dt>
          <dd className="mt-3 flex items-center justify-between gap-2 text-base font-bold text-[#20203B] tabular-nums">
            <span>{rssiText}</span>
            {wifiRssi !== null ? <SignalBars rssi={wifiRssi} /> : null}
          </dd>
        </div>

        <div className="rounded-[18px] bg-[#F1EFFB] p-4">
          <dt className="flex items-center gap-2 text-xs font-medium text-[#85849B]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#6045E8] shadow-2xs">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span>Last Communication</span>
          </dt>
          <dd className="mt-3 text-sm font-bold text-[#20203B] tabular-nums">
            {lastCommText}
          </dd>
        </div>

        <div className="rounded-[18px] bg-[#F1EFFB] p-4">
          <dt className="flex items-center gap-2 text-xs font-medium text-[#85849B]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#6045E8] shadow-2xs">
              <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span>Firmware</span>
          </dt>
          <dd className="mt-3 text-base font-bold text-[#20203B]">{firmwareText}</dd>
        </div>

        <div className="rounded-[18px] bg-[#F1EFFB] p-4">
          <dt className="flex items-center gap-2 text-xs font-medium text-[#85849B]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#6045E8] shadow-2xs">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span>Registered</span>
          </dt>
          <dd className="mt-3 text-sm font-bold text-[#20203B] tabular-nums">
            {createdText}
          </dd>
        </div>
      </dl>
    </section>
  );
}

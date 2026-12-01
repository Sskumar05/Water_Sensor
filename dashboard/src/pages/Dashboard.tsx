import { useCallback, useEffect, useRef, useState } from 'react';
import { Activity, AlertTriangle, CloudRain, Droplets, RefreshCw, Wifi } from 'lucide-react';
import { ActivityTimeline } from '../components/ActivityTimeline';
import { AlertsBanner } from '../components/AlertsBanner';
import { AnalyticsSummary } from '../components/AnalyticsSummary';
import { CsvExportCard } from '../components/CsvExportCard';
import { DeviceHealth } from '../components/DeviceHealth';
import { Header } from '../components/Header';
import { KpiCard } from '../components/KpiCard';
import { NAV_ITEMS, Navbar, type NavSectionId } from '../components/Navbar';
import { RangeTabs } from '../components/RangeTabs';
import { DashboardSkeleton } from '../components/Skeleton';
import { TimeSeriesChart } from '../components/TimeSeriesChart';
import { useDeviceLive } from '../hooks/useDeviceLive';
import { useNow } from '../hooks/useNow';
import {
  formatDurationSeconds,
  formatTimestamp,
  interpretRssi,
  interpretWaterLevel,
} from '../lib/format';
import { THRESHOLDS, type AlertItem, type RangeKey } from '../types';

export interface DashboardProps {
  deviceId: string;
}

export function Dashboard({ deviceId }: DashboardProps) {
  const [range, setRange] = useState<RangeKey>('1H');
  const [activeSection, setActiveSection] = useState<NavSectionId>('overview');
  const nowMs = useNow(5000);
  const {
    device,
    latestReading,
    series,
    analytics,
    timelineEvents,
    readingAlerts,
    pumpChangedAt,
    realtimeStatus,
    loading,
    seriesLoading,
    error,
    retry,
  } = useDeviceLive(deviceId, range, true);

  const [deviceAlerts, setDeviceAlerts] = useState<AlertItem[]>([]);
  const prevOnlineRef = useRef<boolean | null>(null);

  const lastSeenAt = device?.last_seen_at ?? latestReading?.recorded_at ?? null;
  const lastSeenMs = lastSeenAt ? Date.parse(lastSeenAt) : Number.NaN;
  const isOnline =
    !Number.isNaN(lastSeenMs) && nowMs - lastSeenMs <= THRESHOLDS.OFFLINE_AFTER_MS;

  useEffect(() => {
    if (loading) return;
    if (prevOnlineRef.current === null) {
      prevOnlineRef.current = isOnline;
      return;
    }
    if (prevOnlineRef.current !== isOnline) {
      prevOnlineRef.current = isOnline;
      const ts = new Date().toISOString();
      setDeviceAlerts((prev) => [
        {
          id: `device-${isOnline ? 'online' : 'offline'}-${ts}`,
          title: isOnline ? 'Device came online' : 'Device went offline',
          description: isOnline
            ? 'Device resumed communication within 35s threshold'
            : 'No communication received for more than 35 seconds',
          timestamp: ts,
          severity: isOnline ? ('success' as const) : ('warning' as const),
        },
        ...prev,
      ].slice(0, 20));
    }
  }, [isOnline, loading]);

  const combinedAlerts = [...deviceAlerts, ...readingAlerts].sort(
    (a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp),
  );

  useEffect(() => {
    if (loading || error) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id as NavSectionId);
            break;
          }
        }
      },
      { rootMargin: '-80px 0px -60% 0px', threshold: 0 },
    );

    for (const item of NAV_ITEMS) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [loading, error]);

  const handleNavigate = useCallback((id: NavSectionId) => {
    setActiveSection(id);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';

    if (id === 'overview') {
      window.scrollTo({ top: 0, behavior });
      return;
    }

    document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' });
  }, []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <main className="mx-auto flex min-h-screen max-w-2xl items-center justify-center bg-white px-4">
        <section className="w-full rounded-xl border border-[#DC5353]/30 bg-white p-6 text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-[#DC5353]" aria-hidden="true" />
          <h1 className="mt-3 text-base font-semibold text-[#172033]">
            Unable to load telemetry
          </h1>
          <p className="mt-1.5 text-xs text-[#687386]">{error}</p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={retry}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#5145CD] px-4 py-2 text-xs font-medium text-white hover:bg-[#4338B8]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        </section>
      </main>
    );
  }

  const rainAdc = latestReading?.rain_adc ?? null;
  const waterAdc = latestReading?.water_adc ?? null;
  const rainDetected = latestReading?.rain_detected ?? null;
  const pumpRunning = latestReading?.pump_running ?? null;
  const wifiRssi = device?.wifi_rssi ?? latestReading?.wifi_rssi ?? null;

  const pumpElapsedSec =
    pumpChangedAt && !Number.isNaN(Date.parse(pumpChangedAt))
      ? Math.max(0, Math.floor((nowMs - Date.parse(pumpChangedAt)) / 1000))
      : null;

  const pumpValue = !isOnline
    ? 'Unknown (device offline)'
    : pumpRunning === null
      ? 'Unknown'
      : pumpRunning
        ? 'Running'
        : 'Stopped';

  const pumpSubtitle = !isOnline
    ? 'Last state hidden while device is offline'
    : pumpRunning
      ? pumpElapsedSec !== null
        ? `Elapsed: ${formatDurationSeconds(pumpElapsedSec)} (max ${THRESHOLDS.PUMP_MAX_RUN_S}s ref)`
        : `Duration: Unknown (max ${THRESHOLDS.PUMP_MAX_RUN_S}s ref)`
      : pumpElapsedSec !== null
        ? `Stopped for ${formatDurationSeconds(pumpElapsedSec)}`
        : 'Duration: Unknown';

  return (
    <>
      <Navbar activeSection={activeSection} onNavigate={handleNavigate} />
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <div id="overview" className="scroll-mt-20 flex flex-col gap-6">
          <Header
            deviceName={device?.name ?? 'Rainwater Node'}
            deviceId={device?.id ?? deviceId}
            firmwareStatus={latestReading?.status ?? null}
            lastSeenAt={lastSeenAt}
            nowMs={nowMs}
            isOnline={isOnline}
            realtimeStatus={realtimeStatus}
          />

          {!latestReading ? (
            <section className="flex items-center gap-3 rounded-2xl border border-dashed border-[#EAE9F2] bg-white px-5 py-3.5 shadow-xs">
              <Droplets className="h-5 w-5 shrink-0 text-[#6045E8]" aria-hidden="true" />
              <p className="text-xs font-medium text-[#24243A] sm:text-sm">
                Waiting for the first reading from the device.
              </p>
            </section>
          ) : null}

          <section
            aria-label="Key telemetry indicators"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
        <KpiCard
          title="Rain"
          value={
            rainDetected === null
              ? 'Unknown'
              : rainDetected
                ? 'Detected'
                : 'Not detected'
          }
          subtitle={`ADC: ${rainAdc !== null ? rainAdc : '—'} (wet <= ${THRESHOLDS.RAIN_WET}, dry >= ${THRESHOLDS.RAIN_DRY})`}
          badgeLabel={rainDetected === null ? 'No data' : rainDetected ? 'Wet' : 'Dry'}
          badgeTone={rainDetected ? 'rain' : 'neutral'}
          icon={CloudRain}
          accentClass="text-[#5145CD]"
          iconBgClass="bg-[#5145CD]/10"
          stale={!isOnline}
        />

        <KpiCard
          title="Water"
          value={waterAdc !== null ? `${waterAdc} ADC` : '—'}
          subtitle={`${interpretWaterLevel(waterAdc)} (low <= ${THRESHOLDS.WATER_LOW}, high >= ${THRESHOLDS.WATER_HIGH})`}
          badgeLabel={interpretWaterLevel(waterAdc)}
          badgeTone="water"
          icon={Droplets}
          accentClass="text-[#2878D0]"
          iconBgClass="bg-[#2878D0]/10"
          stale={!isOnline}
        />

        <KpiCard
          title="Pump"
          value={pumpValue}
          subtitle={pumpSubtitle}
          badgeLabel={!isOnline ? 'Offline' : pumpRunning === null ? 'Unknown' : pumpRunning ? 'Active' : 'Idle'}
          badgeTone={!isOnline ? 'offline' : pumpRunning ? 'pump' : 'neutral'}
          icon={Activity}
          accentClass="text-[#16A36A]"
          iconBgClass="bg-[#16A36A]/10"
          stale={!isOnline}
        />

        <KpiCard
          title="Device"
          value={isOnline ? 'Online' : 'Offline'}
          subtitle={`Wi-Fi RSSI: ${wifiRssi !== null ? `${wifiRssi} dBm (${interpretRssi(wifiRssi)})` : '—'}`}
          badgeLabel={device?.firmware_version ?? 'No FW'}
          badgeTone={isOnline ? 'pump' : 'offline'}
          icon={Wifi}
          accentClass={isOnline ? 'text-[#16A36A]' : 'text-[#E59A27]'}
          iconBgClass="bg-[#E59A27]/10"
          />
          </section>
        </div>

        <section
          id="live-monitoring"
          aria-label="Historical telemetry"
          className="scroll-mt-20 flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold tracking-wider uppercase text-[#5145CD]">
                LIVE MONITORING
              </p>
              <h2 className="mt-0.5 text-sm font-semibold text-[#172033]">Telemetry History</h2>
            </div>
            <RangeTabs value={range} onChange={setRange} />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <TimeSeriesChart
              title="Water ADC"
              subtitle="Tank water level sensor (0–4095)"
              data={series}
              dataKey="water_avg"
              strokeColor="#191A30"
              loading={seriesLoading}
              thresholds={[
                { value: THRESHOLDS.WATER_HIGH, label: 'HIGH', color: '#6045E8' },
                { value: THRESHOLDS.WATER_LOW, label: 'LOW', color: '#E5A05A' },
              ]}
            />

            <TimeSeriesChart
              title="Rain ADC"
              subtitle="Raindrop sensor reading (0–4095)"
              data={series}
              dataKey="rain_avg"
              strokeColor="#6045E8"
              loading={seriesLoading}
              thresholds={[
                { value: THRESHOLDS.RAIN_WET, label: 'WET', color: '#7964F2' },
                { value: THRESHOLDS.RAIN_DRY, label: 'DRY', color: '#85859A' },
              ]}
            />
          </div>

          <div id="historical-analytics" className="scroll-mt-20 flex flex-col gap-2">
            <p className="text-[11px] font-semibold tracking-wider uppercase text-[#687386]">
              HISTORICAL ANALYTICS
            </p>
            <AnalyticsSummary analytics={analytics} range={range} />
          </div>
        </section>

        <div id="alerts-activity" className="scroll-mt-20 flex flex-col gap-2">
          <p className="text-[11px] font-semibold tracking-wider uppercase text-[#687386]">
            ALERTS &amp; ACTIVITY
          </p>
          <div className="flex flex-col gap-6">
            <AlertsBanner alerts={combinedAlerts} />
            <ActivityTimeline events={timelineEvents} />
          </div>
        </div>

        <div id="device-health" className="scroll-mt-20 flex flex-col gap-2">
          <p className="text-[11px] font-semibold tracking-wider uppercase text-[#687386]">
            SYSTEM HEALTH
          </p>
          <DeviceHealth
            device={device}
            lastSeenAt={lastSeenAt}
            wifiRssi={wifiRssi}
            nowMs={nowMs}
            isOnline={isOnline}
          />
        </div>

        <div id="reports" className="scroll-mt-20 flex flex-col gap-2">
          <p className="text-[11px] font-semibold tracking-wider uppercase text-[#687386]">
            REPORTS
          </p>
          <CsvExportCard deviceId={deviceId} />
        </div>

        <footer className="mt-auto border-t border-[#E5EAF2] pt-4 text-xs text-[#687386]">
          Latest reading timestamp:{' '}
          <span className="font-medium text-[#172033]">
            {formatTimestamp(latestReading?.recorded_at ?? null)}
          </span>
        </footer>
      </div>
    </>
  );
}

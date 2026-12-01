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
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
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

  const selectedAlert =
    combinedAlerts.find((a) => a.id === selectedAlertId) ?? combinedAlerts[0] ?? null;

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
      {
        root: scrollContainerRef.current,
        rootMargin: '-20px 0px -60% 0px',
        threshold: 0,
      },
    );

    for (const item of NAV_ITEMS) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [loading, error]);

  const handleNavigate = useCallback((id: NavSectionId) => {
    setActiveSection(id);
    if (window.location.hash !== `#${id}`) {
      window.history.pushState(null, '', `#${id}`);
    }
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';

    if (id === 'overview') {
      scrollContainerRef.current?.scrollTo({ top: 0, behavior });
      return;
    }

    document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' });
  }, []);

  useEffect(() => {
    const validIds = new Set<string>(NAV_ITEMS.map((item) => item.id));

    const syncFromHash = () => {
      const hashId = window.location.hash.replace(/^#/, '');
      if (!validIds.has(hashId)) return;
      const targetId = hashId as NavSectionId;
      setActiveSection(targetId);
      if (targetId === 'overview') {
        scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
      } else {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    };

    syncFromHash();
    window.addEventListener('popstate', syncFromHash);
    window.addEventListener('hashchange', syncFromHash);
    return () => {
      window.removeEventListener('popstate', syncFromHash);
      window.removeEventListener('hashchange', syncFromHash);
    };
  }, [loading]);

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
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#F3F2FC]">
      <Navbar activeSection={activeSection} onNavigate={handleNavigate} />
      <div
        ref={scrollContainerRef}
        className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-5 sm:px-6 lg:px-8"
      >
        <div id="overview" className="scroll-mt-4 flex flex-col gap-6">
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
            <section className="flex items-center gap-3 rounded-full border border-[#EAE9F2] bg-white px-5 py-3 shadow-[0_6px_20px_-6px_rgba(25,26,48,0.06)]">
              <Droplets className="h-4 w-4 shrink-0 text-[#6045E8]" aria-hidden="true" />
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
              title="Rain Sensor"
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
              accentClass="text-[#6045E8]"
              iconBgClass="bg-[#6045E8]/10"
              illustration={
                <svg width="56" height="52" viewBox="0 0 56 52" fill="none">
                  <path d="M16 32h24a8 8 0 0 0 1.2-15.9A11 11 0 0 0 19.5 14 9 9 0 0 0 16 32Z" fill="#E0DCFA" />
                  <path d="M21 37v5M28 37v6M35 37v5" stroke="#7964F2" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              }
            />

            <KpiCard
              title="Water Level"
              value={waterAdc !== null ? `${waterAdc} ADC` : '—'}
              subtitle={`${interpretWaterLevel(waterAdc)} (low <= ${THRESHOLDS.WATER_LOW}, high >= ${THRESHOLDS.WATER_HIGH})`}
              badgeLabel={interpretWaterLevel(waterAdc)}
              badgeTone="water"
              icon={Droplets}
              accentClass="text-[#2878D0]"
              iconBgClass="bg-[#2878D0]/10"
              illustration={
                <svg width="52" height="56" viewBox="0 0 52 56" fill="none">
                  <rect x="12" y="10" width="28" height="38" rx="6" fill="#E6EFFB" stroke="#9EC2F5" strokeWidth="2" />
                  <rect x="14" y="28" width="24" height="18" rx="4" fill="#6D9DF2" opacity="0.85" />
                  <rect x="20" y="6" width="12" height="4" rx="2" fill="#9EC2F5" />
                </svg>
              }
            />

            <KpiCard
              title="Pump Status"
              value={pumpValue}
              subtitle={pumpSubtitle}
              badgeLabel={!isOnline ? 'Offline' : pumpRunning === null ? 'Unknown' : pumpRunning ? 'Active' : 'Idle'}
              badgeTone={!isOnline ? 'offline' : pumpRunning ? 'pump' : 'neutral'}
              icon={Activity}
              accentClass="text-[#45B987]"
              iconBgClass="bg-[#45B987]/12"
              illustration={
                <svg width="56" height="48" viewBox="0 0 56 48" fill="none">
                  <circle cx="28" cy="24" r="14" fill="#E0DCFA" stroke="#7964F2" strokeWidth="2" />
                  <circle cx="28" cy="24" r="6" fill="#6045E8" />
                  <rect x="8" y="20" width="8" height="8" rx="2" fill="#7964F2" />
                  <rect x="40" y="20" width="8" height="8" rx="2" fill="#7964F2" />
                </svg>
              }
            />

            <KpiCard
              title="Device Connection"
              value={isOnline ? 'Online' : 'Offline'}
              subtitle={`Wi-Fi RSSI: ${wifiRssi !== null ? `${wifiRssi} dBm (${interpretRssi(wifiRssi)})` : '—'}`}
              badgeLabel={device?.firmware_version ?? 'No FW'}
              badgeTone={isOnline ? 'pump' : 'offline'}
              icon={Wifi}
              accentClass={isOnline ? 'text-[#45B987]' : 'text-[#E5A05A]'}
              iconBgClass={isOnline ? 'bg-[#45B987]/12' : 'bg-[#E5A05A]/15'}
              illustration={
                <svg width="56" height="52" viewBox="0 0 56 52" fill="none">
                  <rect x="10" y="32" width="36" height="12" rx="4" fill="#6045E8" />
                  <circle cx="18" cy="38" r="2" fill="#45B987" />
                  <circle cx="24" cy="38" r="2" fill="#FFFFFF" opacity="0.7" />
                  <path d="M20 24a12 12 0 0 1 16 0M15 19a19 19 0 0 1 26 0" stroke="#7964F2" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              }
            />
          </section>
        </div>

        <section
          id="live-monitoring"
          aria-label="Historical telemetry"
          className="scroll-mt-20 flex flex-col gap-4"
        >
          <div className="rounded-[26px] bg-[#191A30] p-5 text-white shadow-[0_12px_32px_-8px_rgba(25,26,48,0.35)] sm:p-6">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[310px_1fr_1fr]">
              <aside className="flex flex-col justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-white">Live Monitoring</h2>
                  <p className="mt-0.5 text-xs text-[#85859A]">
                    Real-time sensor data and history
                  </p>
                  <div className="mt-3">
                    <RangeTabs value={range} onChange={setRange} />
                  </div>
                </div>

                <dl className="divide-y divide-white/10">
                  <div className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-2.5">
                      <Droplets className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
                      <div>
                        <dt className="text-xs font-semibold text-white">Water ADC</dt>
                        <dd className="text-[11px] text-[#85859A]">Tank water level sensor</dd>
                      </div>
                    </div>
                    <dd className="text-sm font-bold text-white tabular-nums">
                      {waterAdc !== null ? waterAdc : '—'}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-2.5">
                      <CloudRain className="h-4 w-4 text-[#45B987]" aria-hidden="true" />
                      <div>
                        <dt className="text-xs font-semibold text-white">Rain ADC</dt>
                        <dd className="text-[11px] text-[#85859A]">Raindrop sensor reading</dd>
                      </div>
                    </div>
                    <dd className="text-sm font-bold text-white tabular-nums">
                      {rainAdc !== null ? rainAdc : '—'}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-2.5">
                      <Activity className="h-4 w-4 text-[#A799FF]" aria-hidden="true" />
                      <div>
                        <dt className="text-xs font-semibold text-white">Pump Status</dt>
                        <dd className="text-[11px] text-[#85859A]">Pump operation status</dd>
                      </div>
                    </div>
                    <dd className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-white">
                      {pumpValue}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-2.5">
                      <Wifi className="h-4 w-4 text-[#E5A05A]" aria-hidden="true" />
                      <div>
                        <dt className="text-xs font-semibold text-white">Device Status</dt>
                        <dd className="text-[11px] text-[#85859A]">Connection status</dd>
                      </div>
                    </div>
                    <dd
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isOnline
                          ? 'bg-[#45B987]/20 text-[#45B987]'
                          : 'bg-[#E5A05A]/20 text-[#E5A05A]'
                      }`}
                    >
                      {isOnline ? 'Online' : 'Offline'}
                    </dd>
                  </div>
                </dl>
              </aside>

              <TimeSeriesChart
                title="Water Level Trend"
                legendLabel="Water ADC"
                data={series}
                dataKey="water_avg"
                strokeColor="#A799FF"
                loading={seriesLoading}
                variant="dark"
                thresholds={[
                  { value: THRESHOLDS.WATER_HIGH, label: 'HIGH', color: '#7964F2' },
                  { value: THRESHOLDS.WATER_LOW, label: 'LOW', color: '#E5A05A' },
                ]}
              />

              <TimeSeriesChart
                title="Rainfall Trend"
                legendLabel="Rain ADC"
                data={series}
                dataKey="rain_avg"
                strokeColor="#C4B5FD"
                loading={seriesLoading}
                variant="dark"
                thresholds={[
                  { value: THRESHOLDS.RAIN_WET, label: 'WET', color: '#A799FF' },
                  { value: THRESHOLDS.RAIN_DRY, label: 'DRY', color: '#85859A' },
                ]}
              />
            </div>
          </div>

          <div id="historical-analytics" className="scroll-mt-20 flex flex-col gap-3">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-[#191A30]">
                Historical Analytics
              </h2>
              <p className="text-xs text-[#85859A]">
                Sensor data insights and statistical analysis
              </p>
            </div>
            <AnalyticsSummary
              analytics={analytics}
              series={series}
              range={range}
              onRangeChange={setRange}
            />
          </div>
        </section>

        <div id="alerts-activity" className="scroll-mt-20 flex flex-col gap-2">
          <div>
          <h2 className="text-xl font-bold tracking-tight text-[#191A30]">
            Alerts &amp; Activity
          </h2>
          <span className="mt-1 block h-0.5 w-8 rounded-full bg-[#6045E8]" />
        </div>
          <div className="grid grid-cols-1 gap-5 rounded-[22px] bg-[#191A30] p-5 shadow-[0_12px_32px_-8px_rgba(25,26,48,0.35)] lg:grid-cols-12">
            <div className="lg:col-span-5">
              <AlertsBanner
                alerts={combinedAlerts}
                selectedAlertId={selectedAlert?.id ?? null}
                onSelectAlert={setSelectedAlertId}
              />
            </div>
            <div className="lg:col-span-7">
              <ActivityTimeline events={timelineEvents} selectedAlert={selectedAlert} />
            </div>
          </div>
        </div>

        <div id="device-health" className="scroll-mt-20 flex flex-col gap-3">
          <div>
              <h2 className="text-xl font-bold tracking-tight text-[#191A30]">
              System Health
            </h2>
            <span className="mt-1 block h-0.5 w-8 rounded-full bg-[#6045E8]" />
          </div>
          <DeviceHealth
            device={device}
            lastSeenAt={lastSeenAt}
            wifiRssi={wifiRssi}
            nowMs={nowMs}
            isOnline={isOnline}
          />
        </div>

        <div id="reports" className="scroll-mt-20 flex flex-col gap-3">
          <div>
              <h2 className="text-xl font-bold tracking-tight text-[#191A30]">
              Reports
            </h2>
            <span className="mt-1 block h-0.5 w-8 rounded-full bg-[#6045E8]" />
          </div>
          <CsvExportCard deviceId={deviceId} />
        </div>

        <footer className="mt-auto border-t border-[#E5EAF2] pt-4 text-xs text-[#687386]">
          Latest reading timestamp:{' '}
          <span className="font-medium text-[#172033]">
            {formatTimestamp(latestReading?.recorded_at ?? null)}
          </span>
        </footer>
      </div>
    </div>
  );
}

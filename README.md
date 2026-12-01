# Smart Rainwater Monitoring System

**Infynux Solutions** — Public Read-Only IoT Telemetry & Monitoring Dashboard

---

## 1. Project Overview

### Project Purpose
The Smart Rainwater Monitoring System provides real-time and historical visibility into rainwater harvesting conditions, tank water levels, pump activity, and edge-device connectivity.

### Problem Statement
Manual inspection of rainwater collection tanks and rain-triggered pumps is error-prone and provides no historical record of rainfall events, tank levels, or pump runtimes.

### Proposed Solution
An ESP32-based sensor node collects analog rain and water-level readings and sends authenticated telemetry to **Supabase PostgreSQL**. A **React 18 + TypeScript + Vite** dashboard subscribes to **Supabase Realtime** updates and renders live KPIs, historical charts, analytics, alerts, activity timelines, device health, and CSV exports.

### Main Objectives
- Display real-time sensor telemetry without fabricated, seeded, or placeholder readings.
- Provide public read-only monitoring without login/signup friction.
- Enforce strict database security so anonymous dashboard visitors can only read telemetry and never write data or access device secrets.
- Maintain a clean, pure-white (`#FFFFFF`) enterprise monitoring interface across desktop, tablet, and mobile viewports.

### Key Features
- **Overview**: Device header, Online/Offline status (35-second threshold), Realtime connection status, and 4 KPI cards (Rain, Water, Pump, Device).
- **Live Monitoring**: Recharts time-series charts for Water ADC and Rain ADC with `1H`, `6H`, `24H`, `7D`, and `30D` ranges and null-gap handling (`connectNulls={false}`).
- **Historical Analytics**: Database-aggregated Average, Minimum, Maximum ADC, and sample counts via `readings_series` and `readings_analytics`.
- **Alerts & Activity**: Deduplicated session alerts and chronological state-transition timeline.
- **Device Health**: Connection status, Wi-Fi RSSI, last communication, firmware version, and registration timestamp.
- **Reports & CSV Export**: Bounded CSV export (`1H`, `6H`, `24H`, `7D`, or custom date range) formatted for Microsoft Excel.

### Project Scope & Limitations
- **Monitoring-only**: The dashboard cannot send commands to turn the pump ON or OFF.
- **Hardware pending**: No ESP32 Arduino sketch is currently present in this repository; live hardware ingestion has not yet been tested.

---

## 2. System Architecture

```mermaid
flowchart LR
  ESP32["ESP32 Sensor Node (Pending)"] -->|HTTPS POST /rpc/ingest_reading| Supabase["Supabase API"]
  Supabase -->|SHA-256 Auth + Insert| Postgres["PostgreSQL (devices, readings)"]
  Postgres -->|supabase_realtime| Realtime["Supabase Realtime"]
  Realtime -->|WebSocket INSERT / UPDATE| Dashboard["React Dashboard (Vite + TS)"]
  Dashboard -->|Anon SELECT + RPC| Postgres
```

- **ESP32 (Edge Hardware)**: Reads rain and water-level ADC sensors, manages local pump/relay logic, and calls `ingest_reading` over HTTPS.
- **Supabase PostgreSQL**: Stores `devices`, `device_secrets` (SHA-256 hashes), and `readings` with Row Level Security (RLS).
- **Supabase Realtime**: Broadcasts `INSERT` events on `readings` and `UPDATE` events on `devices` to subscribed clients.
- **React Dashboard**: Public read-only SPA consuming `devices`, `readings`, `readings_series`, and `readings_analytics` using the public anon key.

---

## 3. Hardware Components

> **Note**: No ESP32 Arduino sketch (`.ino`) is currently present in the workspace. Specific GPIO pin mappings for the ESP32, FC-37/YL-83 rain sensor, water-level sensor, relay module, BC547 transistor driver, and SSD1306 OLED display are **not verified** in repository files and will be documented once the firmware sketch is added.

---

## 4. Software Technologies

Verified from [`dashboard/package.json`](dashboard/package.json):

| Technology | Version | Role |
|---|---|---|
| React | `^18.3.1` | UI library |
| TypeScript | `^5.8.3` | Strict type checking |
| Vite | `^6.3.5` | Build tool & dev server |
| Tailwind CSS | `^4.1.8` (`@tailwindcss/vite`) | Styling |
| Supabase JS | `@supabase/supabase-js` | Database, RPC & Realtime client |
| Recharts | `^2.15.3` | Time-series line charts |
| Lucide React | `^0.511.0` | Minimal enterprise icons |
| Inter Variable | `@fontsource-variable/inter` `^5.2.5` | Typography |

---

## 5. Project Folder Structure

```text
Water_Reading/
├── .gitignore
├── README.md
├── supabase/
│   └── migrations/
│       ├── 0001_init.sql                  # Core tables, RLS, ingest_reading, readings_series, Realtime, pg_cron
│       ├── 0002_public_read_only.sql      # Public anon SELECT policies & readings_series EXECUTE grant
│       └── 0003_analytics_rpc.sql         # readings_analytics(p_device_id, p_since) RPC
└── dashboard/
    ├── .env.example                       # Required VITE_* environment variable names
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── tsconfig.json                      # TypeScript strict mode config
    ├── vite.config.ts                     # Vite + React + Tailwind v4 plugin
    ├── public/
    └── src/
        ├── App.tsx                        # Config validation & Dashboard entry
        ├── index.css                      # Tailwind v4 + Inter Variable + #FFFFFF base
        ├── main.tsx                       # React 18 root mount
        ├── types.ts                       # Thresholds, firmware labels, DB & UI types
        ├── components/
        │   ├── ActivityTimeline.tsx       # Chronological state-transition log
        │   ├── AlertsBanner.tsx           # Deduplicated session alerts
        │   ├── AnalyticsSummary.tsx       # Avg / Min / Max ADC summary cards
        │   ├── CsvExportCard.tsx          # Date-range selector & CSV download
        │   ├── DeviceHealth.tsx           # Connection, RSSI, firmware, registration
        │   ├── Header.tsx                 # Device title, ID, Online/Offline & Realtime chips
        │   ├── KpiCard.tsx                # KPI metric card with tinted icon badge
        │   ├── Navbar.tsx                 # Sticky 6-section single-page navigation
        │   ├── RangeTabs.tsx              # 1H / 6H / 24H / 7D / 30D selector
        │   ├── Skeleton.tsx               # Loading skeleton
        │   ├── StatusChip.tsx             # Accessible status badge
        │   └── TimeSeriesChart.tsx        # Recharts line chart with null-gap support
        ├── hooks/
        │   ├── useDeviceLive.ts           # Snapshot, RPCs & single Realtime channel
        │   └── useNow.ts                  # 5-second clock tick for offline detection
        ├── lib/
        │   ├── config.ts                  # Env var validation
        │   ├── csv.ts                     # CSV escaping, BOM, & Blob download
        │   ├── format.ts                  # Timestamps, RSSI, water level, null gaps
        │   └── supabase.ts                # Supabase client (anon key only)
        └── pages/
            └── Dashboard.tsx              # Main single-page dashboard
```

---

## 6. Hardware and Firmware Working

- **Dashboard-aligned firmware constants** (defined in [`dashboard/src/types.ts`](dashboard/src/types.ts)):
  - `RAIN_WET = 2500`, `RAIN_DRY = 3000`
  - `WATER_HIGH = 2200`, `WATER_LOW = 1400`
  - `PUMP_MAX_RUN_S = 60`, `OFFLINE_AFTER_MS = 35000`
- **Firmware status labels**: `INITIALIZING`, `NO RAIN`, `COLLECTING`, `WATER HIGH`, `TRANSFERRING`, `LEVEL LOW`, `MAX RUN STOP`, `COOLDOWN`.
- **Distinction**: The ESP32 firmware owns all sensor sampling and relay/pump control. The dashboard is strictly read-only.

---

## 7. Supabase Database Design

### Tables (`0001_init.sql`)
- **`public.devices`**: `id TEXT PRIMARY KEY`, `name TEXT NOT NULL`, `last_seen_at TIMESTAMPTZ`, `wifi_rssi SMALLINT`, `firmware_version TEXT`, `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`.
- **`public.device_secrets`**: `device_id TEXT PRIMARY KEY REFERENCES devices(id) ON DELETE CASCADE`, `key_hash TEXT NOT NULL`. Completely revoked from `PUBLIC`, `anon`, and `authenticated`.
- **`public.readings`**: `id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY`, `device_id TEXT NOT NULL REFERENCES devices(id) ON DELETE CASCADE`, `recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()`, `rain_adc SMALLINT CHECK (0..4095)`, `water_adc SMALLINT CHECK (0..4095)`, `rain_detected BOOLEAN`, `pump_running BOOLEAN`, `status TEXT CHECK (char_length(status) <= 24)`, `wifi_rssi SMALLINT`.
- **Index**: `readings_device_time_idx` on `public.readings (device_id, recorded_at DESC)`.

### Migrations (Apply in Order)
1. [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql): Enables `pgcrypto` in `extensions`, creates tables/index, enables RLS, creates `ingest_reading` and `readings_series`, configures `supabase_realtime`, and schedules `pg_cron` 30-day cleanup at `03:15 UTC`.
2. [`supabase/migrations/0002_public_read_only.sql`](supabase/migrations/0002_public_read_only.sql): Grants `anon` `SELECT` on `devices` and `readings` + `EXECUTE` on `readings_series`.
3. [`supabase/migrations/0003_analytics_rpc.sql`](supabase/migrations/0003_analytics_rpc.sql): Creates `readings_analytics(p_device_id, p_since)` (`SECURITY INVOKER`) returning `rain_avg`, `rain_min`, `rain_max`, `water_avg`, `water_min`, `water_max`, and `sample_count`.

---

## 8. ESP32 to Supabase Communication

The ESP32 ingests telemetry by calling the `public.ingest_reading` RPC (`SECURITY DEFINER`, `SET search_path = public, extensions`, granted to `anon`):
- **Parameters**: `p_device_id`, `p_device_key`, `p_rain_adc`, `p_water_adc`, `p_rain_detected`, `p_pump_running`, `p_status`, `p_wifi_rssi` (optional), `p_firmware` (optional).
- **Authentication**: Hashes `p_device_key` with SHA-256 (`extensions.digest`) and compares it against `device_secrets.key_hash`. Invalid credentials raise `ERRCODE = '28000'`.
- **Server Timestamp**: Inserts into `readings` using server `now()` and updates `devices.last_seen_at`, `wifi_rssi`, and `firmware_version`.

---

## 9. Dashboard Installation and Setup (Windows)

**Prerequisites**: Node.js (v20+ recommended; verified on `v24.19.0`) and npm (`11.17.0`).

```powershell
cd C:\Users\divya\OneDrive\Desktop\Water_Reading\dashboard
npm install
copy .env.example .env
# Edit .env with your VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, and VITE_DEVICE_ID
npm run dev
```

To build for production (includes strict TypeScript check):
```powershell
npm run build
```

---

## 10. Environment Variables

Template in [`dashboard/.env.example`](dashboard/.env.example):
```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_DEVICE_ID=
```
- `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY`: Public client configuration.
- `VITE_DEVICE_ID`: Target device identifier (e.g., `rain-node-01`).
- **Never** place `service_role` keys or raw device keys in `dashboard/.env` or frontend code.

---

## 11. Dashboard Features

1. **Overview (`#overview`)**: Device header, Online/Offline & Realtime badges, waiting banner when no readings exist, and 4 KPI cards.
2. **Live Monitoring (`#live-monitoring`)**: Water ADC & Rain ADC Recharts with `1H` (10s), `6H` (60s), `24H` (300s), `7D` (1800s), and `30D` (7200s) buckets.
3. **Historical Analytics (`#historical-analytics`)**: Average, Minimum, Maximum ADC, and sample count for the selected range.
4. **Alerts & Activity (`#alerts-activity`)**: Deduplicated session alerts + chronological state-transition timeline.
5. **Device Health (`#device-health`)**: Connection, Wi-Fi RSSI, last communication, firmware version, and registration date.
6. **Reports (`#reports`)**: CSV export with preset and custom date ranges.

---

## 12. Data Flow – End to End

1. Sensors collect rain/water ADC values *(Pending hardware)*.
2. ESP32 processes readings and connects to Wi-Fi *(Pending hardware)*.
3. ESP32 calls `ingest_reading` over HTTPS *(Pending hardware)*.
4. PostgreSQL validates SHA-256 key hash, stores reading, and updates `devices.last_seen_at` *(SQL implemented; live test pending)*.
5. Supabase Realtime broadcasts `INSERT`/`UPDATE` events *(Configured; live test pending)*.
6. React dashboard updates KPIs, charts, analytics, alerts, timeline, and device health *(Implemented; build verified)*.

---

## 13. Security and Access Control

- **Public Read-Only**: `anon` has `SELECT` on `devices` and `readings` and `EXECUTE` on `readings_series` / `readings_analytics` (`SECURITY INVOKER`).
- **No Browser Writes**: `anon` has zero `INSERT`, `UPDATE`, or `DELETE` privileges.
- **Secret Isolation**: `device_secrets` is revoked from all client roles; `service_role` keys are never used in the frontend.
- **No Pump Control**: The dashboard has no write endpoints or pump-control UI.

---

## 14. Analytics and Calculations

- **Online/Offline**: `nowMs - Date.parse(lastSeenAt) <= 35000` (evaluated every 5 seconds via `useNow`).
- **Time-Series Gaps**: `buildSeriesWithNullGaps` inserts `null` points when gaps exceed `3 * bucketSeconds`, rendered with `connectNulls={false}`.
- **Aggregations**: `readings_analytics` computes `avg()`, `min()`, `max()`, and `count(id)` in PostgreSQL.

---

## 15. CSV Export

- **Ranges**: `1H`, `6H`, `24H`, `7D`, and `CUSTOM` (`start < end` validated).
- **Columns**: `id, device_id, recorded_at, rain_adc, water_adc, rain_detected, pump_running, status, wifi_rssi`.
- **Limit & Formatting**: Capped at `5000` rows, UTF-8 BOM (`\uFEFF`) + `\r\n` for Excel, and displays `"No readings available for the selected date range."` when empty.

---

## 16. Running and Testing the Project

```powershell
# TypeScript strict check + production build
npm --prefix dashboard run build

# TypeScript check only
npm --prefix dashboard run typecheck

# Start dev server
npm --prefix dashboard run dev
```

- **Verified**: `npm --prefix dashboard run build` (`tsc --noEmit && vite build`) passes with 0 errors.
- **Pending**: Live browser rendering, live Supabase Realtime, and live ESP32 hardware ingestion.

---

## 17. Troubleshooting

- **Missing env vars**: The app displays `"Environment configuration required"` listing missing `VITE_*` keys.
- **Device shows Offline**: Normal when `last_seen_at` is missing or older than 35 seconds.
- **No readings**: Dashboard displays `"Waiting for the first reading from the device."` and empty chart states.
- **CSV export empty**: Displays `"No readings available for the selected date range."` without downloading an empty file.

---

## 18. Current Project Status and Limitations

- **Completed**: Frontend dashboard (all 6 sections), strict TypeScript build, and Supabase SQL migrations (`0001`–`0003`).
- **Pending**: ESP32 Arduino firmware, live hardware telemetry, and live browser/Supabase end-to-end verification.

---

## 19. Future Enhancements

- Add ESP32 Arduino sketch and hardware wiring documentation.
- Add tank calibration metadata (`water_adc_empty`, `water_adc_full`, `tank_capacity_liters`) if percentage/volume gauges are desired.

---

## 20. Conclusion

The Smart Rainwater Monitoring Dashboard provides a secure, public read-only, pure-white enterprise monitoring interface backed by Supabase PostgreSQL and Realtime, ready for ESP32 hardware integration.

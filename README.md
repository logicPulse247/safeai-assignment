# Operations Usage Dashboard

A small full-stack dashboard for reviewing 30 days of service usage. The React client reads the supplied JSON through an Express API and presents filtered request, error, cost, and latency views for an operations audience.

## Features

- One daily trend chart with selectable Requests, Errors, Error Rate, Cost, and P95 Latency metrics.
- Service and date-range filters that update the chart, KPI cards, service table, and relevant data-quality insights.
- KPI cards for total requests, weighted error rate, and valid cost.
- Sortable service performance table with request, error, error-rate, and valid-cost totals.
- Data-quality panel for verified negative costs, exact duplicates, service-name capitalization inconsistencies, and missing service records.
- Loading, empty, and API error states.
- Responsive React layout with Tailwind CSS and Recharts.

## Technology stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Recharts
- **Backend:** Node.js, Express, TypeScript
- **Tests:** Vitest
- **Development:** npm workspaces and concurrently

## Project structure

```text
.
├── client/
│   ├── src/
│   │   ├── components/       # Dashboard, table, and chart components
│   │   ├── services/         # Typed API calls
│   │   ├── types/            # Frontend API response types
│   │   └── utils/            # Daily aggregation and formatting
│   ├── vite.config.ts        # /api proxy to Express
│   └── package.json
├── server/
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── services/         # Loading, validation, and aggregation
│   │   ├── types/
│   │   └── utils/
│   ├── test/                 # Backend data-processing tests
│   └── package.json
├── service-usage.json        # Original supplied dataset
├── package.json              # Workspace scripts
└── package-lock.json
```

## Prerequisites

- Node.js 20 or later
- npm 10 or later

## Installation and startup

From the project root, install dependencies:

```bash
npm install
```

Start both applications with one command:

```bash
npm run dev
```

Vite serves the frontend at `http://localhost:5173` by default. Express serves the API on port `3001`; Vite proxies `/api` requests to it. If Vite's default port is occupied, Vite selects another available port. Set `PORT` to change the API port; update the Vite proxy target if you use a different port.

## API endpoints

All endpoints return JSON. `service` matches the source label exactly, including capitalization. `startDate` and `endDate` use `YYYY-MM-DD`; either may be omitted. The date range is inclusive. Unsupported parameters, malformed dates, and reversed ranges return HTTP 400.

| Method and path | Response |
|---|---|
| `GET /api/health` | `{"status":"ok"}` |
| `GET /api/usage?service=search&startDate=2026-10-01&endDate=2026-10-30` | `{ "data": UsageRecord[], "dataQualityWarnings": DataQualityWarning[] }` |
| `GET /api/usage/metrics?...` | `{ "metrics": { "totalRequests", "weightedErrorRatePercent", "totalValidCostUsd" }, "dataQualityWarnings": [...] }` |
| `GET /api/usage/insights?...` | `{ "insights": DataQualityWarning[] }` |

`GET /api/usage` returns the original records matching the filters, including suspicious rows and exact duplicates. Warnings are exposed separately. Metrics and dashboard aggregates apply the data-cleaning rules below.

## Data-quality handling

- **Exact duplicates:** Deduplicated before request, error, cost, and chart aggregates so they cannot inflate totals. Original records remain present in the usage API response, and a warning identifies duplicate source records.
- **Negative cost:** The `search` record with `cost_usd: -130.28` on 2026-10-09 is reported and excluded from spend only. Its requests and errors remain included.
- **Null latency:** `p95_ms: null` is preserved and omitted from latency observations; it is never converted to zero. For All services, the daily latency chart shows the mean of available per-service P95 observations for that date. This is not a combined percentile. Selecting one service displays its available source P95 values directly.
- **Service capitalization:** `Payments-API` remains distinct from `payments-api`. The capitalization anomaly and the missing 2026-10-19 `web-gateway` record are reported; no records are renamed or created.
- **Error rate:** Weighted error rate is `sum(errors) / sum(requests) * 100`. Daily error rate uses that day's totals and returns zero when the request denominator is zero.

## Tests and builds

Run backend data-processing tests:

```bash
npm test --workspace server
```

Build the frontend and backend:

```bash
npm run build --workspace client
npm run build --workspace server
```

## Known limitations

- The API reads a static JSON file; there is no database, authentication, or deployment configuration.
- P95 values are per-service summary statistics. Averaging them for the All services chart is a display summary, not a statistically combined P95. A true combined percentile requires raw latency observations or histogram data.
- The current development dependency tree reports six npm audit findings (three moderate, one high, and two critical), all in the Vite/Vitest development toolchain. `npm audit --omit=dev` reports zero vulnerabilities. Patched releases require major-version changes beyond the current Vite 5 and Vitest 2 lines; those changes were not applied during this review.
- The production frontend build emits a bundle-size warning because its main JavaScript chunk exceeds 500 kB before gzip.

## With more time

I would update the development toolchain through a reviewed and tested major-version migration, add frontend interaction tests for the selector and filters, and replace the averaged P95 summary with a true combined percentile if raw latency distributions become available.

import { useEffect, useMemo, useState } from 'react';
import { DataQualityPanel } from './components/DataQualityPanel';
import { DashboardHeader } from './components/DashboardHeader';
import { AnalyticsChart } from './components/AnalyticsChart';
import { ServiceTable } from './components/ServiceTable';
import { Sidebar } from './components/Sidebar';
import { StatCard } from './components/StatCard';
import { fetchInsights, fetchMetrics, fetchUsage } from './services/usage-api';
import type { DashboardData, UsageFilters } from './types/api';
import { formatCurrency, formatNumber, formatPercent, getServiceNames } from './utils/usage';

const emptyFilters: UsageFilters = { service: '', startDate: '', endDate: '' };

export default function App() {
  const [filters, setFilters] = useState<UsageFilters>(emptyFilters);
  const [serviceOptions, setServiceOptions] = useState<string[]>([]);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const query = useMemo(() => ({
    service: filters.service || undefined,
    startDate: filters.startDate || undefined,
    endDate: filters.endDate || undefined,
  }), [filters]);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError(null);

    Promise.all([fetchUsage(query), fetchMetrics(query), fetchInsights(query)])
      .then(([usage, metricResponse, insightResponse]) => {
        if (!current) return;
        if (!query.service && !query.startDate && !query.endDate) {
          setServiceOptions(getServiceNames(usage.data));
        }
        setDashboardData({
          records: usage.data,
          metrics: metricResponse.metrics,
          warnings: insightResponse.insights,
        });
      })
      .catch((cause: unknown) => {
        if (current) setError(cause instanceof Error ? cause.message : 'Unable to load dashboard data.');
      })
      .finally(() => {
        if (current) setLoading(false);
      });

    return () => { current = false; };
  }, [query, reloadKey]);

  const reportingPeriod = useMemo(() => {
    const dates = dashboardData?.records.map((record) => record.date).sort();
    const start = filters.startDate || dates?.[0];
    const end = filters.endDate || dates?.[dates.length - 1];
    if (!start || !end) return 'No reporting period';
    return `${formatShortDate(start)} – ${formatShortDate(end)}`;
  }, [dashboardData, filters.endDate, filters.startDate]);

  const applyDates = (startDate: string, endDate: string) => {
    setFilters((current) => ({ ...current, startDate, endDate }));
  };
  const clearFilters = () => setFilters(emptyFilters);
  const hasFilters = Boolean(filters.service || filters.startDate || filters.endDate);

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <Sidebar />
      <main className="min-h-screen lg:pl-[260px]">
        <DashboardHeader
          service={filters.service}
          serviceOptions={serviceOptions}
          startDate={filters.startDate}
          endDate={filters.endDate}
          reportingPeriod={reportingPeriod}
          onServiceChange={(service) => setFilters((current) => ({ ...current, service }))}
          onApplyDates={applyDates}
          onClearFilters={clearFilters}
          hasFilters={hasFilters}
        />

        <div className="mx-auto max-w-[1600px] px-4 pb-10 sm:px-6 lg:px-9">
          {error && (
            <div role="alert" className="mb-6 flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 sm:flex-row sm:items-center sm:justify-between">
              <span>{error}</span>
              <button className="font-semibold underline underline-offset-2" onClick={() => setReloadKey((key) => key + 1)}>Try again</button>
            </div>
          )}

          {loading && !dashboardData ? (
            <DashboardLoadingState />
          ) : dashboardData ? (
            <>
              <section id="overview" className="mb-7 scroll-mt-24">
                <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Overview</p>
                    <h2 className="text-xl font-semibold tracking-tight text-slate-900">Service health at a glance</h2>
                  </div>
                  {loading && <span className="text-xs font-medium text-slate-400">Updating view…</span>}
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  <StatCard label="Total requests" value={formatNumber(dashboardData.metrics.totalRequests)} detail="Across selected services and dates" icon="requests" accent="blue" loading={loading} />
                  <StatCard label="Weighted error rate" value={formatPercent(dashboardData.metrics.weightedErrorRatePercent)} detail="Total errors ÷ total requests" icon="errors" accent="rose" loading={loading} />
                  <StatCard label="Total valid cost" value={formatCurrency(dashboardData.metrics.totalValidCostUsd)} detail="Negative costs excluded from spend" icon="cost" accent="emerald" loading={loading} />
                </div>
              </section>

              <AnalyticsChart records={dashboardData.records} loading={loading} onClearFilters={clearFilters} />
              {dashboardData.records.length > 0 && (
                <>
                  <section id="services" className="mb-6 scroll-mt-24"><ServiceTable records={dashboardData.records} /></section>
                  <section id="data-quality" className="scroll-mt-24"><DataQualityPanel warnings={dashboardData.warnings} /></section>
                </>
              )}
            </>
          ) : !error ? (
            <DashboardLoadingState />
          ) : (
            <EmptyErrorState onRetry={() => setReloadKey((key) => key + 1)} />
          )}

          <footer className="mt-8 border-t border-slate-200/80 pt-4 text-xs text-slate-400">Operations usage · Reporting period {reportingPeriod}</footer>
        </div>
      </main>
    </div>
  );
}

function formatShortDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}

function DashboardLoadingState() {
  return (
    <div className="space-y-6" aria-label="Loading dashboard" aria-busy="true">
      <div className="h-8 w-64 animate-pulse rounded bg-slate-200" />
      <div className="grid gap-4 md:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-36 animate-pulse rounded-2xl bg-white shadow-sm" />)}</div>
      <div className="h-[420px] animate-pulse rounded-2xl bg-white" />
    </div>
  );
}

function EmptyErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
      <h3 className="font-semibold text-slate-900">Dashboard data is unavailable</h3>
      <p className="mt-1 text-sm text-slate-500">Check that the API is running, then try again.</p>
      <button onClick={onRetry} className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700">Retry</button>
    </div>
  );
}

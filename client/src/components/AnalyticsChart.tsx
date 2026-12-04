import { useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { UsageRecord } from '../types/api';
import { aggregateDailyUsage, formatAxisDate, formatCurrency, formatNumber } from '../utils/usage';

type MetricKey = 'requests' | 'errors' | 'errorRatePercent' | 'validCostUsd' | 'p95LatencyMs';

const metricOptions: { value: MetricKey; label: string; axisLabel: string; tooltipLabel: string; color: string }[] = [
  { value: 'requests', label: 'Requests', axisLabel: 'Requests', tooltipLabel: 'Requests', color: '#5b5bd6' },
  { value: 'errors', label: 'Errors', axisLabel: 'Errors', tooltipLabel: 'Errors', color: '#dc5a72' },
  { value: 'errorRatePercent', label: 'Error Rate (%)', axisLabel: 'Error Rate (%)', tooltipLabel: 'Error rate', color: '#d99126' },
  { value: 'validCostUsd', label: 'Cost (USD)', axisLabel: 'Cost (USD)', tooltipLabel: 'Valid cost', color: '#2a9b78' },
  { value: 'p95LatencyMs', label: 'P95 Latency (ms)', axisLabel: 'P95 Latency (ms)', tooltipLabel: 'Mean available service P95', color: '#8b70d6' },
];

interface AnalyticsChartProps {
  records: UsageRecord[];
  loading: boolean;
  onClearFilters: () => void;
}

export function AnalyticsChart({ records, loading, onClearFilters }: AnalyticsChartProps) {
  const [metricKey, setMetricKey] = useState<MetricKey>('requests');
  const selectedMetric = metricOptions.find((option) => option.value === metricKey) ?? metricOptions[0];
  const data = aggregateDailyUsage(records);
  const hasMetricObservations = metricKey !== 'p95LatencyMs' || data.some((point) => point.p95LatencyMs !== null);

  return (
    <article className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.025)] sm:p-6">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Analytics</p>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">Daily service trend</h2>
          <p className="mt-1 text-xs text-slate-500">Choose a metric to explore the selected services and date range.</p>
        </div>
        <label className="flex w-full flex-col gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 sm:w-[230px]">
          Chart metric
          <span className="relative">
            <select
              aria-label="Chart metric"
              value={metricKey}
              onChange={(event) => setMetricKey(event.target.value as MetricKey)}
              className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-9 text-sm font-semibold normal-case tracking-normal text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
            >
              {metricOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
            <svg className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m7 10 5 5 5-5" /></svg>
          </span>
        </label>
      </div>

      <div className="mb-3 flex items-center gap-2 text-[11px] font-medium text-slate-500">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: selectedMetric.color }} />
        <span>{selectedMetric.label}</span>
        {metricKey === 'p95LatencyMs' && <span className="text-slate-400">· Mean of available service-level P95 observations; nulls omitted</span>}
      </div>

      {loading ? (
        <div className="flex h-[330px] items-center justify-center rounded-xl border border-slate-100 bg-slate-50/70" role="status" aria-label="Loading chart data">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400"><span className="h-2 w-2 animate-pulse rounded-full bg-indigo-500" />Loading daily values…</div>
        </div>
      ) : data.length === 0 || !hasMetricObservations ? (
        <div className="flex h-[330px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-5 text-center">
          <p className="text-sm font-semibold text-slate-700">{hasMetricObservations ? 'No daily values for this selection' : 'No non-null P95 latency observations'}</p>
          <p className="mt-1 text-xs text-slate-500">{hasMetricObservations ? 'Choose a wider date range or view all services.' : 'Null latency values are unavailable and are not shown as zero.'}</p>
          <button onClick={onClearFilters} className="mt-3 text-xs font-semibold text-indigo-700 hover:text-indigo-800">Reset filters</button>
        </div>
      ) : (
        <div className="h-[330px] w-full" role="img" aria-label={`${selectedMetric.label} by day`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 12, left: 12, bottom: 2 }}>
              <defs>
                <linearGradient id="metricTrendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={selectedMetric.color} stopOpacity={0.17} />
                  <stop offset="95%" stopColor={selectedMetric.color} stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#eef1f6" strokeDasharray="3 4" />
              <XAxis dataKey="date" tickFormatter={formatAxisDate} tickLine={false} axisLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} minTickGap={22} dy={10} />
              <YAxis
                width={80}
                tickFormatter={(value: number) => formatAxisTick(metricKey, value)}
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#94a3b8', fontSize: 10 }}
                domain={[0, 'auto']}
                label={{ value: selectedMetric.axisLabel, angle: -90, position: 'insideLeft', offset: 5, style: { fill: '#64748b', fontSize: 11, fontWeight: 500 } }}
              />
              <Tooltip
                formatter={(value) => [formatMetric(metricKey, value), selectedMetric.tooltipLabel]}
                labelFormatter={(label) => `Date: ${formatAxisDate(String(label))}`}
                contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', boxShadow: '0 8px 24px rgba(15,23,42,.08)', fontSize: 12 }}
                itemStyle={{ color: selectedMetric.color, fontWeight: 600 }}
              />
              <Area
                type="monotone"
                dataKey={metricKey}
                name={selectedMetric.tooltipLabel}
                stroke={selectedMetric.color}
                strokeWidth={2.5}
                fill="url(#metricTrendFill)"
                activeDot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                connectNulls={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="mt-2 flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-400">
        <span>{data.length} reporting days</span>
        <span>Exact duplicates excluded · valid cost omits negative values</span>
      </div>
    </article>
  );
}

function formatMetric(metric: MetricKey, value: unknown): string {
  const numeric = Number(value);
  if (metric === 'requests' || metric === 'errors') return formatNumber(numeric);
  if (metric === 'errorRatePercent') return `${numeric.toFixed(2)}%`;
  if (metric === 'validCostUsd') return formatCurrency(numeric);
  return `${numeric.toFixed(1)} ms`;
}

function formatAxisTick(metric: MetricKey, value: number): string {
  if (metric === 'requests' || metric === 'errors') return value >= 1000 ? `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k` : String(value);
  if (metric === 'errorRatePercent') return `${value.toFixed(1)}%`;
  if (metric === 'validCostUsd') return value >= 1000 ? `$${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k` : `$${value.toFixed(0)}`;
  return `${value.toFixed(0)} ms`;
}

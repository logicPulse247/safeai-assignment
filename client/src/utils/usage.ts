import type { DataQualityWarning, UsageRecord } from '../types/api';

export interface DailyUsage {
  date: string;
  requests: number;
  errors: number;
  errorRatePercent: number;
  validCostUsd: number;
  p95LatencyMs: number | null;
}

export interface ServiceUsage {
  service: string;
  region: string;
  requests: number;
  errors: number;
  errorRatePercent: number;
  validCostUsd: number;
}

export function deduplicateExactRecords(records: UsageRecord[]): UsageRecord[] {
  const seen = new Set<string>();
  return records.filter((record) => {
    const key = JSON.stringify([
      record.date,
      record.service,
      record.region,
      record.requests,
      record.errors,
      record.p95_ms,
      record.cost_usd,
    ]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function getServiceNames(records: UsageRecord[]): string[] {
  return [...new Set(records.map(({ service }) => service))].sort((a, b) => a.localeCompare(b));
}

export function aggregateDailyUsage(records: UsageRecord[]): DailyUsage[] {
  const totals = new Map<string, { requests: number; errors: number; validCostUsd: number; p95Total: number; p95Count: number }>();
  for (const record of deduplicateExactRecords(records)) {
    const current = totals.get(record.date) ?? { requests: 0, errors: 0, validCostUsd: 0, p95Total: 0, p95Count: 0 };
    current.requests += record.requests;
    current.errors += record.errors;
    if (record.cost_usd >= 0) current.validCostUsd += record.cost_usd;
    if (record.p95_ms !== null) {
      current.p95Total += record.p95_ms;
      current.p95Count += 1;
    }
    totals.set(record.date, current);
  }
  return [...totals].map(([date, { requests, errors, validCostUsd, p95Total, p95Count }]) => ({
    date,
    requests,
    errors,
    errorRatePercent: requests === 0 ? 0 : (errors / requests) * 100,
    validCostUsd: Number(validCostUsd.toFixed(2)),
    p95LatencyMs: p95Count === 0 ? null : p95Total / p95Count,
  })).sort((a, b) => a.date.localeCompare(b.date));
}

export function aggregateServiceUsage(records: UsageRecord[]): ServiceUsage[] {
  const totals = new Map<string, ServiceUsage>();
  for (const record of deduplicateExactRecords(records)) {
    const current = totals.get(record.service) ?? {
      service: record.service,
      region: record.region,
      requests: 0,
      errors: 0,
      errorRatePercent: 0,
      validCostUsd: 0,
    };
    current.requests += record.requests;
    current.errors += record.errors;
    if (record.cost_usd >= 0) current.validCostUsd += record.cost_usd;
    totals.set(record.service, current);
  }

  return [...totals.values()].map((service) => ({
    ...service,
    errorRatePercent: service.requests === 0 ? 0 : (service.errors / service.requests) * 100,
    validCostUsd: Number(service.validCostUsd.toFixed(2)),
  }));
}

export function warningTitle(code: DataQualityWarning['code']): string {
  switch (code) {
    case 'NEGATIVE_COST': return 'Negative cost excluded';
    case 'EXACT_DUPLICATE': return 'Exact duplicate record';
    case 'SERVICE_NAME_CASE_MISMATCH': return 'Service name inconsistency';
    case 'MISSING_SERVICE_RECORD': return 'Missing service record';
  }
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value);
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value);
}

export function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`;
}

export function formatAxisDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

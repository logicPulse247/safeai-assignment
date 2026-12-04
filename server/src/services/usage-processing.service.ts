import type { UsageMetrics, UsageQuery, UsageRecord } from '../types/usage.js';

function exactRecordKey(record: UsageRecord): string {
  return JSON.stringify([
    record.date,
    record.service,
    record.region,
    record.requests,
    record.errors,
    record.p95_ms,
    record.cost_usd,
  ]);
}

export function deduplicateExactRecords(records: UsageRecord[]): UsageRecord[] {
  const seen = new Set<string>();
  return records.filter((record) => {
    const key = exactRecordKey(record);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function filterUsageRecords(records: UsageRecord[], query: UsageQuery): UsageRecord[] {
  return records.filter((record) => {
    if (query.service !== undefined && record.service !== query.service) return false;
    if (query.startDate !== undefined && record.date < query.startDate) return false;
    if (query.endDate !== undefined && record.date > query.endDate) return false;
    return true;
  });
}

export function getValidLatencyObservations(records: UsageRecord[]): number[] {
  return deduplicateExactRecords(records)
    .flatMap(({ p95_ms }) => p95_ms === null ? [] : [p95_ms]);
}

export function calculateUsageMetrics(records: UsageRecord[]): UsageMetrics {
  const uniqueRecords = deduplicateExactRecords(records);
  const totalRequests = uniqueRecords.reduce((sum, record) => sum + record.requests, 0);
  const totalErrors = uniqueRecords.reduce((sum, record) => sum + record.errors, 0);
  const totalValidCostUsd = uniqueRecords.reduce(
    (sum, record) => sum + (record.cost_usd >= 0 ? record.cost_usd : 0),
    0,
  );

  return {
    totalRequests,
    weightedErrorRatePercent: totalRequests === 0 ? 0 : (totalErrors / totalRequests) * 100,
    totalValidCostUsd: Number(totalValidCostUsd.toFixed(2)),
  };
}

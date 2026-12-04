import { beforeAll, describe, expect, it } from 'vitest';
import { loadUsageData } from '../src/services/data-loader.service.js';
import {
  calculateUsageMetrics,
  deduplicateExactRecords,
  filterUsageRecords,
  getValidLatencyObservations,
} from '../src/services/usage-processing.service.js';
import type { UsageRecord } from '../src/types/usage.js';

let records: UsageRecord[];

beforeAll(async () => {
  records = await loadUsageData();
});

describe('usage data processing', () => {
  it('deduplicates only exact records for aggregation', () => {
    const paymentsOnOctober12 = records.filter(
      (record) => record.date === '2026-10-12' && record.service === 'payments-api',
    );

    expect(paymentsOnOctober12).toHaveLength(2);
    expect(deduplicateExactRecords(paymentsOnOctober12)).toHaveLength(1);
    expect(calculateUsageMetrics(paymentsOnOctober12).totalRequests).toBe(92895);
  });

  it('excludes negative cost only from spend, retaining requests and errors', () => {
    const negativeCostRecord = records.filter(
      (record) => record.date === '2026-10-09' && record.service === 'search',
    );
    const metrics = calculateUsageMetrics(negativeCostRecord);

    expect(metrics.totalRequests).toBe(273809);
    expect(metrics.weightedErrorRatePercent).toBeCloseTo((1695 / 273809) * 100);
    expect(metrics.totalValidCostUsd).toBe(0);
  });

  it('preserves null latency values and excludes them from latency observations', () => {
    expect(records.filter((record) => record.p95_ms === null)).toHaveLength(2);
    const uniqueRecords = deduplicateExactRecords(records);
    expect(getValidLatencyObservations(records)).toHaveLength(
      uniqueRecords.filter((record) => record.p95_ms !== null).length,
    );
    expect(getValidLatencyObservations(records)).not.toContain(null);
  });

  it('calculates weighted error rate from total errors over total requests', () => {
    const selected = records.filter(
      (record) => record.service === 'payments-api' && ['2026-10-01', '2026-10-02'].includes(record.date),
    );
    const metrics = calculateUsageMetrics(selected);

    expect(metrics.weightedErrorRatePercent).toBeCloseTo(((434 + 393) / (96720 + 91644)) * 100);
  });

  it('filters services by exact name and preserves the capitalization anomaly', () => {
    const uppercaseService = filterUsageRecords(records, { service: 'Payments-API' });
    const lowercaseService = filterUsageRecords(records, { service: 'payments-api' });

    expect(uppercaseService).toHaveLength(1);
    expect(uppercaseService[0].date).toBe('2026-10-19');
    expect(lowercaseService).toHaveLength(31);
    expect(uppercaseService[0].requests).toBe(588035);
  });
});

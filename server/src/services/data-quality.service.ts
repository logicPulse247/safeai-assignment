import type { DataQualityWarning, UsageRecord } from '../types/usage.js';

const EXPECTED_SERVICES = [
  'auth-api',
  'payments-api',
  'search',
  'notifications',
  'reports',
  'media-resize',
  'web-gateway',
  'ledger',
];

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

export function findDataQualityWarnings(records: UsageRecord[]): DataQualityWarning[] {
  const warnings: DataQualityWarning[] = [];
  const seen = new Map<string, number[]>();

  records.forEach((record, index) => {
    if (record.cost_usd < 0) {
      warnings.push({
        code: 'NEGATIVE_COST',
        message: `Negative cost ${record.cost_usd} USD is excluded from valid spend totals.`,
        date: record.date,
        service: record.service,
        recordIndexes: [index + 1],
      });
    }

    const key = exactRecordKey(record);
    const indexes = seen.get(key) ?? [];
    indexes.push(index + 1);
    seen.set(key, indexes);
  });

  for (const indexes of seen.values()) {
    if (indexes.length > 1) {
      const record = records[indexes[0] - 1];
      warnings.push({
        code: 'EXACT_DUPLICATE',
        message: `An exact duplicate record appears at source records ${indexes.join(', ')}.`,
        date: record.date,
        service: record.service,
        recordIndexes: indexes,
      });
    }
  }

  const byDate = new Map<string, UsageRecord[]>();
  for (const record of records) {
    const day = byDate.get(record.date) ?? [];
    day.push(record);
    byDate.set(record.date, day);
  }

  for (const [date, dayRecords] of byDate) {
    const expectedByLowercase = new Map(EXPECTED_SERVICES.map((service) => [service.toLowerCase(), service]));
    const seenByLowercase = new Map<string, UsageRecord[]>();
    for (const record of dayRecords) {
      const lowerName = record.service.toLowerCase();
      const matches = seenByLowercase.get(lowerName) ?? [];
      matches.push(record);
      seenByLowercase.set(lowerName, matches);
    }

    for (const [lowerName, matches] of seenByLowercase) {
      const expectedName = expectedByLowercase.get(lowerName);
      if (expectedName && matches.some((record) => record.service !== expectedName)) {
        warnings.push({
          code: 'SERVICE_NAME_CASE_MISMATCH',
          message: `Service name capitalization differs from the observed label ${expectedName}; no records were renamed.`,
          date,
          service: matches.find((record) => record.service !== expectedName)?.service,
          recordIndexes: matches.map((record) => records.indexOf(record) + 1),
        });
      }
    }

    const presentLowercase = new Set(dayRecords.map((record) => record.service.toLowerCase()));
    const missing = EXPECTED_SERVICES.filter((service) => !presentLowercase.has(service.toLowerCase()));
    if (missing.length > 0) {
      warnings.push({
        code: 'MISSING_SERVICE_RECORD',
        message: `No record was provided for ${missing.join(', ')} on ${date}; no record was created.`,
        date,
      });
    }
  }

  return warnings;
}

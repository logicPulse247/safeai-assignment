import type { UsageQuery, UsageRecord } from '../types/usage.js';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isCalendarDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

export function validateUsageData(input: unknown): UsageRecord[] {
  if (!Array.isArray(input)) {
    throw new Error('Usage dataset must be a JSON array.');
  }

  return input.map((value, index) => {
    const rowNumber = index + 1;
    if (!isObject(value)) {
      throw new Error(`Usage record ${rowNumber} must be an object.`);
    }

    const requiredFields = ['date', 'service', 'region', 'requests', 'errors', 'p95_ms', 'cost_usd'];
    if (Object.keys(value).length !== requiredFields.length || requiredFields.some((field) => !(field in value))) {
      throw new Error(`Usage record ${rowNumber} must contain exactly the seven dataset fields.`);
    }

    const { date, service, region, requests, errors, p95_ms, cost_usd } = value;
    if (typeof date !== 'string' || !isCalendarDate(date)) {
      throw new Error(`Usage record ${rowNumber} has an invalid date.`);
    }
    if (typeof service !== 'string' || service.trim() === '') {
      throw new Error(`Usage record ${rowNumber} has an invalid service.`);
    }
    if (typeof region !== 'string' || region.trim() === '') {
      throw new Error(`Usage record ${rowNumber} has an invalid region.`);
    }
    if (!isNonNegativeInteger(requests)) {
      throw new Error(`Usage record ${rowNumber} has invalid requests.`);
    }
    if (!isNonNegativeInteger(errors)) {
      throw new Error(`Usage record ${rowNumber} has invalid errors.`);
    }
    if (p95_ms !== null && (typeof p95_ms !== 'number' || !Number.isFinite(p95_ms) || p95_ms < 0)) {
      throw new Error(`Usage record ${rowNumber} has invalid p95_ms.`);
    }
    if (typeof cost_usd !== 'number' || !Number.isFinite(cost_usd)) {
      throw new Error(`Usage record ${rowNumber} has invalid cost_usd.`);
    }

    return value as unknown as UsageRecord;
  });
}

export function validateUsageQuery(query: Record<string, unknown>): UsageQuery {
  const allowed = new Set(['service', 'startDate', 'endDate']);
  for (const key of Object.keys(query)) {
    if (!allowed.has(key)) throw new Error(`Unsupported query parameter: ${key}`);
  }

  const readString = (key: keyof UsageQuery): string | undefined => {
    const value = query[key];
    if (value === undefined) return undefined;
    if (typeof value !== 'string' || value.trim() === '') {
      throw new Error(`${key} must be a non-empty string.`);
    }
    return value.trim();
  };

  const service = readString('service');
  const startDate = readString('startDate');
  const endDate = readString('endDate');

  if (startDate !== undefined && !isCalendarDate(startDate)) {
    throw new Error('startDate must be a valid date in YYYY-MM-DD format.');
  }
  if (endDate !== undefined && !isCalendarDate(endDate)) {
    throw new Error('endDate must be a valid date in YYYY-MM-DD format.');
  }
  if (startDate !== undefined && endDate !== undefined && startDate > endDate) {
    throw new Error('startDate must be on or before endDate.');
  }

  return { service, startDate, endDate };
}

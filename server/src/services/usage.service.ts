import { findDataQualityWarnings } from './data-quality.service.js';
import { loadUsageData } from './data-loader.service.js';
import {
  calculateUsageMetrics,
  filterUsageRecords,
} from './usage-processing.service.js';
import type { DataQualityWarning, UsageQuery } from '../types/usage.js';

function filterWarnings(warnings: DataQualityWarning[], query: UsageQuery): DataQualityWarning[] {
  return warnings.filter((warning) => {
    if (query.startDate !== undefined && warning.date !== undefined && warning.date < query.startDate) return false;
    if (query.endDate !== undefined && warning.date !== undefined && warning.date > query.endDate) return false;
    if (query.service === undefined) return true;

    if (warning.service !== undefined) {
      const exactService = warning.service === query.service;
      const casingAnomaly = warning.code === 'SERVICE_NAME_CASE_MISMATCH'
        && warning.service.toLowerCase() === query.service.toLowerCase();
      if (!exactService && !casingAnomaly) return false;
    } else if (warning.code === 'MISSING_SERVICE_RECORD' && !warning.message.includes(query.service)) {
      return false;
    }
    return true;
  });
}

export async function getUsage(query: UsageQuery) {
  const records = await loadUsageData();
  const warnings = filterWarnings(findDataQualityWarnings(records), query);
  return {
    data: filterUsageRecords(records, query),
    dataQualityWarnings: warnings,
  };
}

export async function getUsageMetrics(query: UsageQuery) {
  const records = await loadUsageData();
  const warnings = filterWarnings(findDataQualityWarnings(records), query);
  return {
    metrics: calculateUsageMetrics(filterUsageRecords(records, query)),
    dataQualityWarnings: warnings,
  };
}

export async function getUsageInsights(query: UsageQuery) {
  const records = await loadUsageData();
  const warnings = filterWarnings(findDataQualityWarnings(records), query);
  return {
    insights: warnings,
  };
}

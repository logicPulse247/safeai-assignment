export interface UsageRecord {
  date: string;
  service: string;
  region: string;
  requests: number;
  errors: number;
  p95_ms: number | null;
  cost_usd: number;
}

export type DataQualityWarningCode =
  | 'EXACT_DUPLICATE'
  | 'NEGATIVE_COST'
  | 'MISSING_SERVICE_RECORD'
  | 'SERVICE_NAME_CASE_MISMATCH';

export interface DataQualityWarning {
  code: DataQualityWarningCode;
  message: string;
  date?: string;
  service?: string;
  recordIndexes?: number[];
}

export interface UsageMetrics {
  totalRequests: number;
  weightedErrorRatePercent: number;
  totalValidCostUsd: number;
}

export interface UsageQuery {
  service?: string;
  startDate?: string;
  endDate?: string;
}

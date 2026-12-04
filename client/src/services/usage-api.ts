import type { InsightsResponse, MetricsResponse, UsageQuery, UsageResponse } from '../types/api';

function queryString(query: UsageQuery): string {
  const parameters = new URLSearchParams();
  if (query.service) parameters.set('service', query.service);
  if (query.startDate) parameters.set('startDate', query.startDate);
  if (query.endDate) parameters.set('endDate', query.endDate);
  const value = parameters.toString();
  return value ? `?${value}` : '';
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    try {
      const body = await response.json() as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // Keep the HTTP status message when the response is not JSON.
    }
    throw new Error(message);
  }
  return response.json() as Promise<T>;
}

export function fetchUsage(query: UsageQuery = {}): Promise<UsageResponse> {
  return getJson<UsageResponse>(`/api/usage${queryString(query)}`);
}

export function fetchMetrics(query: UsageQuery = {}): Promise<MetricsResponse> {
  return getJson<MetricsResponse>(`/api/usage/metrics${queryString(query)}`);
}

export function fetchInsights(query: UsageQuery = {}): Promise<InsightsResponse> {
  return getJson<InsightsResponse>(`/api/usage/insights${queryString(query)}`);
}

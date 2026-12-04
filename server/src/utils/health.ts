import type { HealthStatus } from '../types/health.js';

export function createHealthStatus(): HealthStatus {
  return { status: 'ok' };
}

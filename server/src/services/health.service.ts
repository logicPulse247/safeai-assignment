import type { HealthStatus } from '../types/health.js';
import { createHealthStatus } from '../utils/health.js';

export function getHealthStatus(): HealthStatus {
  return createHealthStatus();
}

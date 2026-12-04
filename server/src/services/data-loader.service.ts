import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import type { UsageRecord } from '../types/usage.js';
import { validateUsageData } from '../utils/validation.js';

const datasetPath = fileURLToPath(new URL('../../../service-usage.json', import.meta.url));
let loadedRecords: Promise<UsageRecord[]> | undefined;

export function loadUsageData(): Promise<UsageRecord[]> {
  loadedRecords ??= readFile(datasetPath, 'utf8')
    .then((contents) => validateUsageData(JSON.parse(contents) as unknown))
    .catch((error: unknown) => {
      loadedRecords = undefined;
      throw error;
    });
  return loadedRecords;
}

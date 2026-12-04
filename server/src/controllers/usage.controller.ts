import type { RequestHandler } from 'express';
import { getUsage, getUsageInsights, getUsageMetrics } from '../services/usage.service.js';
import { HttpError } from '../utils/http-error.js';
import { validateUsageQuery } from '../utils/validation.js';

function getQuery(query: Record<string, unknown>) {
  try {
    return validateUsageQuery(query);
  } catch (error) {
    throw new HttpError(400, error instanceof Error ? error.message : 'Invalid query parameters.');
  }
}

export const listUsage: RequestHandler = async (request, response, next) => {
  try {
    response.json(await getUsage(getQuery(request.query)));
  } catch (error) {
    next(error);
  }
};

export const readUsageMetrics: RequestHandler = async (request, response, next) => {
  try {
    response.json(await getUsageMetrics(getQuery(request.query)));
  } catch (error) {
    next(error);
  }
};

export const readUsageInsights: RequestHandler = async (request, response, next) => {
  try {
    response.json(await getUsageInsights(getQuery(request.query)));
  } catch (error) {
    next(error);
  }
};

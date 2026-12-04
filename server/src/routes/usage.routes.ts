import { Router } from 'express';
import { listUsage, readUsageInsights, readUsageMetrics } from '../controllers/usage.controller.js';

export const usageRouter = Router();

usageRouter.get('/', listUsage);
usageRouter.get('/metrics', readUsageMetrics);
usageRouter.get('/insights', readUsageInsights);

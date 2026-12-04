import express from 'express';
import { healthRouter } from './routes/health.routes.js';
import { usageRouter } from './routes/usage.routes.js';
import { errorHandler } from './utils/error-handler.js';

export const app = express();

app.use(express.json());
app.use('/api/health', healthRouter);
app.use('/api/usage', usageRouter);
app.use(errorHandler);

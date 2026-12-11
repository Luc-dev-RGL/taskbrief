import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createApiRouter } from './routes/index.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp({ pool, config, logger = console }) {
  if (!pool) {
    throw new Error('Un pool PostgreSQL est requis pour créer l’application.');
  }

  if (!config) {
    throw new Error('La configuration est requise pour créer l’application.');
  }

  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: config.corsOrigins }));
  app.use(express.json({ limit: '16kb' }));

  app.use('/api', createApiRouter({ pool, logger }));

  app.use(notFound);
  app.use(errorHandler({ nodeEnv: config.nodeEnv, logger }));

  return app;
}

import { Router } from 'express';
import { createHealthRouter } from './health.routes.js';

export function createApiRouter({ pool, logger }) {
  const router = Router();

  router.use(createHealthRouter({ pool, logger }));

  return router;
}

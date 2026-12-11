import { Router } from 'express';
import { createHealthController } from '../controllers/health.controller.js';

export function createHealthRouter({ pool, logger }) {
  const router = Router();
  const healthController = createHealthController({ pool, logger });

  router.get('/health', healthController);

  return router;
}

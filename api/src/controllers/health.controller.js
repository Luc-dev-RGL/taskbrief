export function createHealthController({ pool, logger = console }) {
  return async function healthCheck(req, res) {
    try {
      await pool.query('SELECT 1');
      res.status(200).json({ status: 'ok', database: 'connected' });
    } catch (error) {
      logger.error(`[api] Healthcheck PostgreSQL indisponible : ${error.message}`);
      res.status(503).json({ status: 'error', database: 'disconnected' });
    }
  };
}

import pg from 'pg';

const { Pool } = pg;

export function createPool(config, logger = console) {
  const pool = new Pool({
    connectionString: config.databaseUrl,
    ssl: config.databaseSsl ? { rejectUnauthorized: true } : false,
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    application_name: 'taskbrief-api',
  });

  pool.on('error', (error) => {
    logger.error(`[api] Erreur inattendue du pool PostgreSQL : ${error.message}`);
  });

  return pool;
}

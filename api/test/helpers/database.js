import { runMigrations } from '../../src/db/migrator.js';
import { runSeed } from '../../src/db/seeder.js';

const silentLogger = {
  log: () => {},
  error: () => {},
};

const postgresProtocols = new Set(['postgres:', 'postgresql:']);

const invalidUrlMessage =
  'TEST_DATABASE_URL doit être une URL PostgreSQL valide.';
const neonMessage =
  'TEST_DATABASE_URL ne doit jamais cibler une base Neon de production.';
const testDatabaseMessage =
  'TEST_DATABASE_URL doit cibler une base de test dédiée terminée par _test.';

function getDatabaseName(url) {
  let parsedUrl;

  try {
    parsedUrl = new URL(url);
  } catch {
    throw new Error(invalidUrlMessage);
  }

  if (!postgresProtocols.has(parsedUrl.protocol)) {
    throw new Error(invalidUrlMessage);
  }

  if (/neon\.tech/i.test(url)) {
    throw new Error(neonMessage);
  }

  let databaseName;

  try {
    databaseName = decodeURIComponent(parsedUrl.pathname);
  } catch {
    throw new Error(invalidUrlMessage);
  }

  databaseName = databaseName.replace(/^\//, '');

  if (
    !databaseName ||
    databaseName.includes('/') ||
    !databaseName.endsWith('_test')
  ) {
    throw new Error(testDatabaseMessage);
  }

  return databaseName;
}

export function getTestDatabaseUrl() {
  const url = process.env.TEST_DATABASE_URL;

  if (!url) return null;

  getDatabaseName(url);

  return url;
}

export async function resetTestDatabase(pool) {
  await pool.query('DROP SCHEMA IF EXISTS public CASCADE');
  await pool.query('CREATE SCHEMA public');
  await runMigrations({ pool, logger: silentLogger });
  await runSeed({ pool, logger: silentLogger });
}

export { silentLogger };

import { runMigrations } from '../../src/db/migrator.js';
import { runSeed } from '../../src/db/seeder.js';

const silentLogger = {
  log: () => {},
  error: () => {},
};

export function getTestDatabaseUrl() {
  const url = process.env.TEST_DATABASE_URL;

  if (!url) return null;

  if (/neon\.tech/i.test(url)) {
    throw new Error(
      'TEST_DATABASE_URL ne doit jamais cibler une base Neon de production.',
    );
  }

  if (!/_test(?:\?|$)/i.test(url)) {
    throw new Error(
      'TEST_DATABASE_URL doit cibler une base de test dédiée terminée par _test.',
    );
  }

  return url;
}

export async function resetTestDatabase(pool) {
  await pool.query('DROP SCHEMA IF EXISTS public CASCADE');
  await pool.query('CREATE SCHEMA public');
  await runMigrations({ pool, logger: silentLogger });
  await runSeed({ pool, logger: silentLogger });
}

export { silentLogger };

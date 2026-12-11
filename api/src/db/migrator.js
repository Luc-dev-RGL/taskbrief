import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const defaultMigrationsDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  'migrations',
);

export async function runMigrations({
  pool,
  migrationsDir = defaultMigrationsDir,
  logger = console,
} = {}) {
  if (!pool) {
    throw new Error('Un pool PostgreSQL est requis pour exécuter les migrations.');
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version    TEXT PRIMARY KEY,
      name       TEXT NOT NULL,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);

  const files = (await readdir(migrationsDir))
    .filter((file) => file.endsWith('.sql'))
    .sort();

  const appliedRows = await pool.query('SELECT version FROM schema_migrations');
  const appliedVersions = new Set(appliedRows.rows.map((row) => row.version));

  let appliedCount = 0;

  for (const file of files) {
    const version = file.split('_')[0];
    if (!/^\d+$/.test(version)) {
      throw new Error(`Nom de migration invalide : ${file}`);
    }

    if (appliedVersions.has(version)) {
      continue;
    }

    const sql = await readFile(path.join(migrationsDir, file), 'utf8');
    const client = await pool.connect();

    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query(
        'INSERT INTO schema_migrations (version, name) VALUES ($1, $2)',
        [version, file],
      );
      await client.query('COMMIT');
      appliedCount += 1;
      logger.log(`[api] Migration appliquée : ${file}`);
    } catch (error) {
      await client.query('ROLLBACK').catch(() => {});
      throw new Error(`Échec de la migration ${file} : ${error.message}`, {
        cause: error,
      });
    } finally {
      client.release();
    }
  }

  if (appliedCount === 0) {
    logger.log('[api] Aucune nouvelle migration.');
  }

  return { appliedCount };
}

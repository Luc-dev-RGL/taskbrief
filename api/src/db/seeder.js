import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const defaultSeedFile = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  'seed.sql',
);

export async function runSeed({
  pool,
  seedFile = defaultSeedFile,
  logger = console,
} = {}) {
  if (!pool) {
    throw new Error('Un pool PostgreSQL est requis pour exécuter le seed.');
  }

  const sql = await readFile(seedFile, 'utf8');
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('COMMIT');
    logger.log('[api] Seed appliqué.');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw new Error(`Échec du seed : ${error.message}`, { cause: error });
  } finally {
    client.release();
  }
}

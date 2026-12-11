import { loadConfig } from '../src/config/env.js';
import { createPool } from '../src/db/pool.js';
import { runMigrations } from '../src/db/migrator.js';

let pool;

try {
  const config = loadConfig();
  pool = createPool(config);
  const result = await runMigrations({ pool });
  console.log(`[api] Migrations terminées (${result.appliedCount} appliquée(s)).`);
} catch (error) {
  console.error(`[api] Migration impossible : ${error.message}`);
  process.exitCode = 1;
} finally {
  if (pool) {
    await pool.end().catch((error) => {
      console.error(`[api] Fermeture du pool impossible : ${error.message}`);
      process.exitCode = 1;
    });
  }
}

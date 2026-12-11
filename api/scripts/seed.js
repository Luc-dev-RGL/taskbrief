import { loadConfig } from '../src/config/env.js';
import { createPool } from '../src/db/pool.js';
import { runSeed } from '../src/db/seeder.js';

let pool;

try {
  const config = loadConfig();
  pool = createPool(config);
  await runSeed({ pool });
} catch (error) {
  console.error(`[api] Seed impossible : ${error.message}`);
  process.exitCode = 1;
} finally {
  if (pool) {
    await pool.end().catch((error) => {
      console.error(`[api] Fermeture du pool impossible : ${error.message}`);
      process.exitCode = 1;
    });
  }
}

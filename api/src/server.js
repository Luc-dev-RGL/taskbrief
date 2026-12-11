import { loadConfig } from './config/env.js';
import { createPool } from './db/pool.js';
import { createApp } from './app.js';

let config;
try {
  config = loadConfig();
} catch (error) {
  console.error(`[api] Configuration invalide : ${error.message}`);
  process.exit(1);
}

const pool = createPool(config);
const app = createApp({ pool, config });

const server = app.listen(config.port, () => {
  console.log(`[api] TaskBrief API démarrée sur http://localhost:${config.port}`);
});

server.on('error', async (error) => {
  console.error(`[api] Impossible de démarrer le serveur : ${error.message}`);
  await pool.end().catch(() => {});
  process.exit(1);
});

let shuttingDown = false;

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;

  console.log(`[api] Arrêt demandé (${signal}).`);

  const forceExitTimer = setTimeout(() => {
    console.error('[api] Arrêt forcé après expiration du délai.');
    process.exit(1);
  }, 10_000);
  forceExitTimer.unref();

  server.close(async (error) => {
    clearTimeout(forceExitTimer);

    if (error) {
      console.error(`[api] Erreur lors de la fermeture du serveur : ${error.message}`);
      process.exitCode = 1;
    }

    try {
      await pool.end();
    } catch (poolError) {
      console.error(`[api] Erreur lors de la fermeture du pool : ${poolError.message}`);
      process.exitCode = 1;
    }

    process.exit(process.exitCode ?? 0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

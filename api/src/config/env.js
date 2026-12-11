import 'dotenv/config';

const VALID_ENVIRONMENTS = new Set(['development', 'test', 'production']);

export class ConfigurationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConfigurationError';
  }
}

function readPort(value) {
  if (value === undefined || value === '') return 3000;

  const raw = String(value).trim();
  if (!/^\d+$/.test(raw)) {
    throw new ConfigurationError('PORT doit être un entier positif.');
  }

  const port = Number(raw);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) {
    throw new ConfigurationError('PORT doit être compris entre 1 et 65535.');
  }

  return port;
}

function readDatabaseUrl(value) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new ConfigurationError('DATABASE_URL est obligatoire.');
  }

  const databaseUrl = value.trim();

  try {
    const parsed = new URL(databaseUrl);
    if (parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:') {
      throw new Error('protocole invalide');
    }
  } catch {
    throw new ConfigurationError('DATABASE_URL doit être une URL PostgreSQL valide.');
  }

  return databaseUrl;
}

function readCorsOrigins(value) {
  const raw = typeof value === 'string' && value.trim()
    ? value
    : 'http://localhost:5173';
  const origins = raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (origins.length === 0) {
    throw new ConfigurationError('CORS_ORIGIN doit contenir au moins une origine.');
  }

  for (const origin of origins) {
    try {
      const parsed = new URL(origin);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new Error('protocole invalide');
      }
    } catch {
      throw new ConfigurationError(`CORS_ORIGIN contient une origine invalide : ${origin}`);
    }
  }

  return origins;
}

export function loadConfig(env = process.env) {
  const nodeEnv = String(env.NODE_ENV || 'development').trim();
  if (!VALID_ENVIRONMENTS.has(nodeEnv)) {
    throw new ConfigurationError(
      'NODE_ENV doit valoir development, test ou production.',
    );
  }

  const corsOrigins = readCorsOrigins(env.CORS_ORIGIN);
  if (nodeEnv === 'production' && corsOrigins.includes('*')) {
    throw new ConfigurationError("CORS_ORIGIN ne peut pas contenir '*' en production.");
  }

  return Object.freeze({
    nodeEnv,
    port: readPort(env.PORT),
    databaseUrl: readDatabaseUrl(env.DATABASE_URL),
    corsOrigins,
    databaseSsl: nodeEnv === 'production' || String(env.DATABASE_SSL).toLowerCase() === 'true',
  });
}

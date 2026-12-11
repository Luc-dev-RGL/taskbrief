import { describe, expect, it } from 'vitest';
import { ConfigurationError, loadConfig } from '../../src/config/env.js';

const validEnv = {
  NODE_ENV: 'development',
  PORT: '3000',
  DATABASE_URL: 'postgresql://taskbrief:secret@localhost:5432/taskbrief',
  CORS_ORIGIN: 'http://localhost:5173',
};

describe('loadConfig', () => {
  it('charge une configuration valide', () => {
    const config = loadConfig(validEnv);

    expect(config).toMatchObject({
      nodeEnv: 'development',
      port: 3000,
      databaseUrl: validEnv.DATABASE_URL,
      corsOrigins: ['http://localhost:5173'],
      databaseSsl: false,
    });
  });

  it('applique les valeurs par défaut documentées', () => {
    const config = loadConfig({
      DATABASE_URL: validEnv.DATABASE_URL,
    });

    expect(config.nodeEnv).toBe('development');
    expect(config.port).toBe(3000);
    expect(config.corsOrigins).toEqual(['http://localhost:5173']);
  });

  it('refuse une DATABASE_URL absente', () => {
    expect(() => loadConfig({ ...validEnv, DATABASE_URL: '' })).toThrow(
      ConfigurationError,
    );
    expect(() => loadConfig({ ...validEnv, DATABASE_URL: undefined })).toThrow(
      'DATABASE_URL est obligatoire.',
    );
  });

  it('refuse une DATABASE_URL qui n’est pas PostgreSQL', () => {
    expect(() =>
      loadConfig({ ...validEnv, DATABASE_URL: 'mysql://localhost/taskbrief' }),
    ).toThrow('DATABASE_URL doit être une URL PostgreSQL valide.');
  });

  it('refuse un port invalide', () => {
    expect(() => loadConfig({ ...validEnv, PORT: 'abc' })).toThrow(
      'PORT doit être un entier positif.',
    );
    expect(() => loadConfig({ ...validEnv, PORT: '70000' })).toThrow(
      'PORT doit être compris entre 1 et 65535.',
    );
  });

  it('refuse un environnement inconnu', () => {
    expect(() => loadConfig({ ...validEnv, NODE_ENV: 'staging' })).toThrow(
      'NODE_ENV doit valoir development, test ou production.',
    );
  });

  it('active SSL en production et avec DATABASE_SSL=true', () => {
    expect(loadConfig({ ...validEnv, NODE_ENV: 'production' }).databaseSsl).toBe(
      true,
    );
    expect(
      loadConfig({ ...validEnv, NODE_ENV: 'test', DATABASE_SSL: 'true' })
        .databaseSsl,
    ).toBe(true);
  });

  it('accepte plusieurs origines CORS', () => {
    const config = loadConfig({
      ...validEnv,
      CORS_ORIGIN: 'http://localhost:5173, https://taskbrief.example',
    });

    expect(config.corsOrigins).toEqual([
      'http://localhost:5173',
      'https://taskbrief.example',
    ]);
  });

  it('refuse une origine CORS invalide', () => {
    expect(() =>
      loadConfig({ ...validEnv, CORS_ORIGIN: 'pas-une-url' }),
    ).toThrow('CORS_ORIGIN contient une origine invalide');
  });
});

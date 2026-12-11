import { afterEach, describe, expect, it, vi } from 'vitest';
import { getTestDatabaseUrl, resetTestDatabase } from '../helpers/database.js';

const originalTestDatabaseUrl = process.env.TEST_DATABASE_URL;

const testSuffixMessage =
  'TEST_DATABASE_URL doit cibler une base de test dédiée terminée par _test.';
const invalidUrlMessage =
  'TEST_DATABASE_URL doit être une URL PostgreSQL valide.';
const neonMessage =
  'TEST_DATABASE_URL ne doit jamais cibler une base Neon de production.';

function readUrlFor(rawUrl) {
  process.env.TEST_DATABASE_URL = rawUrl;
  return getTestDatabaseUrl();
}

afterEach(() => {
  if (originalTestDatabaseUrl === undefined) {
    delete process.env.TEST_DATABASE_URL;
  } else {
    process.env.TEST_DATABASE_URL = originalTestDatabaseUrl;
  }
});

describe('getTestDatabaseUrl', () => {
  it('accepte une base dédiée terminée par _test', () => {
    const url =
      'postgresql://taskbrief:secret@localhost:5432/taskbrief_test';

    expect(readUrlFor(url)).toBe(url);
  });

  it('refuse une base de production', () => {
    expect(() =>
      readUrlFor('postgresql://taskbrief:secret@localhost:5432/production'),
    ).toThrow(testSuffixMessage);
  });

  it('refuse une base de production dont un paramètre contient _test', () => {
    const url =
      'postgresql://taskbrief:secret@localhost:5432/production?application_name=taskbrief_test';

    expect(() => readUrlFor(url)).toThrow(testSuffixMessage);
  });

  it('refuse une URL Neon', () => {
    const url =
      'postgresql://taskbrief:secret@ep-taskbrief.neon.tech/taskbrief_test?sslmode=require';

    expect(() => readUrlFor(url)).toThrow(neonMessage);
  });

  it('refuse une URL mal formée', () => {
    expect(() => readUrlFor('pas-une-url')).toThrow(invalidUrlMessage);
  });

  it('refuse un schéma qui n’est pas PostgreSQL', () => {
    expect(() => readUrlFor('https://localhost/taskbrief_test')).toThrow(
      invalidUrlMessage,
    );
  });

  it('gère une variable TEST_DATABASE_URL absente', () => {
    delete process.env.TEST_DATABASE_URL;

    expect(getTestDatabaseUrl()).toBeNull();
  });

  it('ne divulgue pas les identifiants dans le message d’erreur', () => {
    const url =
      'postgresql://taskbrief:super-secret@localhost:5432/production';
    let error;

    try {
      readUrlFor(url);
    } catch (caught) {
      error = caught;
    }

    expect(error).toBeInstanceOf(Error);
    expect(error.message).not.toContain('taskbrief');
    expect(error.message).not.toContain('super-secret');
  });

  it('bloque une URL non conforme avant resetTestDatabase', async () => {
    process.env.TEST_DATABASE_URL =
      'postgresql://taskbrief:secret@localhost:5432/production?application_name=taskbrief_test';
    const pool = { query: vi.fn() };

    const attemptReset = async () => {
      getTestDatabaseUrl();
      await resetTestDatabase(pool);
    };

    await expect(attemptReset()).rejects.toThrow(testSuffixMessage);
    expect(pool.query).not.toHaveBeenCalled();
  });
});

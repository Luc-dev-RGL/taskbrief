import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../../src/app.js';

const config = {
  nodeEnv: 'test',
  corsOrigins: ['http://localhost:5173'],
};

const logger = {
  error: vi.fn(),
  log: vi.fn(),
};

function createTestApp(query) {
  return createApp({
    pool: { query },
    config,
    logger,
  });
}

describe('GET /api/health', () => {
  it('retourne 200 et confirme la connexion PostgreSQL', async () => {
    const query = vi.fn().mockResolvedValue({ rows: [{ '?column?': 1 }] });
    const app = createTestApp(query);

    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: 'ok',
      database: 'connected',
    });
    expect(query).toHaveBeenCalledWith('SELECT 1');
  });

  it('retourne 503 lorsque PostgreSQL est indisponible', async () => {
    const query = vi.fn().mockRejectedValue(new Error('connexion refusée'));
    const app = createTestApp(query);

    const response = await request(app).get('/api/health');

    expect(response.status).toBe(503);
    expect(response.body).toEqual({
      status: 'error',
      database: 'disconnected',
    });
    expect(logger.error).toHaveBeenCalledTimes(1);
  });
});

describe('gestion HTTP', () => {
  it('retourne une réponse JSON 404 pour une route inconnue', async () => {
    const app = createTestApp(vi.fn().mockResolvedValue({ rows: [] }));

    const response = await request(app).get('/api/inconnue');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'Route introuvable.',
      },
    });
  });

  it('retourne une réponse JSON 400 pour un corps JSON invalide', async () => {
    const app = createTestApp(vi.fn().mockResolvedValue({ rows: [] }));

    const response = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: 'INVALID_JSON',
        message: 'Le corps de la requête doit être un JSON valide.',
      },
    });
  });
});

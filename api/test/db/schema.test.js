import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { runMigrations } from '../../src/db/migrator.js';
import { runSeed } from '../../src/db/seeder.js';
import {
  getTestDatabaseUrl,
  resetTestDatabase,
  silentLogger,
} from '../helpers/database.js';

const { Pool } = pg;
const testDatabaseUrl = getTestDatabaseUrl();
const describeDatabase = testDatabaseUrl ? describe : describe.skip;

describeDatabase('socle PostgreSQL', () => {
  let pool;

  beforeAll(async () => {
    pool = new Pool({ connectionString: testDatabaseUrl });
    await resetTestDatabase(pool);
  });

  afterAll(async () => {
    await pool.end();
  });

  it('applique la migration initiale et ne la rejoue pas', async () => {
    const migrations = await pool.query('SELECT version, name FROM schema_migrations');
    expect(migrations.rows).toEqual([
      { version: '001', name: '001_init.sql' },
    ]);

    const secondRun = await runMigrations({ pool, logger: silentLogger });
    expect(secondRun.appliedCount).toBe(0);

    const afterSecondRun = await pool.query('SELECT COUNT(*)::int AS count FROM schema_migrations');
    expect(afterSecondRun.rows[0].count).toBe(1);
  });

  it('initialise les 5 membres, 3 projets et 12 tâches', async () => {
    const counts = await pool.query(`
      SELECT
        (SELECT COUNT(*)::int FROM members) AS members,
        (SELECT COUNT(*)::int FROM projects) AS projects,
        (SELECT COUNT(*)::int FROM tasks) AS tasks
    `);

    expect(counts.rows[0]).toEqual({
      members: 5,
      projects: 3,
      tasks: 12,
    });
  });

  it('est reproductible sans créer de doublons', async () => {
    await runSeed({ pool, logger: silentLogger });

    const counts = await pool.query(`
      SELECT
        (SELECT COUNT(*)::int FROM members) AS members,
        (SELECT COUNT(*)::int FROM projects) AS projects,
        (SELECT COUNT(*)::int FROM tasks) AS tasks
    `);

    expect(counts.rows[0]).toEqual({
      members: 5,
      projects: 3,
      tasks: 12,
    });
  });

  it('positionne la séquence pour générer T-013', async () => {
    const sequence = await pool.query(
      'SELECT last_value, is_called FROM task_id_seq',
    );
    expect(Number(sequence.rows[0].last_value)).toBe(12);
    expect(sequence.rows[0].is_called).toBe(true);

    const generated = await pool.query('SELECT next_task_id() AS id');
    expect(generated.rows[0].id).toBe('T-013');

    await pool.query("SELECT setval('task_id_seq', 999, true)");
    const beyondThreeDigits = await pool.query('SELECT next_task_id() AS id');
    expect(beyondThreeDigits.rows[0].id).toBe('T-1000');

    await pool.query("SELECT setval('task_id_seq', 12, true)");
  });

  it('refuse un titre vide', async () => {
    await expect(
      pool.query(
        "INSERT INTO tasks (id, title) VALUES ('T-099', '   ')",
      ),
    ).rejects.toMatchObject({ code: '23514' });
  });

  it('refuse une priorité ou un statut hors référentiel', async () => {
    await expect(
      pool.query(
        "INSERT INTO tasks (id, title, priority) VALUES ('T-099', 'Test', 'critique')",
      ),
    ).rejects.toMatchObject({ code: '23514' });

    await expect(
      pool.query(
        "INSERT INTO tasks (id, title, status) VALUES ('T-099', 'Test', 'bloquee')",
      ),
    ).rejects.toMatchObject({ code: '23514' });
  });

  it('refuse un identifiant de tâche hors format', async () => {
    await expect(
      pool.query(
        "INSERT INTO tasks (id, title) VALUES ('X-001', 'Test')",
      ),
    ).rejects.toMatchObject({ code: '23514' });
  });

  it('refuse une référence membre ou projet inexistante', async () => {
    await expect(
      pool.query(
        `INSERT INTO tasks (id, title, assignee_id)
         VALUES ('T-099', 'Test', 'inconnu')`,
      ),
    ).rejects.toMatchObject({ code: '23503' });

    await expect(
      pool.query(
        `INSERT INTO tasks (id, title, project_id)
         VALUES ('T-099', 'Test', 'inconnu')`,
      ),
    ).rejects.toMatchObject({ code: '23503' });
  });

  it('met assignee_id à NULL lors de la suppression d’un membre', async () => {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');
      await client.query("DELETE FROM members WHERE id = 'm2'");
      const task = await client.query(
        "SELECT assignee_id FROM tasks WHERE id = 'T-001'",
      );
      expect(task.rows[0].assignee_id).toBeNull();
      await client.query('ROLLBACK');
    } finally {
      client.release();
    }
  });

  it('accepte une échéance NULL', async () => {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');
      const inserted = await client.query(
        `INSERT INTO tasks (id, title, due_date)
         VALUES ('T-099', 'Sans échéance', NULL)
         RETURNING due_date`,
      );
      expect(inserted.rows[0].due_date).toBeNull();
      await client.query('ROLLBACK');
    } finally {
      client.release();
    }
  });
});

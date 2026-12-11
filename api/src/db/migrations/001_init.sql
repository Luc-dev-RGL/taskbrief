CREATE SEQUENCE task_id_seq START WITH 13;

CREATE FUNCTION next_task_id() RETURNS TEXT
LANGUAGE plpgsql
VOLATILE
AS $$
DECLARE
  next_value BIGINT := nextval('task_id_seq');
BEGIN
  RETURN 'T-' || CASE
    WHEN length(next_value::text) < 3 THEN lpad(next_value::text, 3, '0')
    ELSE next_value::text
  END;
END;
$$;

CREATE TABLE members (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL CHECK (btrim(name) <> ''),
  role       TEXT NOT NULL CHECK (btrim(role) <> ''),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE projects (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL CHECK (btrim(name) <> ''),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE tasks (
  id          TEXT PRIMARY KEY
              DEFAULT next_task_id()
              CHECK (id ~ '^T-[0-9]{3,}$'),
  title       VARCHAR(120) NOT NULL CHECK (btrim(title) <> ''),
  description TEXT NOT NULL DEFAULT '',
  assignee_id TEXT REFERENCES members(id) ON DELETE SET NULL,
  project_id  TEXT REFERENCES projects(id) ON DELETE SET NULL,
  due_date    DATE,
  priority    VARCHAR(16) NOT NULL DEFAULT 'moyenne'
              CHECK (priority IN ('basse', 'moyenne', 'haute', 'urgente')),
  status      VARCHAR(16) NOT NULL DEFAULT 'a_faire'
              CHECK (status IN ('a_faire', 'en_cours', 'terminee', 'en_retard')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX tasks_assignee_idx ON tasks (assignee_id);
CREATE INDEX tasks_project_idx ON tasks (project_id);
CREATE INDEX tasks_status_idx ON tasks (status);
CREATE INDEX tasks_due_date_idx ON tasks (due_date ASC NULLS LAST);

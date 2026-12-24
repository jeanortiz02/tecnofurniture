/* Tablas del taller y de la bitácora. Todo es «si no existe»: se puede repetir sin perder datos. */
export const schema = `
CREATE TABLE IF NOT EXISTS orders (
  code text PRIMARY KEY, seq bigserial, product text NOT NULL, quantity int NOT NULL CHECK (quantity > 0),
  due date NOT NULL, status text NOT NULL CHECK (status IN ('pending','active','done','late')));
CREATE TABLE IF NOT EXISTS materials (
  name text PRIMARY KEY, seq bigserial, unit text NOT NULL, quantity int NOT NULL CHECK (quantity >= 0),
  minimum int NOT NULL CHECK (minimum >= 0), capacity int NOT NULL CHECK (capacity > 0));
CREATE TABLE IF NOT EXISTS people (name text PRIMARY KEY, seq bigserial);
CREATE TABLE IF NOT EXISTS machines (name text PRIMARY KEY, seq bigserial);
CREATE TABLE IF NOT EXISTS assignments (
  person text PRIMARY KEY REFERENCES people(name) ON UPDATE CASCADE ON DELETE CASCADE, seq bigserial,
  machine text NOT NULL REFERENCES machines(name) ON UPDATE CASCADE ON DELETE CASCADE,
  code text NOT NULL REFERENCES orders(code) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS schedule (
  code text PRIMARY KEY REFERENCES orders(code) ON DELETE CASCADE, seq bigserial, date date NOT NULL);
CREATE TABLE IF NOT EXISTS finished (
  code text PRIMARY KEY, seq bigserial, product text NOT NULL, quantity int NOT NULL CHECK (quantity > 0));
CREATE TABLE IF NOT EXISTS suppliers (
  id text PRIMARY KEY, seq bigserial, name text NOT NULL, contact text NOT NULL, phone text NOT NULL,
  email text NOT NULL, supplies text NOT NULL);
CREATE TABLE IF NOT EXISTS reports (
  id text PRIMARY KEY, seq bigserial, type text NOT NULL, from_date date, to_date date,
  created_at timestamptz NOT NULL, created_by text NOT NULL, col_names jsonb NOT NULL, data_rows jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS comments (
  id text PRIMARY KEY, seq bigserial, code text NOT NULL REFERENCES orders(code) ON DELETE CASCADE,
  author text NOT NULL, body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 500), created_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS counters (name text PRIMARY KEY, value int NOT NULL);

CREATE TABLE IF NOT EXISTS audit_log (
  id bigserial PRIMARY KEY, at timestamptz NOT NULL DEFAULT now(), user_id text NOT NULL, action text NOT NULL);
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS user_name text;
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS detail jsonb;

-- La bitácora solo admite filas nuevas.
CREATE OR REPLACE FUNCTION audit_readonly() RETURNS trigger LANGUAGE plpgsql AS
  $$ BEGIN RAISE EXCEPTION 'La bitácora no se modifica'; END $$;
DROP TRIGGER IF EXISTS audit_no_change ON audit_log;
CREATE TRIGGER audit_no_change BEFORE UPDATE OR DELETE ON audit_log FOR EACH ROW EXECUTE FUNCTION audit_readonly();
DROP TRIGGER IF EXISTS audit_no_truncate ON audit_log;
CREATE TRIGGER audit_no_truncate BEFORE TRUNCATE ON audit_log FOR EACH STATEMENT EXECUTE FUNCTION audit_readonly();
`;

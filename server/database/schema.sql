-- Expense Tracker database schema (PostgreSQL).
-- Safe to run more than once: everything is created only if it is missing.
--   psql -d expense_tracker -f database/schema.sql

CREATE TABLE IF NOT EXISTS users (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name VARCHAR(100) NOT NULL,
  last_name  VARCHAR(100) NOT NULL,
  email      VARCHAR(255) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  -- Goes up by one on logout; tokens issued with an older value stop working.
  token_version INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP
);

-- For databases created before token_version existed.
ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 0;

-- Whether money comes in (salary) or goes out (rent).
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'transaction_type') THEN
    CREATE TYPE transaction_type AS ENUM ('CREDIT', 'DEBIT');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS categories (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        VARCHAR(100) NOT NULL,
  type        transaction_type NOT NULL,
  color       VARCHAR(20) NOT NULL DEFAULT 'blue',
  description VARCHAR(255),
  created_at  TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT categories_user_id_name_type_key UNIQUE (user_id, name, type)
);

CREATE INDEX IF NOT EXISTS categories_user_id_idx ON categories(user_id);


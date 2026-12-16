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
  -- TRUE for a new sign-up until they create their password on first sign-in.
  is_first_time BOOLEAN NOT NULL DEFAULT FALSE,
  -- When TRUE, sign-in also needs a one-time code sent by email.
  two_factor_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP
);

-- For databases created before token_version existed.
ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 0;
-- For databases created before is_first_time existed (existing users count as not first-time).
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_first_time BOOLEAN NOT NULL DEFAULT FALSE;
-- For databases created before two-factor sign-in existed (off for everyone).
ALTER TABLE users ADD COLUMN IF NOT EXISTS two_factor_enabled BOOLEAN NOT NULL DEFAULT FALSE;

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

-- Money in (CREDIT) or out (DEBIT), always filed under one of the user's categories.
CREATE TABLE IF NOT EXISTS transactions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  -- RESTRICT: a category can't be deleted while transactions use it.
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  type        transaction_type NOT NULL,
  amount      NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
  date        DATE NOT NULL,
  method      VARCHAR(10) NOT NULL DEFAULT 'UPI' CHECK (method IN ('CASH', 'BANK', 'UPI', 'CARD')),
  note        VARCHAR(255),
  created_at  TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- The list is always per user, newest first.
CREATE INDEX IF NOT EXISTS transactions_user_id_date_idx ON transactions(user_id, date DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS transactions_category_id_idx ON transactions(category_id);

-- A monthly spending limit for one debit category. It applies to every month
-- until changed; "spent" is worked out from that month's debit transactions.
CREATE TABLE IF NOT EXISTS budgets (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  -- CASCADE: deleting a category removes its budget too.
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  amount      NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
  created_at  TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  -- One budget per category.
  CONSTRAINT budgets_user_id_category_id_key UNIQUE (user_id, category_id)
);

-- The two-factor sign-in code waiting to be entered. One per user: a new code
-- replaces the previous one, and the row is deleted once its code is used.
-- Only a keyed hash of the code is stored, never the code itself.
CREATE TABLE IF NOT EXISTS user_otps (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  -- HMAC-SHA256 (hex) of the code.
  code_hash  VARCHAR(64) NOT NULL,
  -- Wrong codes entered so far; at 5 the code stops working.
  attempts   INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ(6) NOT NULL,
  created_at TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT user_otps_user_id_key UNIQUE (user_id)
);

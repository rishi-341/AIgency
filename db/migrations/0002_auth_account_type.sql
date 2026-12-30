-- Safe to apply after 0001_initial.sql. Adds the auth account type for fresh
-- and existing schemas, and enforces email uniqueness case-insensitively.
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS account_type text NOT NULL DEFAULT 'Individual';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'users_account_type_check'
      AND conrelid = 'users'::regclass
  ) THEN
    ALTER TABLE users
      ADD CONSTRAINT users_account_type_check
      CHECK (account_type IN ('Organization', 'Individual'));
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_unique
  ON users (lower(email));

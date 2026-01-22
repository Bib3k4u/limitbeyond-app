-- Fix username column to allow NULL values
-- Run this SQL on your PostgreSQL database

-- First, drop the unique constraint if it exists (we'll recreate it)
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_username_key;

-- Make username nullable
ALTER TABLE users ALTER COLUMN username DROP NOT NULL;

-- Recreate unique constraint (allows multiple NULLs, which is standard SQL behavior)
-- Note: PostgreSQL allows multiple NULLs in a unique column, which is what we want
ALTER TABLE users ADD CONSTRAINT users_username_unique UNIQUE (username);

-- Verify the change
-- SELECT column_name, is_nullable, data_type 
-- FROM information_schema.columns 
-- WHERE table_name = 'users' AND column_name = 'username';

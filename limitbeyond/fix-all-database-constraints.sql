-- Complete database schema fix for LimitBeyond
-- Run all these commands to fix the database constraints

-- ============================================
-- 1. Fix users table - make username nullable
-- ============================================
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_username_key;
ALTER TABLE users ALTER COLUMN username DROP NOT NULL;
ALTER TABLE users ADD CONSTRAINT users_username_unique UNIQUE (username);

-- ============================================
-- 2. Fix workout_exercises table - remove incorrect columns
-- ============================================
-- Drop all incorrect columns that don't belong in workout_exercises
ALTER TABLE workout_exercises DROP COLUMN IF EXISTS reps;
ALTER TABLE workout_exercises DROP COLUMN IF EXISTS weight_lifted;
ALTER TABLE workout_exercises DROP COLUMN IF EXISTS set_number;
ALTER TABLE workout_exercises DROP COLUMN IF EXISTS volume;
ALTER TABLE workout_exercises DROP COLUMN IF EXISTS sets;

-- ============================================
-- 3. Verify the correct structure
-- ============================================
-- workout_exercises should only have:
--   - workout_exercise_id (UUID, PK)
--   - workout_id (UUID, FK to workouts)
--   - exercise_id (UUID, FK to exercises)
--   - is_completed (BOOLEAN)
--
-- workout_sets should have:
--   - workout_set_id (UUID, PK)
--   - workout_exercise_id (UUID, FK to workout_exercises)
--   - set_number (INTEGER)
--   - reps (INTEGER)
--   - weight_lifted (DOUBLE)
--   - volume (DOUBLE)

-- ============================================
-- 4. Check current structure (optional - run to verify)
-- ============================================
-- SELECT column_name, data_type, is_nullable 
-- FROM information_schema.columns 
-- WHERE table_name = 'workout_exercises'
-- ORDER BY ordinal_position;

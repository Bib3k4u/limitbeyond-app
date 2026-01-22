-- Fix workout_exercises table schema
-- The table should only have: workout_exercise_id, workout_id, exercise_id, is_completed
-- Remove any incorrect columns that don't belong here

-- First, check what columns exist (run this to see current structure)
-- SELECT column_name, data_type, is_nullable 
-- FROM information_schema.columns 
-- WHERE table_name = 'workout_exercises';

-- Drop incorrect columns if they exist (these should be in workout_sets, not workout_exercises)
ALTER TABLE workout_exercises DROP COLUMN IF EXISTS reps;
ALTER TABLE workout_exercises DROP COLUMN IF EXISTS weight_lifted;
ALTER TABLE workout_exercises DROP COLUMN IF EXISTS set_number;
ALTER TABLE workout_exercises DROP COLUMN IF EXISTS volume;
ALTER TABLE workout_exercises DROP COLUMN IF EXISTS sets;

-- Verify the table structure after fix
-- The workout_exercises table should only have:
-- - workout_exercise_id (UUID, PK)
-- - workout_id (UUID, FK to workouts)
-- - exercise_id (UUID, FK to exercises)  
-- - is_completed (BOOLEAN)

-- Note: All set data (reps, weight, etc.) should be in workout_sets table

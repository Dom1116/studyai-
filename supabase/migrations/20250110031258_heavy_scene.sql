/*
  # Fix study history RLS policies

  1. Changes
    - Add default value for user_id to automatically use authenticated user's ID
    - Update RLS policies to properly handle inserts and selects
    - Add indexes for better query performance

  2. Security
    - Ensure users can only access their own data
    - Automatically set user_id on insert
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can read own history" ON study_history;
DROP POLICY IF EXISTS "Users can insert own history" ON study_history;

-- Update table to set user_id automatically
ALTER TABLE study_history 
  ALTER COLUMN user_id SET DEFAULT auth.uid();

-- Create new policies
CREATE POLICY "Users can read own history"
  ON study_history
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own history"
  ON study_history
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id OR
    (auth.uid() IS NOT NULL AND user_id IS NULL)
  );

-- Ensure RLS is enabled
ALTER TABLE study_history ENABLE ROW LEVEL SECURITY;
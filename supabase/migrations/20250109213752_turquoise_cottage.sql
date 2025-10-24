/*
  # Create study history tables

  1. New Tables
    - `study_history`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `activity_type` (text) - e.g., 'quiz', 'flashcards', 'summary'
      - `topic` (text)
      - `score` (integer, nullable)
      - `content` (jsonb) - stores activity-specific data
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `study_history` table
    - Add policies for users to:
      - Read their own history
      - Insert their own history
*/

CREATE TABLE IF NOT EXISTS study_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  activity_type text NOT NULL,
  topic text NOT NULL,
  score integer,
  content jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE study_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own history"
  ON study_history
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own history"
  ON study_history
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX study_history_user_id_idx ON study_history(user_id);
CREATE INDEX study_history_activity_type_idx ON study_history(activity_type);
CREATE INDEX study_history_created_at_idx ON study_history(created_at DESC);
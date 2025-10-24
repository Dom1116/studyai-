/*
  # Create usage tracking table

  1. New Tables
    - `usage_tracking`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `feature` (text) - Feature name like 'make-quiz', 'make-flashcards'
      - `uses_count` (integer) - Number of times used
      - `last_reset` (timestamptz) - Last time the counter was reset
      - `updated_at` (timestamptz) - Last update time
      - `created_at` (timestamptz) - Creation time

  2. Security
    - Enable RLS on `usage_tracking` table
    - Users can only view and update their own usage data
    - Unique constraint on (user_id, feature) to prevent duplicates

  3. Indexes
    - Index on user_id for fast lookups
    - Index on feature for queries by feature type
*/

CREATE TABLE IF NOT EXISTS public.usage_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  feature text NOT NULL,
  uses_count integer NOT NULL DEFAULT 0,
  last_reset timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  CONSTRAINT unique_user_feature UNIQUE (user_id, feature)
);

-- Enable RLS
ALTER TABLE public.usage_tracking ENABLE ROW LEVEL SECURITY;

-- Create policies for usage tracking
CREATE POLICY "Users can view own usage"
  ON public.usage_tracking
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own usage"
  ON public.usage_tracking
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own usage"
  ON public.usage_tracking
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_usage_tracking_user_id
  ON public.usage_tracking(user_id);

CREATE INDEX IF NOT EXISTS idx_usage_tracking_feature
  ON public.usage_tracking(feature);

CREATE INDEX IF NOT EXISTS idx_usage_tracking_last_reset
  ON public.usage_tracking(last_reset);

-- Grant necessary permissions
GRANT ALL ON public.usage_tracking TO authenticated;

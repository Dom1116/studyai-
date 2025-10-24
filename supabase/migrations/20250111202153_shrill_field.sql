/*
  # Fix subscription handling
  
  1. Updates
    - Fixes ambiguous column reference in update_user_subscription function
    - Ensures clean policy recreation
    - Improves trigger handling
  
  2. Changes
    - Renames user_id parameter to p_user_id
    - Drops and recreates policy
    - Uses EXCLUDED table reference in conflict handling
*/

-- Drop existing objects to ensure clean recreation
DROP POLICY IF EXISTS "Users can view own subscription" ON public.subscriptions;
DROP TRIGGER IF EXISTS on_subscription_change ON public.subscriptions;
DROP FUNCTION IF EXISTS public.handle_subscription_update();
DROP FUNCTION IF EXISTS public.update_user_subscription(uuid, text);

-- Create the trigger function
CREATE OR REPLACE FUNCTION public.handle_subscription_update()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the user's metadata with their plan
  UPDATE auth.users
  SET raw_user_meta_data = 
    CASE 
      WHEN raw_user_meta_data IS NULL THEN 
        jsonb_build_object('plan', NEW.plan)
      ELSE 
        raw_user_meta_data || jsonb_build_object('plan', NEW.plan)
    END
  WHERE id = NEW.user_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Ensure subscriptions table exists
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  plan text NOT NULL CHECK (plan IN ('free', 'pro', 'premium')),
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE (user_id)
);

-- Enable RLS
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- Create policy
CREATE POLICY "Users can view own subscription"
  ON public.subscriptions
  FOR SELECT
  USING (auth.uid() = user_id);

-- Create trigger
CREATE TRIGGER on_subscription_change
  AFTER INSERT OR UPDATE ON public.subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_subscription_update();

-- Create subscription update function
CREATE OR REPLACE FUNCTION public.update_user_subscription(
  p_user_id uuid,
  new_plan text
)
RETURNS void AS $$
BEGIN
  INSERT INTO public.subscriptions (user_id, plan)
  VALUES (p_user_id, new_plan)
  ON CONFLICT (user_id) 
  DO UPDATE SET 
    plan = EXCLUDED.plan,
    updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
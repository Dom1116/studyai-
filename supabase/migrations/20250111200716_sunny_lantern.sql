/*
  # Add subscription plan management

  1. Changes
    - Add subscription_plan column to auth.users
    - Add function to update user plan
    - Add trigger to maintain plan consistency

  2. Security
    - Only allow authenticated users to view their own plan
    - Restrict plan updates to secure functions
*/

-- Add subscription_plan to user metadata if not exists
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

-- Create subscriptions table if not exists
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

-- Create policies
CREATE POLICY "Users can view own subscription"
  ON public.subscriptions
  FOR SELECT
  USING (auth.uid() = user_id);

-- Create trigger for subscription updates
CREATE TRIGGER on_subscription_change
  AFTER INSERT OR UPDATE ON public.subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_subscription_update();

-- Function to update user's subscription
CREATE OR REPLACE FUNCTION public.update_user_subscription(
  user_id uuid,
  new_plan text
)
RETURNS void AS $$
BEGIN
  INSERT INTO public.subscriptions (user_id, plan)
  VALUES (user_id, new_plan)
  ON CONFLICT (user_id) 
  DO UPDATE SET 
    plan = new_plan,
    updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
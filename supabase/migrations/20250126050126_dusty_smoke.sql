-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own subscription" ON public.subscriptions;
DROP POLICY IF EXISTS "Users can manage own subscription" ON public.subscriptions;

-- Enable RLS
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- Create comprehensive RLS policies
CREATE POLICY "Users can view own subscription"
  ON public.subscriptions
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own subscription"
  ON public.subscriptions
  FOR ALL
  USING (auth.uid() = user_id);

-- Grant necessary permissions
GRANT ALL ON public.subscriptions TO authenticated;

-- Update the subscription update function to be more secure
CREATE OR REPLACE FUNCTION public.update_user_subscription(
  p_user_id uuid,
  new_plan text
)
RETURNS void
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  -- Verify the user exists
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = p_user_id) THEN
    RAISE EXCEPTION 'User not found';
  END IF;

  -- Verify valid plan
  IF new_plan NOT IN ('free', 'pro', 'premium') THEN
    RAISE EXCEPTION 'Invalid plan type';
  END IF;

  -- Insert or update subscription
  INSERT INTO public.subscriptions (
    user_id,
    plan,
    status,
    updated_at
  )
  VALUES (
    p_user_id,
    new_plan,
    'active',
    now()
  )
  ON CONFLICT (user_id) 
  DO UPDATE SET 
    plan = EXCLUDED.plan,
    status = EXCLUDED.status,
    updated_at = EXCLUDED.updated_at;

  -- Update user metadata
  UPDATE auth.users
  SET raw_user_meta_data = 
    CASE 
      WHEN raw_user_meta_data IS NULL THEN 
        jsonb_build_object('plan', new_plan)
      ELSE 
        raw_user_meta_data || jsonb_build_object('plan', new_plan)
    END
  WHERE id = p_user_id;
END;
$$;
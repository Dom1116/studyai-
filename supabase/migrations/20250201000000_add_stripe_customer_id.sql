/*
  # Add Stripe Customer ID to Subscriptions

  1. Changes
    - Add `stripe_customer_id` column to subscriptions table
    - Add `stripe_subscription_id` column to subscriptions table
    - Create index on stripe_customer_id for fast lookups

  2. Purpose
    - Track Stripe customer IDs to handle subscription cancellations
    - Link Stripe subscriptions to user accounts
    - Enable proper webhook handling for subscription lifecycle events
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'subscriptions' AND column_name = 'stripe_customer_id'
  ) THEN
    ALTER TABLE public.subscriptions ADD COLUMN stripe_customer_id text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'subscriptions' AND column_name = 'stripe_subscription_id'
  ) THEN
    ALTER TABLE public.subscriptions ADD COLUMN stripe_subscription_id text;
  END IF;
END $$;

-- Create index for fast customer lookup
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_customer_id
  ON public.subscriptions(stripe_customer_id);

-- Create index for fast subscription lookup
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_subscription_id
  ON public.subscriptions(stripe_subscription_id);
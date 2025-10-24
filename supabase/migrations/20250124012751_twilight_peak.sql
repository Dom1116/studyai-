/*
  # Add Terms and Conditions table

  1. New Tables
    - `terms_and_conditions`
      - `id` (uuid, primary key) 
      - `content` (text, stores the terms text)
      - `version` (integer, version number)
      - `effective_date` (timestamptz, when these terms take effect)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS
    - Add policy for authenticated users to read terms
*/

CREATE TABLE IF NOT EXISTS terms_and_conditions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content text NOT NULL,
  version integer NOT NULL,
  effective_date timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE terms_and_conditions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read terms"
  ON terms_and_conditions
  FOR SELECT
  USING (true);

-- Insert initial terms
INSERT INTO terms_and_conditions (content, version, effective_date) VALUES (
  'StudyAISmart.com Terms and Conditions

1. Acceptance of Terms
By accessing and using StudyAISmart.com, you agree to be bound by these terms and conditions.

2. User Accounts
- You must register to use premium features
- You are responsible for maintaining account security
- Free tier users get limited access to try features
- Pro and Premium tiers get unlimited access to their respective features

3. Subscription Plans
- Free: Limited trial access
- Pro ($9.99/month): Unlimited access to most features
- Premium ($11.99/month): Everything unlimited plus priority support

4. Cancellation
- You may cancel your subscription at any time
- No refunds for partial months
- Access continues until end of billing period

5. Usage Rules
- No unauthorized automated access
- No reverse engineering
- Must use platform as intended for educational purposes
- No sharing of account access

6. Privacy & Data
- We collect usage data to improve services
- Data is handled according to our privacy policy
- You retain rights to your content

7. Changes
We reserve the right to modify these terms with notice to users.

8. Contact
Questions about these terms should be sent to support@studyaismart.com',
  1,
  NOW()
);
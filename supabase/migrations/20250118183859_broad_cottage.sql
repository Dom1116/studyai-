/*
  # Create users count function and view

  1. New Functions
    - get_users_count: Returns the total number of users
  2. New Views
    - users_count: Provides access to user count for authenticated users
  3. Security
    - Function is SECURITY DEFINER to access auth.users
    - View is accessible only to authenticated users
*/

-- Drop existing objects if they exist
DROP VIEW IF EXISTS users_count;
DROP FUNCTION IF EXISTS get_users_count();

-- Create function to get user count
CREATE OR REPLACE FUNCTION get_users_count()
RETURNS TABLE (count integer) 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY SELECT COUNT(*)::integer as count FROM auth.users;
END;
$$;

-- Create view using the function
CREATE OR REPLACE VIEW users_count AS
SELECT * FROM get_users_count();

-- Grant access to authenticated users
GRANT SELECT ON users_count TO authenticated;
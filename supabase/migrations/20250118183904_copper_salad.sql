/*
  # Enhance users count function with role check

  1. Updates
    - Modify get_users_count to check auth role
    - Return 0 for unauthenticated users
  2. Security
    - Function checks auth.role() for authentication
    - Maintains SECURITY DEFINER for auth.users access
*/

-- Drop existing objects
DROP VIEW IF EXISTS users_count;
DROP FUNCTION IF EXISTS get_users_count();

-- Create enhanced function to get user count
CREATE OR REPLACE FUNCTION get_users_count()
RETURNS TABLE (count integer)
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
BEGIN
  IF (auth.role() = 'authenticated') THEN
    RETURN QUERY SELECT COUNT(*)::integer as count FROM auth.users;
  ELSE
    RETURN QUERY SELECT 0::integer as count;
  END IF;
END;
$$;

-- Recreate view
CREATE OR REPLACE VIEW users_count AS
SELECT * FROM get_users_count();

-- Grant permissions
GRANT EXECUTE ON FUNCTION get_users_count() TO authenticated;
GRANT SELECT ON users_count TO authenticated;
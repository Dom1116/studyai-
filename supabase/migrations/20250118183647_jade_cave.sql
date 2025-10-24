/*
  # Fix users count implementation

  1. Function
    - Creates a secure function to get total user count
    - Returns count as integer
    - Implements proper security checks
  
  2. View & Permissions
    - Creates view for easy access
    - Grants appropriate permissions
*/

-- Create function to get user count
CREATE OR REPLACE FUNCTION get_users_count()
RETURNS TABLE (count integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (auth.role() = 'authenticated') THEN
    RETURN QUERY SELECT COUNT(*)::integer as count FROM auth.users;
  ELSE
    RETURN QUERY SELECT 0::integer as count;
  END IF;
END;
$$;

-- Create a stable view that uses the function
CREATE OR REPLACE VIEW users_count AS
  SELECT * FROM get_users_count();

-- Grant access to authenticated users
GRANT SELECT ON users_count TO authenticated;
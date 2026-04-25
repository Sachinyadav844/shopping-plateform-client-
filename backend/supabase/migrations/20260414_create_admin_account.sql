-- Migration to create initial admin account
-- This script creates the admin user and assigns admin role

-- Note: The actual user creation must be done through Supabase Auth API
-- as this database migration cannot directly create auth.users entries.
-- 
-- To create the admin account:
-- 1. Use Supabase Dashboard: Authentication > Users > Add User
--    Email: shreejiclothing720@gmail.com
--    Password: (Set during user creation)
-- 
-- 2. Or use Supabase CLI/API to create the user
--
-- 3. Then run the following query in Supabase SQL Editor:
--    INSERT INTO public.user_roles (user_id, role)
--    VALUES ((SELECT id FROM auth.users WHERE email = 'shreejiclothing720@gmail.com'), 'admin')
--    ON CONFLICT (user_id, role) DO NOTHING;

-- Create function to assign admin role to a user by email
CREATE OR REPLACE FUNCTION public.create_admin_user_role(admin_email TEXT)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  admin_user_id UUID;
BEGIN
  -- Find the user by email
  SELECT id INTO admin_user_id FROM auth.users WHERE email = admin_email;
  
  IF admin_user_id IS NULL THEN
    RAISE EXCEPTION 'User with email % not found', admin_email;
  END IF;
  
  -- Insert admin role if not exists
  INSERT INTO public.user_roles (user_id, role)
  VALUES (admin_user_id, 'admin')
  ON CONFLICT (user_id, role) DO NOTHING;
  
  RETURN TRUE;
END;
$$;

-- Grant execute permission to authenticated users (for now)
GRANT EXECUTE ON FUNCTION public.create_admin_user_role(TEXT) TO authenticated;

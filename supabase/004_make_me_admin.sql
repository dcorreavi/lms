-- Gives one account access to the editor (admin/). Run in Supabase's SQL Editor
-- after replacing YOUR_EMAIL with the email you sign in with. Don't save your email in this file:
-- this repository is public.
update public.profiles set is_admin = true where email = 'YOUR_EMAIL';

-- Check: should list your account with is_admin = true
select email, is_admin from public.profiles where is_admin;

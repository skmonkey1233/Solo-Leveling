-- ShadowQuest Admin RLS recursion fix
-- Run this in Supabase Dashboard -> SQL Editor -> New Query -> Run.
-- This fixes: infinite recursion detected in policy for relation "admin_users".

-- 1) Remove the self-referencing admin_users policy that causes recursion.
drop policy if exists "Admins can read admin list" on public.admin_users;
drop policy if exists "Users can read own admin status" on public.admin_users;

-- 2) Safe policy: users can only check whether THEY are admin.
-- This is enough for the app to show/hide Admin controls.
create policy "Users can read own admin status"
  on public.admin_users
  for select
  to authenticated
  using (auth.uid() = user_id);

-- 3) Make sure RLS is enabled.
alter table public.admin_users enable row level security;

-- 4) Make sure your admin account exists in admin_users.
-- Replace YOUR_ADMIN_EMAIL_HERE with the exact email you used to sign up/login in ShadowQuest.
insert into public.admin_users (user_id)
select id from auth.users where email = 'YOUR_ADMIN_EMAIL_HERE'
on conflict (user_id) do nothing;

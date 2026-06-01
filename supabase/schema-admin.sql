-- ShadowQuest Admin Upgrade
-- Run this in Supabase Dashboard -> SQL Editor -> New Query -> Run.
-- First sign up normally with your admin email, then replace YOUR_ADMIN_EMAIL_HERE below and run the final insert.

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.admin_users enable row level security;

-- user_states admin policies
alter table public.user_states enable row level security;

drop policy if exists "Admins can read all ShadowQuest states" on public.user_states;
create policy "Admins can read all ShadowQuest states"
  on public.user_states
  for select
  to authenticated
  using (exists (select 1 from public.admin_users admins where admins.user_id = auth.uid()));

drop policy if exists "Admins can update all ShadowQuest states" on public.user_states;
create policy "Admins can update all ShadowQuest states"
  on public.user_states
  for update
  to authenticated
  using (exists (select 1 from public.admin_users admins where admins.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users admins where admins.user_id = auth.uid()));

drop policy if exists "Admins can insert ShadowQuest states" on public.user_states;
create policy "Admins can insert ShadowQuest states"
  on public.user_states
  for insert
  to authenticated
  with check (exists (select 1 from public.admin_users admins where admins.user_id = auth.uid()));

-- profiles policies
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Admins can read all profiles" on public.profiles;
create policy "Admins can read all profiles"
  on public.profiles
  for select
  to authenticated
  using (exists (select 1 from public.admin_users admins where admins.user_id = auth.uid()));

-- admin_users policies
-- Safe admin check policy. Do NOT query admin_users inside an admin_users policy,
-- otherwise Supabase RLS can throw: infinite recursion detected in policy for relation "admin_users".
drop policy if exists "Admins can read admin list" on public.admin_users;
drop policy if exists "Users can read own admin status" on public.admin_users;
create policy "Users can read own admin status"
  on public.admin_users
  for select
  to authenticated
  using (user_id = auth.uid());

-- Make your own account the first superuser.
-- 1) Sign up/login once with your admin email in ShadowQuest.
-- 2) Replace the email below.
-- 3) Run only this insert, or run the whole file after replacing.

insert into public.admin_users (user_id)
select id from auth.users where email = 'YOUR_ADMIN_EMAIL_HERE'
on conflict (user_id) do nothing;

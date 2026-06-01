-- ShadowQuest Phase 8: Admin controlled daily quest templates
-- Run this in Supabase Dashboard -> SQL Editor -> New Query -> Run.
-- This lets admins choose which quests become default daily quests for new users and daily resets.

create table if not exists public.system_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.system_settings enable row level security;

drop policy if exists "Authenticated users can read system settings" on public.system_settings;
create policy "Authenticated users can read system settings"
  on public.system_settings
  for select
  to authenticated
  using (true);

create or replace function public.admin_upsert_system_setting(setting_key text, setting_value jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.admin_users where user_id = auth.uid()) then
    raise exception 'not_admin';
  end if;

  insert into public.system_settings(key, value, updated_at)
  values (setting_key, setting_value, now())
  on conflict (key) do update
  set value = excluded.value,
      updated_at = now();
end;
$$;

grant execute on function public.admin_upsert_system_setting(text, jsonb) to authenticated;

insert into public.system_settings(key, value)
values (
  'daily_quest_templates',
  '[
    {"id":"wake","title":"Wake up on time","xp":25,"stat":"discipline","difficulty":"Easy","completed":false,"main":true,"daily":true,"randomPool":false,"proofRequired":true},
    {"id":"groom","title":"Freshen up + skincare","xp":15,"stat":"charisma","difficulty":"Easy","completed":false,"main":false,"daily":true,"randomPool":false,"proofRequired":true},
    {"id":"workout","title":"15 min walk or workout","xp":40,"stat":"strength","difficulty":"Medium","completed":false,"main":true,"daily":true,"randomPool":true,"proofRequired":true},
    {"id":"cyber","title":"1 hour cybersecurity learning","xp":75,"stat":"intelligence","difficulty":"Hard","completed":false,"main":true,"daily":true,"randomPool":false,"proofRequired":true},
    {"id":"project","title":"Work on ExploitArena project","xp":75,"stat":"intelligence","difficulty":"Hard","completed":false,"main":true,"daily":true,"randomPool":false,"proofRequired":true},
    {"id":"water","title":"Drink 2L water","xp":20,"stat":"strength","difficulty":"Easy","completed":false,"main":false,"daily":true,"randomPool":false,"proofRequired":true},
    {"id":"scroll","title":"Avoid useless scrolling for 2 hours","xp":40,"stat":"focus","difficulty":"Medium","completed":false,"main":true,"daily":true,"randomPool":false,"proofRequired":true},
    {"id":"family","title":"Complete one responsibility","xp":25,"stat":"discipline","difficulty":"Easy","completed":false,"main":false,"daily":true,"randomPool":false,"proofRequired":true},
    {"id":"love","title":"Send one sweet message to your person","xp":20,"stat":"charisma","difficulty":"Easy","completed":false,"main":false,"daily":true,"randomPool":false,"proofRequired":true},
    {"id":"journal","title":"Journal 5 lines","xp":25,"stat":"mentalFortitude","difficulty":"Easy","completed":false,"main":false,"daily":true,"randomPool":false,"proofRequired":true},
    {"id":"review","title":"Review today and plan tomorrow","xp":20,"stat":"focus","difficulty":"Easy","completed":false,"main":false,"daily":true,"randomPool":false,"proofRequired":true},
    {"id":"sleep","title":"Sleep before target time","xp":50,"stat":"discipline","difficulty":"Medium","completed":false,"main":true,"daily":true,"randomPool":false,"proofRequired":true}
  ]'::jsonb
)
on conflict (key) do nothing;

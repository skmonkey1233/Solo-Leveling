-- ShadowQuest Phase 7: Admin can delete normal users
-- Run this in Supabase Dashboard -> SQL Editor -> New Query -> Run.
-- This creates a secure RPC that only existing admins can call.

create or replace function public.admin_delete_user(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.admin_users where user_id = auth.uid()) then
    raise exception 'not_admin';
  end if;

  if target_user_id = auth.uid() then
    raise exception 'admin_cannot_delete_self';
  end if;

  delete from public.user_states where user_id = target_user_id;
  delete from public.profiles where user_id = target_user_id;
  delete from public.admin_users where user_id = target_user_id;
  delete from auth.users where id = target_user_id;
end;
$$;

grant execute on function public.admin_delete_user(uuid) to authenticated;

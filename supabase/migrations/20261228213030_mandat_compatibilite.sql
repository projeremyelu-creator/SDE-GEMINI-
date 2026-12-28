alter table public.profils add column if not exists finance_autorisee boolean not null default false;
create or replace function prive.peut_finances() returns boolean language sql stable security definer set search_path='' as $$ select prive.gere_finances() $$;
revoke all on function prive.peut_finances() from public,anon;
grant execute on function prive.peut_finances() to authenticated;

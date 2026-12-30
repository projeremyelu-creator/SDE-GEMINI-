-- Toutes les 5 minutes : appelle la fonction « rappels » seulement s'il y a quelque chose à envoyer.
create extension if not exists pg_cron;
create extension if not exists pg_net;
create function prive.push_declencher() returns void language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from prive.push_candidats(now())) then
    perform net.http_post(
      url := 'https://genloyvicykfjcvephxw.supabase.co/functions/v1/rappels',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-sde-jeton', (select jeton from prive.push_config)),
      body := '{"action":"lot"}'::jsonb);
  end if;
end $$;
revoke all on function prive.push_declencher() from public, anon, authenticated;
select cron.schedule('sde-rappels', '*/5 * * * *', 'select prive.push_declencher()');

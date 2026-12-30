-- V13 : parcours (« J'ai participé ») et notifications envoyées même quand l'application est fermée.
-- Toutes les heures de l'agenda sont en GMT (heure d'Abidjan).

/* ---------- Parcours : une ligne par compte et par jour ---------- */
create table public.parcours_jours (
  compte uuid not null default auth.uid() references auth.users on delete cascade,
  programme_id uuid not null references public.programmes on delete cascade,
  jour date not null,
  cree timestamptz not null default now(),
  primary key (compte, programme_id, jour)
);
create index parcours_jours_programme_idx on public.parcours_jours (programme_id);
alter table public.parcours_jours enable row level security;
revoke all on public.parcours_jours from anon, authenticated;
grant select, insert, delete on public.parcours_jours to authenticated;
create policy parcours_lire on public.parcours_jours for select to authenticated
  using (compte = (select auth.uid()) or prive.est(array['admin','responsable']));
-- Seulement pour soi, pendant le programme, et jamais pour un jour à venir (un jour de marge pour les fuseaux).
create policy parcours_ajouter on public.parcours_jours for insert to authenticated
  with check (compte = (select auth.uid()) and prive.est(array['admin','responsable','tresorier','membre','aspirant'])
    and jour <= current_date + 1
    and exists (select 1 from public.programmes p where p.id = programme_id and jour between p.debut and p.fin));
create policy parcours_retirer on public.parcours_jours for delete to authenticated using (compte = (select auth.uid()));

/* ---------- Notifications ---------- */
create table public.push_abonnements (
  id uuid primary key default gen_random_uuid(),
  compte uuid not null references auth.users on delete cascade,
  endpoint text not null unique check (length(endpoint) < 1000 and endpoint ~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)/'),
  p256dh text not null check (p256dh ~ '^[A-Za-z0-9_-]{87}$'),
  auth text not null check (auth ~ '^[A-Za-z0-9_-]{22}$'),
  matin boolean not null default true,
  rencontres boolean not null default true,
  cree timestamptz not null default now()
);
create index push_abonnements_compte_idx on public.push_abonnements (compte);
alter table public.push_abonnements enable row level security;
revoke all on public.push_abonnements from anon, authenticated;
grant select on public.push_abonnements to authenticated;
create policy push_lire on public.push_abonnements for select to authenticated using (compte = (select auth.uid()));

-- Clés et jeton : jamais lisibles depuis l'application.
create table prive.push_config (
  seul boolean primary key default true check (seul),
  cle jsonb,
  jeton text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
);
insert into prive.push_config default values;
create table prive.push_journal (
  abonnement uuid not null references public.push_abonnements on delete cascade,
  cle text not null,
  envoye timestamptz not null default now(),
  primary key (abonnement, cle)
);
alter table prive.push_config enable row level security;
alter table prive.push_journal enable row level security;
revoke all on prive.push_config, prive.push_journal from public, anon, authenticated;

-- L'adresse d'envoi appartient à l'appareil : si un autre compte s'y connecte, il la reprend.
create function public.push_abonner(p_endpoint text, p_p256dh text, p_auth text, p_matin boolean, p_rencontres boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not prive.est(array['admin','responsable','tresorier','membre','aspirant']) then raise exception 'Action non autorisée'; end if;
  delete from public.push_abonnements where endpoint = p_endpoint and compte <> auth.uid();
  insert into public.push_abonnements (compte, endpoint, p256dh, auth, matin, rencontres)
    values (auth.uid(), p_endpoint, p_p256dh, p_auth, coalesce(p_matin, true), coalesce(p_rencontres, true))
  on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, matin = excluded.matin, rencontres = excluded.rencontres;
  delete from public.push_abonnements where id in
    (select id from public.push_abonnements where compte = auth.uid() order by cree desc offset 8);
end $$;
create function public.push_desabonner(p_endpoint text) returns void language sql security definer set search_path = '' as $$
  delete from public.push_abonnements where endpoint = p_endpoint and compte = auth.uid()
$$;

/** Ce qui doit partir maintenant et n'est pas encore parti. */
create function prive.push_candidats(p_maintenant timestamptz)
returns table (abonnement uuid, cle text, titre text, corps text, vue text) language sql stable security definer set search_path = '' as $$
  with t as (select p_maintenant at time zone 'UTC' as h, (p_maintenant at time zone 'UTC')::date as j),
  a as (select s.*, p.role from public.push_abonnements s join public.profils p on p.id = s.compte
        where p.role in ('admin','responsable','tresorier','membre','aspirant')),
  -- 30 minutes avant chaque rencontre
  avant as (
    select a.id, 'evt:' || e.id || ':' || e.date || ':' || e.heure as cle, e.titre,
      'Début à ' || to_char(e.heure, 'HH24:MI') || ' GMT.' as corps, 'accueil' as vue
    from a cross join t join public.evenements e on (e.date + e.heure) > t.h and (e.date + e.heure) <= t.h + interval '30 minutes'
    where a.rencontres and (a.role <> 'aspirant' or e.aspirants)),
  -- Résumé du matin, entre 7 h et 9 h GMT
  lignes as (
    select a.id, 1 as rang, null::time as heure, 'Anniversaire : ' || string_agg(trim(m.prenoms || ' ' || m.nom), ', ' order by m.nom) as l
      from a cross join t join public.membres m on m.actif and (m.anniv = to_char(t.j, 'MM-DD')
        or (m.anniv = '02-29' and to_char(t.j, 'MM-DD') = '02-28' and to_char(t.j + 1, 'MM-DD') = '03-01'))
      where a.role <> 'aspirant' group by a.id
    union all
    select a.id, 0, null, 'Le mouvement fête ses ' || (extract(year from t.j) - left(r.valeur->>'fondation', 4)::int) || ' ans aujourd''hui !'
      from a cross join t join public.reglages r on r.cle = 'mouvement' and r.valeur->>'fondation' ~ '^\d{4}-\d{2}-\d{2}$' and right(r.valeur->>'fondation', 5) = to_char(t.j, 'MM-DD')
    union all
    select a.id, 2, e.heure, e.titre || coalesce(' à ' || to_char(e.heure, 'HH24:MI') || ' GMT', '')
      from a cross join t join public.evenements e on e.date = t.j and (e.heure is null or e.heure > t.h::time)
      where a.role <> 'aspirant' or e.aspirants),
  matin as (
    select a.id, 'matin:' || t.j as cle, 'Aujourd''hui avec les Soldats de l''Éternel' as titre,
      string_agg(l.l, E'\n' order by l.rang, l.heure nulls first) as corps, 'accueil' as vue
    from a cross join t join lignes l on l.id = a.id
    where a.matin and extract(hour from t.h) in (7, 8) group by a.id, t.j)
  select x.* from (select * from avant union all select * from matin) x
  where not exists (select 1 from prive.push_journal g where g.abonnement = x.id and g.cle = x.cle)
$$;

/** Réserve et renvoie les envois : une notification ne part jamais deux fois. */
create function public.push_lot() returns table (id uuid, endpoint text, p256dh text, auth text, cle text, titre text, corps text, vue text)
language plpgsql security definer set search_path = '' as $$
begin
  delete from prive.push_journal where envoye < now() - interval '40 days';
  return query
    with c as (select * from prive.push_candidats(now())),
    r as (insert into prive.push_journal (abonnement, cle) select c.abonnement, c.cle from c on conflict do nothing returning push_journal.abonnement, push_journal.cle)
    select s.id, s.endpoint, s.p256dh, s.auth, c.cle, c.titre, c.corps, c.vue
    from r join c on c.abonnement = r.abonnement and c.cle = r.cle join public.push_abonnements s on s.id = r.abonnement;
end $$;
create function public.push_config() returns jsonb language sql security definer set search_path = '' as $$
  select jsonb_build_object('cle', cle, 'jeton', jeton) from prive.push_config $$;
create function public.push_poser_cle(p_cle jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
begin update prive.push_config set cle = p_cle where cle is null; return (select cle from prive.push_config); end $$;
create function public.push_retirer(p_ids uuid[]) returns void language sql security definer set search_path = '' as $$
  delete from public.push_abonnements where id = any(p_ids) $$;

revoke all on function prive.push_candidats(timestamptz), public.push_lot(), public.push_config(), public.push_poser_cle(jsonb), public.push_retirer(uuid[]),
  public.push_abonner(text,text,text,boolean,boolean), public.push_desabonner(text) from public, anon, authenticated;
grant execute on function public.push_lot(), public.push_config(), public.push_poser_cle(jsonb), public.push_retirer(uuid[]) to service_role;
grant execute on function public.push_abonner(text,text,text,boolean,boolean), public.push_desabonner(text) to authenticated;

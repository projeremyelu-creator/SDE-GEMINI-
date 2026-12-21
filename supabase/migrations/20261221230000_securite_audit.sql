-- Correctifs de l'audit de sécurité.

-- 1. Plus de rôle « membre » attribué automatiquement d'après l'adresse e-mail.
--    Un nouveau compte reste « en attente » jusqu'à ce qu'un administrateur le
--    valide et le rattache à une fiche (valider_compte). Seuls les comptes
--    propriétaires gardent leur attribution automatique.
create or replace function prive.attribuer_role(uid uuid, mail text)
returns void
language plpgsql security definer
set search_path to 'public', 'prive'
as $$
declare m uuid;
begin
  if exists (select 1 from prive.proprietaires where email = lower(mail)) then
    update public.profils set role = 'admin' where id = uid and role = 'attente';
    select id into m from public.membres where lower(email) = lower(mail) and actif limit 1;
    if m is not null then update public.profils set membre_id = m where id = uid and membre_id is null; end if;
  end if;
end $$;

-- 2. Lien « Complète ta fiche » : 7 jours, une seule utilisation, et il ne
--    peut plus remplacer une adresse e-mail déjà enregistrée.
alter table public.liens_fiche alter column expire set default (now() + interval '7 days');
update public.liens_fiche set expire = least(expire, now() + interval '7 days') where utilise is null;

create or replace function public.fiche_par_lien(p_jeton text)
returns json
language sql stable security definer
set search_path to 'public'
as $$
  select json_build_object('prenoms', m.prenoms, 'nom', m.nom, 'sexe', m.sexe, 'anniv', m.anniv, 'annee', m.annee,
    'lieu_naissance', m.lieu_naissance, 'quartier', m.quartier,
    'email_renseigne', coalesce(m.email, '') <> '')
  from public.liens_fiche l join public.membres m on m.id = l.membre_id
  where l.jeton = p_jeton and l.expire > now() and l.utilise is null
$$;

create or replace function public.completer_fiche(p_jeton text, p jsonb)
returns boolean
language plpgsql security definer
set search_path to 'public'
as $$
declare mid uuid; a text; y int; mail text;
begin
  update public.liens_fiche set utilise = now()
    where jeton = p_jeton and expire > now() and utilise is null
    returning membre_id into mid;
  if mid is null then return false; end if;
  a := nullif(p->>'anniv', '');
  if a is not null and a !~ '^\d{2}-\d{2}$' then raise exception 'date invalide'; end if;
  y := nullif(p->>'annee', '')::int;
  if y is not null and (y < 1900 or y > extract(year from now())::int) then raise exception 'année invalide'; end if;
  mail := lower(nullif(trim(left(p->>'email', 120)), ''));
  if mail is not null and mail !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'adresse e-mail invalide'; end if;
  update public.membres set
    sexe = coalesce(nullif(left(p->>'sexe', 10), ''), sexe),
    anniv = coalesce(a, anniv),
    annee = coalesce(y, annee),
    lieu_naissance = coalesce(nullif(left(p->>'lieu_naissance', 120), ''), lieu_naissance),
    email = case when coalesce(email, '') = '' then coalesce(mail, email) else email end,
    quartier = coalesce(nullif(left(p->>'quartier', 120), ''), quartier),
    maj = now()
  where id = mid;
  return true;
end $$;

-- 3. Demande de compte : même réponse qu'un compte existe ou non, et limite
--    de 3 demandes par heure et par adresse IP (en plus du plafond global).
create table if not exists prive.demandes_compte (ip text not null, cree timestamptz not null default now());
create index if not exists demandes_compte_ip_cree on prive.demandes_compte (ip, cree);
revoke all on prive.demandes_compte from public, anon, authenticated;

create or replace function public.demander_compte(p_email text, p_mdp text, p_nom text)
returns text
language plpgsql security definer
set search_path to 'public', 'prive', 'extensions'
as $$
declare
  e text := lower(trim(p_email));
  uid uuid := gen_random_uuid();
  v_ip text := coalesce(nullif(trim(split_part(coalesce(current_setting('request.headers', true), '{}')::json->>'x-forwarded-for', ',', 1)), ''), 'inconnue');
begin
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(e) > 200 then raise exception 'adresse e-mail invalide'; end if;
  if length(coalesce(p_mdp, '')) < 8 or length(p_mdp) > 72 then raise exception 'mot de passe trop court'; end if;
  delete from prive.demandes_compte where cree < now() - interval '1 day';
  if (select count(*) from prive.demandes_compte where ip = v_ip and cree > now() - interval '1 hour') >= 3 then
    raise exception 'trop de demandes, réessayez plus tard';
  end if;
  insert into prive.demandes_compte (ip) values (v_ip);
  -- Compte existant : on ne le dit pas (pas d'énumération des adresses).
  if exists (select 1 from auth.users where lower(email) = e) then return 'en_attente'; end if;
  if exists (select 1 from prive.proprietaires where email = e) then return 'confirmer_par_email'; end if;
  if (select count(*) from auth.users where created_at > now() - interval '1 hour' and email_confirmed_at is null) >= 30 then
    raise exception 'trop de demandes, réessayez plus tard';
  end if;
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change, email_change_token_current, reauthentication_token)
  values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', e, crypt(p_mdp, gen_salt('bf', 10)),
    '{"provider":"email","providers":["email"]}', jsonb_build_object('nom', left(coalesce(p_nom, ''), 120)),
    now(), now(), '', '', '', '', '', '');
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, created_at, updated_at)
  values (gen_random_uuid(), uid, uid::text, jsonb_build_object('sub', uid::text, 'email', e, 'email_verified', false), 'email', now(), now());
  return 'en_attente';
end $$;

-- 4. Le rôle anonyme n'a plus aucun droit direct sur les tables (seules les
--    fonctions publiques prévues restent appelables). TRUNCATE, REFERENCES et
--    TRIGGER sont aussi retirés aux comptes connectés.
revoke all on all tables in schema public from anon;
revoke truncate, references, trigger on all tables in schema public from authenticated;
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke truncate, references, trigger on tables from authenticated;

-- 5. Les liens de ressources sont vérifiés par la base (http/https uniquement).
alter table public.ressources drop constraint if exists ressources_lien_web;
alter table public.ressources add constraint ressources_lien_web check (lien is null or lien = '' or lien ~* '^https?://');

-- 6. Index des clés étrangères.
create index if not exists evenements_programme_id_idx on public.evenements (programme_id);
create index if not exists inscriptions_membre_id_idx on public.inscriptions (membre_id);
create index if not exists liens_fiche_membre_id_idx on public.liens_fiche (membre_id);
create index if not exists operations_membre_id_idx on public.operations (membre_id);
create index if not exists presences_membre_id_idx on public.presences (membre_id);
create index if not exists profils_membre_id_idx on public.profils (membre_id);
create index if not exists structures_responsable_id_idx on public.structures (responsable_id);

-- 7. Une seule politique par action : les politiques « écrire » (FOR ALL)
--    deviennent INSERT / UPDATE / DELETE ; la lecture reste à « lire_* ».
do $$
declare r record; c text;
begin
  for r in select * from (values
    ('annonces','ecrire_ann'), ('evenements','ecrire_evt'), ('inscriptions','ecrire_insc'),
    ('membres','ecrire_membres'), ('operations','ecrire_ops'), ('presences','ecrire_pres'),
    ('programmes','ecrire_prog'), ('reglages','ecrire_regl'), ('ressources','ecrire_res'),
    ('structures','ecrire_struct')) as t(tbl, pol)
  loop
    select qual into c from pg_policies where schemaname = 'public' and tablename = r.tbl and policyname = r.pol;
    if c is null then continue; end if;
    execute format('drop policy %I on public.%I', r.pol, r.tbl);
    execute format('create policy %I on public.%I for insert to authenticated with check (%s)', r.pol || '_ajout', r.tbl, c);
    execute format('create policy %I on public.%I for update to authenticated using (%s) with check (%s)', r.pol || '_maj', r.tbl, c, c);
    execute format('create policy %I on public.%I for delete to authenticated using (%s)', r.pol || '_suppr', r.tbl, c);
  end loop;
end $$;

drop policy if exists profils_gerer on public.profils;
drop policy if exists profils_nom on public.profils;
create policy profils_maj on public.profils for update to authenticated
  using ((id = (select auth.uid())) or prive.est(array['admin']))
  with check ((id = (select auth.uid())) or prive.est(array['admin']));

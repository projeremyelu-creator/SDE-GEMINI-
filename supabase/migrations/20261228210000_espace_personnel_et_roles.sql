-- SDE Gestion : identité vérifiée, finances réservées et journalisées,
-- présences et parcours privés, bilans personnels, rôle aspirant.

-- 1. Comptes ---------------------------------------------------------------
alter table public.profils drop constraint profils_role_check;
alter table public.profils add constraint profils_role_check
  check (role in ('admin','responsable','tresorier','membre','aspirant','attente'));
alter table public.profils
  add column email_verifie boolean not null default false,
  add column identite_verifiee_le timestamptz,
  add column identite_verifiee_par uuid;
-- Une fiche de membre ne peut être reliée qu'à un seul compte.
create unique index profils_membre_unique on public.profils (membre_id) where membre_id is not null;
drop index if exists public.profils_membre_id_idx;

-- Les comptes propriétaires ont confirmé leur adresse par le lien reçu par e-mail.
update public.profils p set email_verifie = true
  from auth.users u
  where u.id = p.id and u.email_confirmed_at is not null and prive.est_proprietaire(p.id);

create function prive.est_super_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select prive.est(array['admin']) and prive.est_proprietaire(auth.uid())
$$;
-- Finances : Leader et SG/TG propriétaires, ou compte nommé SG / TG par eux.
create function prive.gere_finances() returns boolean
language sql stable security definer set search_path = '' as $$
  select prive.est(array['tresorier']) or prive.est_super_admin()
$$;
revoke all on function prive.est_super_admin(), prive.gere_finances() from public;
grant execute on function prive.est_super_admin(), prive.gere_finances() to authenticated, service_role;

create function public.mes_droits() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('finances', prive.gere_finances(), 'super_admin', prive.est_super_admin())
$$;
revoke all on function public.mes_droits() from public, anon;
grant execute on function public.mes_droits() to authenticated;

create or replace function prive.garde_profil() returns trigger
language plpgsql security definer set search_path to 'public', 'prive' as $$
begin
  if auth.uid() is null then return new; end if;
  if not prive.est(array['admin']) and (
       new.role is distinct from old.role or new.membre_id is distinct from old.membre_id
    or new.email is distinct from old.email or new.email_verifie is distinct from old.email_verifie
    or new.identite_verifiee_le is distinct from old.identite_verifiee_le
    or new.identite_verifiee_par is distinct from old.identite_verifiee_par) then
    raise exception 'modification non autorisée';
  end if;
  if new.role is distinct from old.role then
    if (new.role in ('admin','tresorier') or old.role in ('admin','tresorier')) and not prive.est_super_admin() then
      raise exception 'réservé aux super administrateurs';
    end if;
    if old.role = 'attente' and new.identite_verifiee_le is null then
      raise exception 'identité à vérifier avant validation';
    end if;
  end if;
  return new;
end $$;

create or replace function prive.compte_confirme() returns trigger
language plpgsql security definer set search_path to 'public', 'prive' as $$
begin
  if new.email_confirmed_at is not null and old.email_confirmed_at is null then
    -- Sans utilisateur connecté, la confirmation vient du lien reçu par e-mail.
    if auth.uid() is null then update public.profils set email_verifie = true where id = new.id; end if;
    perform prive.attribuer_role(new.id, new.email);
  end if;
  return new;
end $$;

drop function public.valider_compte(uuid, text, uuid);
create function public.valider_compte(p_id uuid, p_role text, p_membre uuid default null, p_identite_verifiee boolean default false)
returns void language plpgsql security definer set search_path to 'public', 'prive' as $$
declare v_ancien public.profils%rowtype;
begin
  if not prive.est(array['admin']) then raise exception 'réservé aux administrateurs'; end if;
  if p_role not in ('admin','responsable','tresorier','membre','aspirant','attente') then raise exception 'rôle inconnu'; end if;
  if p_id = auth.uid() and p_role <> 'admin' then raise exception 'vous ne pouvez pas retirer votre propre rôle d''administrateur'; end if;
  if prive.est_proprietaire(p_id) and p_role <> 'admin' then raise exception 'compte propriétaire : rôle non modifiable'; end if;
  select * into v_ancien from public.profils where id = p_id for update;
  if not found then raise exception 'compte introuvable'; end if;
  -- L'identité est revérifiée à la validation et à chaque changement de fiche.
  if p_role <> 'attente' and not prive.est_proprietaire(p_id)
     and (v_ancien.role = 'attente' or (p_membre is not null and p_membre is distinct from v_ancien.membre_id))
     and p_identite_verifiee is not true then
    raise exception 'identité à vérifier avant validation';
  end if;
  update public.profils set role = p_role, membre_id = p_membre,
    identite_verifiee_le = case when p_identite_verifiee then now() else identite_verifiee_le end,
    identite_verifiee_par = case when p_identite_verifiee then auth.uid() else identite_verifiee_par end
  where id = p_id;
  if p_role <> 'attente' then
    update auth.users set email_confirmed_at = coalesce(email_confirmed_at, now()) where id = p_id;
  end if;
end $$;
revoke all on function public.valider_compte(uuid, text, uuid, boolean) from public, anon;
grant execute on function public.valider_compte(uuid, text, uuid, boolean) to authenticated;

create or replace function public.supprimer_compte(p_id uuid) returns void
language plpgsql security definer set search_path to 'public', 'prive' as $$
begin
  if not prive.est(array['admin']) then raise exception 'réservé aux administrateurs'; end if;
  if p_id = auth.uid() then raise exception 'impossible de supprimer votre propre compte'; end if;
  if prive.est_proprietaire(p_id) then raise exception 'compte propriétaire : suppression impossible'; end if;
  if exists (select 1 from public.profils where id = p_id and role in ('admin','tresorier')) and not prive.est_super_admin() then
    raise exception 'réservé aux super administrateurs';
  end if;
  delete from auth.users where id = p_id;
end $$;

create or replace function public.mot_de_passe_provisoire(p_id uuid, p_mdp text) returns void
language plpgsql security definer set search_path to 'public', 'prive', 'extensions' as $$
begin
  if not prive.est(array['admin']) then raise exception 'réservé aux administrateurs'; end if;
  if prive.est_proprietaire(p_id) and p_id <> auth.uid() then raise exception 'compte propriétaire : mot de passe non modifiable'; end if;
  if exists (select 1 from public.profils where id = p_id and role in ('admin','tresorier')) and not prive.est_super_admin() then
    raise exception 'réservé aux super administrateurs';
  end if;
  if length(coalesce(p_mdp, '')) < 8 then raise exception 'mot de passe trop court'; end if;
  update auth.users set encrypted_password = crypt(p_mdp, gen_salt('bf', 10)), updated_at = now() where id = p_id;
end $$;

-- 2. Finances ---------------------------------------------------------------
alter policy lire_ops on public.operations using (
  prive.gere_finances()
  or (prive.est(array['admin','responsable','membre']) and membre_id = prive.mon_membre()));
alter policy ecrire_ops_ajout on public.operations with check (prive.gere_finances());
alter policy ecrire_ops_maj on public.operations using (prive.gere_finances()) with check (prive.gere_finances());
alter policy ecrire_ops_suppr on public.operations using (prive.gere_finances());

create table prive.journal_operations (
  id bigint generated always as identity primary key,
  operation_id uuid not null,
  action text not null check (action in ('INSERT','UPDATE','DELETE')),
  auteur uuid,
  auteur_nom text,
  fait_le timestamptz not null default now(),
  avant jsonb,
  apres jsonb
);
alter table prive.journal_operations enable row level security;
create index journal_operations_date_idx on prive.journal_operations (fait_le desc);

create function prive.signer_operation() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then new.cree_par := coalesce(auth.uid(), new.cree_par);
  else new.cree_par := old.cree_par; new.cree := old.cree; end if;
  return new;
end $$;
create function prive.journaliser_operation() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into prive.journal_operations (operation_id, action, auteur, auteur_nom, avant, apres)
  values (
    case when tg_op = 'DELETE' then old.id else new.id end, tg_op, auth.uid(),
    (select coalesce(nullif(nom, ''), email) from public.profils where id = auth.uid()),
    case when tg_op <> 'INSERT' then to_jsonb(old) end,
    case when tg_op <> 'DELETE' then to_jsonb(new) end);
  return null;
end $$;
revoke all on function prive.signer_operation(), prive.journaliser_operation() from public;
create trigger signer_operation before insert or update on public.operations
  for each row execute function prive.signer_operation();
create trigger journaliser_operation after insert or update or delete on public.operations
  for each row execute function prive.journaliser_operation();

create function public.lire_journal_operations(p_limite integer default 100)
returns table (id bigint, action text, auteur_nom text, fait_le timestamptz, avant jsonb, apres jsonb)
language sql stable security definer set search_path = '' as $$
  select j.id, j.action, j.auteur_nom, j.fait_le, j.avant, j.apres
  from prive.journal_operations j where prive.gere_finances()
  order by j.id desc limit least(greatest(coalesce(p_limite, 100), 1), 500)
$$;
revoke all on function public.lire_journal_operations(integer) from public, anon;
grant execute on function public.lire_journal_operations(integer) to authenticated;

update public.reglages set valeur = jsonb_set(valeur, '{entrees}',
  '["Cotisation","Cotisation exceptionnelle","Don spécial","Offrande","Dîme","Don","Vente","Autre entrée"]'::jsonb)
  where cle = 'finances' and not (valeur->'entrees') ? 'Don spécial';

-- 3. Présences et parcours privés ---------------------------------------------
alter policy lire_pres on public.presences using (
  prive.est(array['admin','responsable'])
  or (prive.est(array['tresorier','membre','aspirant']) and membre_id = prive.mon_membre()));
alter policy lire_insc on public.inscriptions using (
  prive.est(array['admin','responsable'])
  or (prive.est(array['tresorier','membre','aspirant']) and membre_id = prive.mon_membre()));

-- 4. Aspirants : espace réduit ----------------------------------------------------
alter table public.evenements add column aspirants boolean not null default true;
alter table public.annonces add column aspirants boolean not null default true;
alter policy lire_evt on public.evenements using (
  prive.est(array['admin','responsable','tresorier','membre']) or (prive.est(array['aspirant']) and aspirants));
alter policy lire_ann on public.annonces using (
  prive.est(array['admin','responsable','tresorier','membre']) or (prive.est(array['aspirant']) and aspirants));
alter policy lire_prog on public.programmes using (prive.est(array['admin','responsable','tresorier','membre','aspirant']));
alter policy lire_regl on public.reglages using (
  prive.est(array['admin','responsable','tresorier','membre']) or (prive.est(array['aspirant']) and cle = 'mouvement'));
alter policy lire_membres on public.membres using (
  prive.est(array['admin','responsable'])
  or (prive.est(array['tresorier','membre','aspirant']) and id = prive.mon_membre()));
alter policy avatar_profil_ecrire on storage.objects with check (
  bucket_id = 'avatars-profil' and prive.est(array['admin','responsable','tresorier','membre','aspirant'])
  and (storage.foldername(name))[1] = (select auth.uid())::text);
alter policy avatar_profil_lire on storage.objects using (
  bucket_id = 'avatars-profil' and prive.est(array['admin','responsable','tresorier','membre','aspirant'])
  and (storage.foldername(name))[1] = (select auth.uid())::text);
alter policy avatar_profil_supprimer on storage.objects using (
  bucket_id = 'avatars-profil' and prive.est(array['admin','responsable','tresorier','membre','aspirant'])
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and not exists (select 1 from public.profils p where p.id = (select auth.uid()) and p.photo_profil = objects.name));

-- Totaux de présents, sans aucun nom.
create function public.compte_presences() returns table (evenement_id uuid, n bigint)
language sql stable security definer set search_path = '' as $$
  select p.evenement_id, count(*) from public.presences p
  join public.evenements e on e.id = p.evenement_id
  where prive.est(array['admin','responsable','tresorier','membre']) or (prive.est(array['aspirant']) and e.aspirants)
  group by p.evenement_id
$$;
revoke all on function public.compte_presences() from public, anon;
grant execute on function public.compte_presences() to authenticated;

-- 5. Bilans personnels : lisibles par leur auteur seulement -------------------------
create table public.bilans_personnels (
  compte uuid not null default auth.uid() references auth.users (id) on delete cascade,
  semaine date not null check (extract(isodow from semaine) = 1),
  spirituel smallint check (spirituel between 1 and 5),
  physique smallint check (physique between 1 and 5),
  mental smallint check (mental between 1 and 5),
  academique smallint check (academique between 1 and 5),
  financier smallint check (financier between 1 and 5),
  note text check (length(note) <= 1000),
  maj timestamptz not null default now(),
  primary key (compte, semaine),
  check (num_nonnulls(spirituel, physique, mental, academique, financier) > 0)
);
alter table public.bilans_personnels enable row level security;
revoke all on public.bilans_personnels from anon, authenticated;
grant select, insert, update, delete on public.bilans_personnels to authenticated;
create policy mon_bilan_lire on public.bilans_personnels for select to authenticated
  using (compte = (select auth.uid()));
create policy mon_bilan_ajouter on public.bilans_personnels for insert to authenticated
  with check (compte = (select auth.uid()) and prive.est(array['admin','responsable','tresorier','membre','aspirant']));
create policy mon_bilan_modifier on public.bilans_personnels for update to authenticated
  using (compte = (select auth.uid())) with check (compte = (select auth.uid()));
create policy mon_bilan_effacer on public.bilans_personnels for delete to authenticated
  using (compte = (select auth.uid()));

-- Reconciliation of two approved V12 releases; preserve production journal shape and identity guard.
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
  if new.finance_autorisee is distinct from old.finance_autorisee and not prive.est_super_admin() then raise exception 'réservé aux super administrateurs'; end if;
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

create or replace function prive.journaliser_operation() returns trigger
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

drop trigger if exists journaliser_operations on public.operations;
alter policy lire_ops on public.operations using (
  prive.gere_finances()
  or (prive.est(array['admin','responsable','membre']) and membre_id = prive.mon_membre()));
alter policy ecrire_ops_ajout on public.operations with check (prive.gere_finances());
alter policy ecrire_ops_maj on public.operations using (prive.gere_finances()) with check (prive.gere_finances());
alter policy ecrire_ops_suppr on public.operations using (prive.gere_finances());

alter policy lire_pres on public.presences using (
  prive.est(array['admin','responsable'])
  or (prive.est(array['tresorier','membre','aspirant']) and membre_id = prive.mon_membre()));
alter policy lire_insc on public.inscriptions using (
  prive.est(array['admin','responsable'])
  or (prive.est(array['tresorier','membre','aspirant']) and membre_id = prive.mon_membre()));


create or replace function prive.peut_finances() returns boolean language sql stable security definer set search_path='' as $$ select prive.gere_finances() $$;
-- Both versions must support the explicit aspirant role; data stays owner-only.
alter policy journal_lire on public.journal_personnel using(compte=(select auth.uid()) and prive.est(array['admin','responsable','tresorier','membre','aspirant']));
alter policy journal_ajouter on public.journal_personnel with check(compte=(select auth.uid()) and jour<=current_date and prive.est(array['admin','responsable','tresorier','membre','aspirant']));
alter policy assistance_lire on public.demandes_assistance using((compte=(select auth.uid()) and membre_id=prive.mon_membre() and prive.est(array['admin','responsable','tresorier','membre','aspirant'])) or prive.gere_finances());
alter policy assistance_creer on public.demandes_assistance with check(compte=(select auth.uid()) and membre_id=prive.mon_membre() and prive.est(array['admin','responsable','tresorier','membre','aspirant']) and statut='À examiner' and decision_le is null and decision_par is null);
alter policy assistance_decider on public.demandes_assistance using(prive.gere_finances()) with check(prive.gere_finances());
create or replace function public.lire_repertoire_sde()
returns setof jsonb language sql stable security definer set search_path = ''
as $$
  select case
    when prive.est(array['admin','responsable']) or m.id = prive.mon_membre()
      then to_jsonb(m)
    else jsonb_build_object(
      'id', m.id, 'nom', m.nom, 'prenoms', m.prenoms, 'actif', m.actif,
      'statut', m.statut, 'fonction', m.fonction, 'anniv', m.anniv,
      'implantation', m.implantation, 'pole', m.pole, 'photo', m.photo,
      'telephone', case when prive.peut_finances() then m.telephone else null end,
      'date_validation_recrue', case when prive.peut_finances() then m.date_validation_recrue else null end
    )
  end
  from public.membres m
  where prive.est(array['admin','responsable','tresorier','membre'])
    and (m.actif is distinct from false or m.id = prive.mon_membre()
      or prive.est(array['admin','responsable']))
    and ((prive.mon_membre() is not null and not prive.est_aspirant()) or m.id=prive.mon_membre() or prive.est(array['admin','responsable','tresorier']) or prive.peut_finances())
  order by m.nom,m.prenoms;
$$;
revoke execute on function public.lire_repertoire_sde() from public, anon;
grant execute on function public.lire_repertoire_sde() to authenticated;


create or replace function prive.gere_finances() returns boolean
language sql stable security definer set search_path = '' as $$
  select (prive.est(array['tresorier']) or prive.est_super_admin())
  and (not exists(select 1 from auth.mfa_factors f where f.user_id=(select auth.uid()) and f.status='verified')
       or coalesce((select auth.jwt()->>'aal'),'')='aal2')
$$;
create or replace function prive.garde_role_recrue() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is not null and old.role='aspirant' and new.role not in ('aspirant','attente') then
    if not exists(select 1 from public.membres m where m.id=new.membre_id and m.date_validation_recrue is not null and lower(coalesce(m.statut,'')) not like 'aspirant%') then
      raise exception 'Validation de la nouvelle recrue par le comité requise.';
    end if;
  end if;
  return new;
end $$;
revoke all on function prive.garde_role_recrue() from public,anon,authenticated;
drop trigger if exists garde_role_recrue on public.profils;
create trigger garde_role_recrue before update of role on public.profils for each row execute function prive.garde_role_recrue();

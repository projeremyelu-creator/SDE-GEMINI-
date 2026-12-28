-- Prérequis : la migration admission a ajouté membres.date_validation_recrue.
-- Mandats d'écriture financière : seuls les administrateurs ou trésoriers
-- existants et les titulaires d'un mandat explicitement attribué par un admin.
alter table public.profils add column if not exists finance_autorisee boolean not null default false;

create or replace function prive.garde_profil()
returns trigger language plpgsql security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then return new; end if;
  if not coalesce(prive.est(array['admin']),false) and (
    new.role is distinct from old.role or new.membre_id is distinct from old.membre_id
    or new.email is distinct from old.email or new.finance_autorisee is distinct from old.finance_autorisee
  ) then raise exception 'modification non autorisée'; end if;
  if new.role = 'attente' then new.finance_autorisee := false; end if;
  return new;
end $$;

create or replace function prive.peut_finances()
returns boolean language sql stable security definer set search_path=''
as $$
  select coalesce((select (p.role in ('admin','tresorier') or
     (p.role in ('responsable','membre') and p.finance_autorisee))
    from public.profils p where p.id = (select auth.uid())),false)
    and (not exists(select 1 from auth.mfa_factors f where f.user_id=(select auth.uid()) and f.status='verified')
      or coalesce((select auth.jwt()->>'aal'),'')='aal2')
$$;
revoke all on function prive.peut_finances() from public, anon;
grant execute on function prive.peut_finances() to authenticated;

alter policy ecrire_ops_ajout on public.operations with check (prive.peut_finances());
alter policy ecrire_ops_maj on public.operations using (prive.peut_finances()) with check (prive.peut_finances());
alter policy ecrire_ops_suppr on public.operations using (prive.peut_finances());
alter policy lire_ops on public.operations using (
  prive.peut_finances() or
  (prive.est(array['responsable','membre']) and membre_id = prive.mon_membre())
);

-- Les titulaires de mandat ne reçoivent pas l'intégralité des fiches;
-- seulement le téléphone et la date de validation nécessaires aux finances.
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

-- Journal privé append-only, conservé même si l'opération est supprimée.
create table if not exists prive.journal_operations (
 id bigint generated always as identity primary key,
 operation_id uuid not null,
 action text not null check(action in ('INSERT','UPDATE','DELETE')),
 acteur uuid,
 date_action timestamptz not null default now(),
 avant jsonb,
 apres jsonb
);
alter table prive.journal_operations enable row level security;
revoke all on prive.journal_operations from public, anon, authenticated;
create or replace function prive.journaliser_operation()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    insert into prive.journal_operations(operation_id,action,acteur,avant)
    values(old.id,tg_op,auth.uid(),to_jsonb(old));
    return old;
  elsif tg_op = 'INSERT' then
    insert into prive.journal_operations(operation_id,action,acteur,apres)
    values(new.id,tg_op,auth.uid(),to_jsonb(new));
  else
    insert into prive.journal_operations(operation_id,action,acteur,avant,apres)
    values(new.id,tg_op,auth.uid(),to_jsonb(old),to_jsonb(new));
  end if;
  return new;
end $$;
revoke execute on function prive.journaliser_operation() from public, anon, authenticated;
drop trigger if exists journaliser_operations on public.operations;
create trigger journaliser_operations after insert or update or delete on public.operations
for each row execute function prive.journaliser_operation();

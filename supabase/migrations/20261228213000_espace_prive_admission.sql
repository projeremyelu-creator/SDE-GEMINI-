-- Migration additive : aucune fiche existante n'est reclassée.
alter table public.membres add column if not exists admission_debut date,
  add column if not exists participation_validee boolean not null default false,
  add column if not exists formation_base_validee boolean not null default false,
  add column if not exists entretien_comite date,
  add column if not exists date_validation_recrue date;
create or replace function prive.est_aspirant() returns boolean language sql stable security definer set search_path = ''
as $$
select coalesce((select lower(coalesce(statut,'')) like 'aspirant%' from public.membres where id=prive.mon_membre()),false);
$$;
revoke all on function prive.est_aspirant() from public,anon;
grant execute on function prive.est_aspirant() to authenticated;

create or replace function prive.garde_admission() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op='INSERT' then
    if auth.uid() is not null and (new.date_validation_recrue is not null or new.admission_debut is not null or new.entretien_comite is not null or new.participation_validee or new.formation_base_validee or lower(coalesce(new.statut,''))='nouvelle recrue') then
      raise exception 'Enregistrer d’abord une fiche aspirant puis confirmer son parcours.' using errcode='42501';
    end if;
    return new;
  end if;
  if (row(new.admission_debut,new.participation_validee,new.formation_base_validee,new.entretien_comite,new.date_validation_recrue)
      is distinct from row(old.admission_debut,old.participation_validee,old.formation_base_validee,old.entretien_comite,old.date_validation_recrue)
      or (lower(coalesce(old.statut,'')) like 'aspirant%' and lower(coalesce(new.statut,'')) not like 'aspirant%')
      or (lower(coalesce(new.statut,''))='nouvelle recrue' and new.statut is distinct from old.statut))
    and auth.uid() is not null and not prive.est(array['admin']) then
    raise exception 'Validation du comité réservée à l’administrateur habilité.' using errcode='42501';
  end if;
  if new.date_validation_recrue is distinct from old.date_validation_recrue and new.date_validation_recrue > current_date then
    raise exception 'La validation ne peut pas être future.';
  end if;
  if (lower(coalesce(old.statut,'')) like 'aspirant%' and lower(coalesce(new.statut,'')) not like 'aspirant%')
     or (lower(coalesce(new.statut,''))='nouvelle recrue' and new.statut is distinct from old.statut) then
    if new.date_validation_recrue is null or new.admission_debut is null or not new.participation_validee or not new.formation_base_validee
       or new.entretien_comite is null or new.date_validation_recrue < (new.admission_debut + interval '4 months')::date
       or new.entretien_comite < (new.admission_debut + interval '4 months')::date or new.entretien_comite > new.date_validation_recrue then
      raise exception 'Quatre mois, participation, formation et entretien validés requis.';
    end if;
    if lower(coalesce(old.statut,'')) like 'aspirant%' and lower(coalesce(new.statut,'')) <> 'nouvelle recrue' then
      raise exception 'Le passage initial se fait au statut Nouvelle recrue.';
    end if;
  end if;
  if new.date_validation_recrue is distinct from old.date_validation_recrue and lower(coalesce(new.statut,'')) like 'aspirant%' and new.date_validation_recrue is not null then
    raise exception 'Un aspirant ne peut pas avoir de date de validation recrue.';
  end if;
  return new;
end; $$;
revoke all on function prive.garde_admission() from public,anon,authenticated;
drop trigger if exists garde_admission on public.membres;
create trigger garde_admission before insert or update on public.membres for each row execute function prive.garde_admission();

-- L'historique de bien-être appartient exclusivement au compte qui le renseigne.
create table if not exists public.journal_personnel (
 id uuid primary key default gen_random_uuid(),
 compte uuid not null default auth.uid() references auth.users(id) on delete cascade,
 jour date not null default current_date,
 spirituel smallint check (spirituel between 1 and 5),
 physique smallint check (physique between 1 and 5),
 mental smallint check (mental between 1 and 5),
 academique smallint check (academique between 1 and 5),
 cree timestamptz not null default now(),
 constraint journal_une_dimension check (num_nonnulls(spirituel,physique,mental,academique)>0)
);
alter table public.journal_personnel enable row level security;
revoke all on public.journal_personnel from public,anon,authenticated;
grant select,insert,delete on public.journal_personnel to authenticated;
create policy journal_lire on public.journal_personnel for select to authenticated using (compte=(select auth.uid()) and prive.est(array['admin','responsable','tresorier','membre']));
create policy journal_ajouter on public.journal_personnel for insert to authenticated with check (compte=(select auth.uid()) and jour<=current_date and prive.est(array['admin','responsable','tresorier','membre']));
create policy journal_supprimer on public.journal_personnel for delete to authenticated using (compte=(select auth.uid()));
create index journal_compte_date on public.journal_personnel(compte,jour desc);

-- Les membres ne voient plus les pointages ou inscriptions individuels d'autrui.
alter policy lire_pres on public.presences using (prive.est(array['admin','responsable']) or (prive.est(array['tresorier','membre']) and membre_id=prive.mon_membre()));
alter policy lire_insc on public.inscriptions using (prive.est(array['admin','responsable']) or (prive.est(array['tresorier','membre']) and membre_id=prive.mon_membre()));
create or replace function public.lire_seances_pointees_sde() returns table(evenement_id uuid)
language sql stable security definer set search_path='' as $$
select distinct p.evenement_id from public.presences p join public.evenements e on e.id=p.evenement_id
where e.date<=current_date and prive.est(array['admin','responsable','tresorier','membre']);
$$;
revoke all on function public.lire_seances_pointees_sde() from public,anon;
grant execute on function public.lire_seances_pointees_sde() to authenticated;
-- Un aspirant lié à son compte accède à sa seule fiche ; les responsables gardent leur répertoire.
create or replace function public.lire_repertoire_sde() returns setof jsonb language sql stable security definer set search_path='' as $$
select case when prive.est(array['admin','responsable']) or m.id=prive.mon_membre() then to_jsonb(m)
else jsonb_build_object('id',m.id,'nom',m.nom,'prenoms',m.prenoms,'actif',m.actif,'statut',m.statut,'fonction',m.fonction,'anniv',m.anniv,'implantation',m.implantation,'pole',m.pole,'photo',m.photo,'telephone',case when prive.est(array['tresorier']) then m.telephone else null end) end
from public.membres m where prive.est(array['admin','responsable','tresorier','membre'])
and (m.actif is distinct from false or m.id=prive.mon_membre() or prive.est(array['admin','responsable']))
and (not prive.est_aspirant() or m.id=prive.mon_membre() or prive.est(array['admin','responsable','tresorier']))
order by m.nom,m.prenoms;
$$;

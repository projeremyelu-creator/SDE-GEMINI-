-- Demandes d'assistance distinctes de la comptabilité. Aucun versement automatique.
create table public.demandes_assistance (
  id uuid primary key default gen_random_uuid(),
  membre_id uuid not null references public.membres(id),
  compte uuid not null default auth.uid() references auth.users(id) on delete cascade,
  type text not null check(type in ('Mariage','Naissance','Décès du conjoint','Décès d’un ascendant','Décès d’un descendant')),
  date_evenement date not null,
  montant_indicatif integer generated always as (case when type='Mariage' then 50000 else 30000 end) stored,
  statut text not null default 'À examiner' check(statut in ('À examiner','En cours','Acceptée','Refusée','Annulée')),
  decision_le timestamptz,
  decision_par uuid,
  cree timestamptz not null default now()
);
alter table public.demandes_assistance enable row level security;
revoke all on public.demandes_assistance from public,anon,authenticated;
grant select,insert on public.demandes_assistance to authenticated;
grant update(statut,decision_le,decision_par) on public.demandes_assistance to authenticated;
create policy assistance_lire on public.demandes_assistance for select to authenticated using (
  (compte=(select auth.uid()) and membre_id=prive.mon_membre() and prive.est(array['admin','responsable','tresorier','membre']))
  or prive.peut_finances()
);
create policy assistance_creer on public.demandes_assistance for insert to authenticated with check (
  compte=(select auth.uid()) and membre_id=prive.mon_membre() and prive.est(array['admin','responsable','tresorier','membre'])
  and statut='À examiner' and decision_le is null and decision_par is null
);
create policy assistance_decider on public.demandes_assistance for update to authenticated using(prive.peut_finances()) with check(prive.peut_finances());
create or replace function prive.garde_assistance() returns trigger language plpgsql set search_path='' as $$
begin
  if tg_op='UPDATE' then
    new.decision_par=auth.uid();
    new.decision_le=now();
  end if;
  return new;
end; $$;
revoke all on function prive.garde_assistance() from public,anon,authenticated;
create trigger garde_assistance before update on public.demandes_assistance for each row execute function prive.garde_assistance();

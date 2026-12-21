-- Déploiement compatible avec la version web précédente.
alter table public.operations add column if not exists devise text;
alter table public.operations alter column devise set default 'XOF';
alter table public.operations add constraint operations_devise_valide
  check (devise in ('XOF', 'EUR', 'USD', 'CAD'));
alter table public.operations add constraint operations_cotisation_xof
  check (categorie <> 'Cotisation' or devise is null or
    (devise = 'XOF' and sens = 'entree' and membre_id is not null and mois is not null)) not valid;

-- Une opération ancienne sans devise doit être confirmée par le trésorier.
update public.reglages
set valeur = jsonb_set(valeur, '{devise}', '"XOF"'::jsonb)
where cle = 'finances' and valeur->>'devise' = 'FCFA / Euro / Dollars USA / Dollars CAN';

create function public.enregistrer_pointage(
  p_evenement uuid, p_membres uuid[], p_visiteurs integer
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if prive.est(array['admin','responsable']) is not true then
    raise insufficient_privilege using message = 'Le pointage est réservé aux responsables.';
  end if;
  if p_visiteurs is null or p_visiteurs < 0 then
    raise check_violation using message = 'Le nombre de visiteurs doit être positif ou nul.';
  end if;

  update public.evenements set visiteurs = p_visiteurs where id = p_evenement;
  if not found then
    raise no_data_found using message = 'Événement introuvable.';
  end if;

  delete from public.presences where evenement_id = p_evenement;
  insert into public.presences (evenement_id, membre_id)
  select p_evenement, membre_id
  from (select distinct unnest(p_membres) as membre_id) membres
  where membre_id is not null;
end;
$$;
revoke execute on function public.enregistrer_pointage(uuid, uuid[], integer) from public, anon;
grant execute on function public.enregistrer_pointage(uuid, uuid[], integer) to authenticated;

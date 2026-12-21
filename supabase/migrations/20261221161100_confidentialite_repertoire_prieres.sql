-- Répertoire de consultation. Les membres gardent accès à leur propre fiche.
create function public.lire_repertoire_sde()
returns setof jsonb
language sql stable security definer set search_path = ''
as $$
  select case
    when prive.est(array['admin','responsable']) or m.id = prive.mon_membre()
      then to_jsonb(m)
    else jsonb_build_object(
      'id', m.id, 'nom', m.nom, 'prenoms', m.prenoms, 'actif', m.actif,
      'statut', m.statut, 'fonction', m.fonction, 'anniv', m.anniv,
      'implantation', m.implantation, 'pole', m.pole, 'photo', m.photo,
      'telephone', case when prive.est(array['tresorier']) then m.telephone else null end
    )
  end
  from public.membres m
  where prive.est(array['admin','responsable','tresorier','membre'])
    and (m.actif is distinct from false or m.id = prive.mon_membre()
      or prive.est(array['admin','responsable']))
  order by m.nom, m.prenoms;
$$;
revoke execute on function public.lire_repertoire_sde() from public, anon;
grant execute on function public.lire_repertoire_sde() to authenticated;

-- Le nom d’auteur volontairement affiché reste visible. Le compte technique
-- apparaît seulement dans sa propre ligne pour autoriser la gestion du sujet.
create function public.lire_prieres_sde()
returns setof jsonb
language sql stable security definer set search_path = ''
as $$
  select (to_jsonb(p) - 'auteur') ||
    case when p.auteur = (select auth.uid())
      then jsonb_build_object('auteur', p.auteur)
      else '{}'::jsonb end
  from public.prieres p
  where prive.est(array['admin','responsable','tresorier','membre'])
  order by p.cree desc;
$$;
revoke execute on function public.lire_prieres_sde() from public, anon;
grant execute on function public.lire_prieres_sde() to authenticated;

alter policy lire_membres on public.membres using (
  prive.est(array['admin','responsable']) or (
    prive.est(array['tresorier','membre']) and id = prive.mon_membre()
  )
);

alter policy lire_prieres on public.prieres using (
  prive.est(array['admin','responsable']) or (
    prive.est(array['tresorier','membre']) and auteur = (select auth.uid())
  )
);

alter policy lire_ops on public.operations using (
  prive.est(array['admin','tresorier']) or (
    prive.est(array['responsable','membre']) and membre_id = prive.mon_membre()
  )
);

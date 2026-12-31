-- V16 : Mon espace. Objectifs et carnet privés, fiche modifiable par son titulaire.

/* ---------- Objectifs : lisibles et modifiables par leur auteur seulement ---------- */
create table public.objectifs_personnels (
  id uuid primary key default gen_random_uuid(),
  compte uuid not null default auth.uid() references auth.users on delete cascade,
  titre text not null check (length(trim(titre)) between 1 and 120),
  domaine text not null check (domaine in ('spirituel','physique','mental','academique','financier')),
  cible integer not null default 1 check (cible between 1 and 100000),
  fait integer not null default 0 check (fait between 0 and 100000),
  unite text check (length(unite) <= 30),
  echeance date,
  termine_le date,
  cree timestamptz not null default now()
);
create index objectifs_personnels_compte_idx on public.objectifs_personnels (compte);

/* ---------- Carnet : même règle ---------- */
create table public.carnet_personnel (
  id uuid primary key default gen_random_uuid(),
  compte uuid not null default auth.uid() references auth.users on delete cascade,
  type text not null default 'Note' check (type in ('Méditation','Prière','Témoignage','Décision','Note')),
  titre text check (length(titre) <= 120),
  reference text check (length(reference) <= 80),
  texte text not null check (length(trim(texte)) between 1 and 5000),
  jour date not null default current_date,
  epingle boolean not null default false,
  exaucee_le date,
  cree timestamptz not null default now()
);
create index carnet_personnel_compte_idx on public.carnet_personnel (compte, jour desc);

do $$ declare t text; begin
  foreach t in array array['objectifs_personnels','carnet_personnel'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy %I on public.%I for select to authenticated using (compte = (select auth.uid()))', t || '_lire', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (compte = (select auth.uid()) and prive.est(array[''admin'',''responsable'',''tresorier'',''membre'',''aspirant'']))', t || '_ajouter', t);
    execute format('create policy %I on public.%I for update to authenticated using (compte = (select auth.uid())) with check (compte = (select auth.uid()))', t || '_modifier', t);
    execute format('create policy %I on public.%I for delete to authenticated using (compte = (select auth.uid()))', t || '_effacer', t);
  end loop;
end $$;

/* ---------- Ma fiche : seules les coordonnées et l'état civil, jamais le statut, le matricule, la fonction ni les validations ---------- */
create function public.modifier_ma_fiche(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare mid uuid := prive.mon_membre(); a text; y int; mail text; ancien text;
begin
  if mid is null or not prive.est(array['admin','responsable','tresorier','membre','aspirant']) then raise exception 'Action non autorisée'; end if;
  a := nullif(p->>'anniv', '');
  if a is not null then
    if a !~ '^\d{2}-\d{2}$' then raise exception 'date invalide'; end if;
    perform make_date(2024, left(a, 2)::int, right(a, 2)::int);
  end if;
  y := nullif(p->>'annee', '')::int;
  if y is not null and (y < 1900 or y > extract(year from now())::int) then raise exception 'année invalide'; end if;
  mail := lower(nullif(trim(p->>'email'), ''));
  select lower(email) into ancien from public.membres where id = mid;
  if mail is distinct from ancien and mail is not null then
    if length(mail) > 120 or mail !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'adresse e-mail invalide'; end if;
    -- Une adresse déjà rattachée à une autre personne ne peut pas être reprise.
    if exists (select 1 from public.membres where lower(email) = mail and id <> mid)
       or exists (select 1 from public.profils where lower(email) = mail and id <> auth.uid())
       or exists (select 1 from prive.proprietaires where lower(email) = mail and not prive.est_proprietaire(auth.uid())) then
      raise exception 'cette adresse ne peut pas être utilisée';
    end if;
  end if;
  update public.membres set
    telephone = nullif(trim(left(p->>'telephone', 30)), ''), email = mail,
    quartier = nullif(trim(left(p->>'quartier', 120)), ''), eglise = nullif(trim(left(p->>'eglise', 120)), ''),
    lieu_naissance = nullif(trim(left(p->>'lieu_naissance', 120)), ''),
    anniv = a, annee = y, sexe = case when p->>'sexe' in ('Homme','Femme') then p->>'sexe' end,
    maj = now(), maj_par = auth.uid()
  where id = mid;
end $$;
revoke all on function public.modifier_ma_fiche(jsonb) from public, anon;
grant execute on function public.modifier_ma_fiche(jsonb) to authenticated;

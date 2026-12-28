-- Source: https://mouvement-sde.org/programmes (consultée le 28 décembre 2026)
-- Horaires et intervenants ALPHA 12 : livret définitif p. 8, calendrier confirmé GMT.
-- Ne pas inventer de dates pour les autres programmes. Ne modifier aucun pointage.
do $$
declare
  alpha_id uuid;
  alpha_count int;
  catalogue record;
  seance record;
  deja int;
begin
  lock table public.programmes, public.evenements in share row exclusive mode;
  select count(*) into alpha_count from public.programmes
    where regexp_replace(lower(nom), '[^a-z0-9]', '', 'g') in ('alpha12','aleph12');
  if alpha_count <> 1 then
    raise exception 'Le programme ALPHA 12 existant doit être identifié sans ambiguïté (% trouvé(s)).', alpha_count;
  end if;
  select id into alpha_id from public.programmes
    where regexp_replace(lower(nom), '[^a-z0-9]', '', 'g') in ('alpha12','aleph12');
  for catalogue in
    select * from (values
      ('Actions sociales et humanitaires','Soutien aux veuves et aux orphelins.',array['actions sociales et humanitaires','actions humanitaires','actions sociales']),
      ('Séminaires de Connaissances Spirituelles Christocentriques','Des enseignements centrés sur Christ pour grandir dans la connaissance de la Parole.',array['séminaires de connaissances spirituelles christocentriques']),
      ('Traversée Prophétique Mensuelle','Chaque mois, un temps de prière et de consécration.',array['traversée prophétique mensuelle','tpm']),
      ('Traversée Prophétique Annuelle','Passer d’une année à l’autre dans la prière et la foi.',array['traversée prophétique annuelle','tpa']),
      ('Chambre Haute','Persévérer ensemble dans la prière et l’intercession.',array['chambre haute']),
      ('Holy Brunch','Une sortie détente pour échanger et débattre.',array['holy brunch']),
      ('Holy Talk','Une causerie-débat christocentrique en ligne.',array['holy talk']),
      ('Arbre de Noël','Un temps de joie et de partage pour les enfants.',array['arbre de noël']),
      ('Les Awards des Soldats','Honorer ceux qui servent et se féliciter les uns les autres.',array['les awards des soldats','awards des soldats','soldier''s award']),
      ('Oméga 12','Douze jours de jeûne et de prière pour fermer l’année.',array['oméga 12','omega 12']),
      ('Holy Day','Rencontres fraternelles autour de la Parole.',array['holy day'])
    ) as v(nom,description,alias)
  loop
    if not exists(select 1 from public.programmes p where lower(trim(p.nom)) = any(catalogue.alias)) then
      insert into public.programmes(nom,description,actif)
        values(catalogue.nom,catalogue.description || ' Date à confirmer. Source : https://mouvement-sde.org/programmes',true);
    end if;
  end loop;
  for seance in
    select * from (values
      ('2027-01-04'::date,'20:00'::time,'21:30'::time,'Soirée','Jérémy G'),
      ('2027-01-05','04:30','05:30','Matinale','Anabelle K'),
      ('2027-01-05','20:00','21:30','Soirée','Amy G'),
      ('2027-01-06','04:30','05:30','Matinale','Samuel L'),
      ('2027-01-06','20:00','21:30','Soirée','Danielle M'),
      ('2027-01-07','04:30','05:30','Matinale','Laurel L'),
      ('2027-01-07','20:00','21:30','Soirée','Aubin AKA'),
      ('2027-01-08','04:30','05:30','Matinale','Victoire G'),
      ('2027-01-08','20:00','21:30','Soirée','Prophète Ra’a Elidad'),
      ('2027-01-11','04:30','05:30','Matinale','Olivier'),
      ('2027-01-11','20:00','21:30','Soirée','Isidore K'),
      ('2027-01-12','04:30','05:30','Matinale','Danielle M'),
      ('2027-01-12','20:00','21:30','Soirée','Anabelle K'),
      ('2027-01-13','04:30','05:30','Matinale','Esther BERTÉ'),
      ('2027-01-13','20:00','21:30','Soirée','Samuel L'),
      ('2027-01-14','04:30','05:30','Matinale','Olivier'),
      ('2027-01-14','20:00','21:30','Soirée','Laurel L'),
      ('2027-01-15','04:30','05:30','Matinale','Victoire G'),
      ('2027-01-15','20:00','21:30','Soirée','Jérémy G')
    ) as v(jour,debut,fin,creneau,intervenant)
  loop
    select count(*) into deja from public.evenements e
      where e.programme_id=alpha_id and e.date=seance.jour and e.heure=seance.debut;
    if deja > 1 then raise exception 'Créneau ALPHA 12 déjà dupliqué : % %',seance.jour,seance.debut; end if;
    if exists(select 1 from public.evenements e where e.programme_id is distinct from alpha_id
          and e.date=seance.jour and e.heure=seance.debut
          and lower(e.titre) ~ '(alpha|aleph)[[:space:]]*12') then
      raise exception 'Séance ALPHA 12 non rattachée ou mal rattachée : % %',seance.jour,seance.debut;
    end if;
    if deja=1 then
      update public.evenements e set description=e.description || ' · Intervenant prévu : ' || seance.intervenant,
        lieu=case when e.lieu='En ligne, sur Google Meet' then 'Google Meet https://meet.google.com/pzz-wpgw-jba' else e.lieu end
      where e.programme_id=alpha_id and e.date=seance.jour and e.heure=seance.debut and e.fin=seance.fin
        and e.description='Heure d''Abidjan (GMT). Thème 2027 : « La Présence de Dieu » (Exode 33.14).'
        and e.lieu='En ligne, sur Google Meet';
    end if;
    if deja=1 and exists(select 1 from public.evenements e where e.programme_id=alpha_id and e.date=seance.jour
          and e.heure=seance.debut and (e.fin is distinct from seance.fin or e.description is null
          or position(seance.intervenant in e.description)=0)) then
      raise exception 'Créneau existant divergent : % %',seance.jour,seance.debut;
    end if;
    if deja=0 then
      insert into public.evenements(titre,date,heure,fin,lieu,type,description,programme_id)
      values ('ALPHA 12 · '||seance.creneau,seance.jour,seance.debut,seance.fin,
      'Google Meet https://meet.google.com/pzz-wpgw-jba','Prière et intercession',
      'Intervenant prévu : '||seance.intervenant||' · La Présence de DIEU (Exode 33:14). Horaire d’Abidjan (GMT).',alpha_id);
    end if;
  end loop;
end $$;

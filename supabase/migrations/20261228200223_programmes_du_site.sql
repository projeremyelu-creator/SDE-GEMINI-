-- Programmes et rendez-vous publiés sur mouvement-sde.org au 28 décembre 2026. Relançable sans doublon.
insert into public.programmes (nom, description, debut, fin, actif)
select v.nom, v.description, v.debut::date, v.fin::date, v.actif from (values
  ('Actions sociales et humanitaires', 'Soutien aux veuves et aux orphelins.', null, null, true),
  ('Séminaires de Connaissances Spirituelles Christocentriques', 'Des enseignements centrés sur Christ pour grandir dans la connaissance de la Parole.', null, null, true),
  ('Traversée Prophétique Mensuelle', 'Chaque mois, un temps de prière et de consécration.', null, null, true),
  ('Traversée Prophétique Annuelle', 'Passer d''une année à l''autre dans la prière et la foi.', null, null, true),
  ('Chambre Haute', 'Persévérer ensemble dans la prière et l''intercession.', null, null, true),
  ('Holy Brunch', 'Une sortie détente entre nous pour échanger et débattre.', null, null, true),
  ('Holy Talk', 'Une causerie-débat christocentrique en ligne.', null, null, true),
  ('Arbre de Noël', 'Un temps de joie et de partage pour les enfants.', null, null, true),
  ('Les Awards des Soldats', 'Honorer ceux qui servent et se féliciter les uns les autres.', null, null, true),
  ('Oméga 12', 'Douze jours de jeûne et de prière pour fermer l''année.', null, null, true)
) as v(nom, description, debut, fin, actif)
where not exists (select 1 from public.programmes p where lower(p.nom) = lower(v.nom));

with rdv as (
  select 'ALPHA 12 · Matinale' as titre, d::date as date, '04:30'::time as heure, '05:30'::time as fin,
    'En ligne, sur Google Meet' as lieu, 'Prière et intercession' as type,
    'Heure d''Abidjan (GMT). Thème 2027 : « La Présence de Dieu » (Exode 33.14).' as description, 'Alpha 12' as programme
  from generate_series('2027-01-05'::date, '2027-01-15', '1 day') d where d::date not in ('2027-01-09','2027-01-10')
  union all
  select case d::date when '2027-01-04' then 'ALPHA 12 · Soirée d''ouverture' when '2027-01-15' then 'ALPHA 12 · Soirée de clôture' else 'ALPHA 12 · Soirée' end,
    d::date, '20:00', '21:30', 'En ligne, sur Google Meet', 'Prière et intercession',
    'Heure d''Abidjan (GMT). Thème 2027 : « La Présence de Dieu » (Exode 33.14).', 'Alpha 12'
  from generate_series('2027-01-04'::date, '2027-01-15', '1 day') d where d::date not in ('2027-01-09','2027-01-10')
  union all
  select 'ALPHA 12 · Méditations personnelles', d::date, null, null, null, 'Prière et intercession',
    'Aucune rencontre en ligne ; les méditations du livret sont maintenues.', 'Alpha 12'
  from generate_series('2027-01-09'::date, '2027-01-10', '1 day') d
  union all
  select 'Traversée Prophétique Annuelle (TPA) 2026', '2026-12-18', '20:00', null, 'En ligne, sur Google Meet', 'Prière et intercession',
    'Une nuit de prière, de consécration et de communion.', 'Traversée Prophétique Annuelle'
  union all
  select 'IN FIRE 2026', '2026-10-31', null, null, 'Église MADEG, Cocody Deux-Plateaux Agban', 'Conférence',
    'Le grand rassemblement du mouvement pour le réveil spirituel des nations.', 'IN FIRE'
)
insert into public.evenements (titre, date, heure, fin, lieu, type, description, programme_id)
select r.titre, r.date, r.heure, r.fin, r.lieu, r.type, r.description,
  (select p.id from public.programmes p where lower(p.nom) = lower(r.programme) limit 1)
from rdv r
where not exists (select 1 from public.evenements e where e.titre = r.titre and e.date = r.date);

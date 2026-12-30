-- Parcours et notifications : à lancer après droits_base.sql, les migrations 20261228210000 et 20261230130000.
\set ON_ERROR_STOP on
create temp table r(ok boolean, nom text); grant all on r to authenticated, anon, service_role;
create function pg_temp.moi(i int) returns void language sql as $$ select set_config('request.uid','00000000-0000-4000-8000-00000000000'||i,false) $$;
create function pg_temp.v(nom text, ok boolean) returns void language sql as $$ insert into r values (coalesce(ok,false), nom) $$;
create function pg_temp.refuse(nom text, q text) returns void language plpgsql as $$ begin execute q; insert into r values (false, nom); exception when others then insert into r values (sqlerrm ~ 'autorisée|row-level|permission|check constraint', nom||' ['||sqlerrm||']'); end $$;
alter table public.profils disable trigger user;
update public.profils p set role = v.r, membre_id = ('10000000-0000-4000-8000-00000000000'||v.i)::uuid from (values (1,'admin'),(4,'responsable'),(5,'membre'),(6,'aspirant'),(7,'attente'),(8,'membre')) v(i,r) where p.id = ('00000000-0000-4000-8000-00000000000'||v.i)::uuid;
alter table public.profils enable trigger user;
insert into public.programmes(id,nom,debut,fin) values ('30000000-0000-4000-8000-000000000009','ALPHA 12',current_date-3,current_date+8);
\set prog '''30000000-0000-4000-8000-000000000009'''
set role authenticated; select pg_temp.moi(5);
insert into public.parcours_jours(programme_id,jour) values (:prog,current_date),(:prog,current_date-1);
select pg_temp.v('Membre : deux jours enregistrés', (select count(*) from public.parcours_jours)=2);
select pg_temp.refuse('Jour à venir refusé', $$insert into public.parcours_jours(programme_id,jour) values ('30000000-0000-4000-8000-000000000009',current_date+3)$$);
select pg_temp.refuse('Jour hors programme refusé', $$insert into public.parcours_jours(programme_id,jour) values ('30000000-0000-4000-8000-000000000009',current_date-9)$$);
select pg_temp.refuse('Participation d''autrui refusée', $$insert into public.parcours_jours(compte,programme_id,jour) values ('00000000-0000-4000-8000-000000000008','30000000-0000-4000-8000-000000000009',current_date)$$);
select pg_temp.moi(8); select pg_temp.v('Un membre ne voit pas les jours des autres', (select count(*) from public.parcours_jours)=0);
delete from public.parcours_jours; select pg_temp.moi(6);
insert into public.parcours_jours(programme_id,jour) values (:prog,current_date); select pg_temp.v('Aspirant : participe aussi', (select count(*) from public.parcours_jours)=1);
select pg_temp.moi(7); select pg_temp.refuse('Compte en attente refusé', $$insert into public.parcours_jours(programme_id,jour) values ('30000000-0000-4000-8000-000000000009',current_date)$$);
select pg_temp.moi(4); select pg_temp.v('Responsable : suit tout le monde, rien effacé par autrui', (select count(*) from public.parcours_jours)=3);
-- Abonnements
\set ep '''https://fcm.googleapis.com/fcm/send/a'''
\set k 'repeat(''A'',87)'
\set a 'repeat(''B'',22)'
select pg_temp.moi(5); select public.push_abonner(:ep,:k,:a,true,true); select public.push_abonner(:ep,:k,:a,true,true);
select pg_temp.v('Un appareil, un abonnement', (select count(*) from public.push_abonnements)=1);
select pg_temp.refuse('Adresse étrangère refusée', $$select public.push_abonner('https://exemple.invalid/x',repeat('A',87),repeat('B',22),true,true)$$);
select pg_temp.refuse('Faux domaine refusé', $$select public.push_abonner('https://fcm.googleapis.com.pirate.net/x',repeat('A',87),repeat('B',22),true,true)$$);
select pg_temp.refuse('Écriture directe refusée', $$insert into public.push_abonnements(compte,endpoint,p256dh,auth) values ('00000000-0000-4000-8000-000000000005','https://fcm.googleapis.com/z',repeat('A',87),repeat('B',22))$$);
select pg_temp.refuse('Clés privées illisibles', 'select public.push_config()');
select pg_temp.refuse('Envois réservés au serveur', 'select * from public.push_lot()');
select pg_temp.refuse('Table des clés fermée', 'select * from prive.push_config');
select pg_temp.moi(8); select pg_temp.v('Abonnement d''autrui invisible', (select count(*) from public.push_abonnements)=0);
select public.push_desabonner(:ep); select public.push_abonner('https://web.push.apple.com/b',:k,:a,true,false);
select pg_temp.moi(6); select public.push_abonner('https://fcm.googleapis.com/fcm/send/c',:k,:a,true,true);
select pg_temp.moi(7); select pg_temp.refuse('Attente : pas d''abonnement', $$select public.push_abonner('https://fcm.googleapis.com/d',repeat('A',87),repeat('B',22),true,true)$$);
reset role;
select pg_temp.v('On ne désabonne pas autrui', (select count(*) from public.push_abonnements)=3);
insert into public.evenements(titre,date,heure,aspirants) values ('Soirée','2027-01-05','20:00',true),('Conseil','2027-01-05','20:00',false),('Minuit','2027-01-07','00:10',true);
update public.membres set anniv='01-05', prenoms='Grâce' where id='10000000-0000-4000-8000-000000000002';
create function pg_temp.c(t text) returns setof record language sql as $$ select p.id, c.titre, c.corps from prive.push_candidats(t::timestamptz) c join public.push_abonnements s on s.id=c.abonnement join public.profils p on p.id=s.compte $$;
select pg_temp.v('30 min avant : membre 2 rappels, aspirant 1, option coupée 0', (select string_agg(right(i::text,1)||titre,',' order by i,titre) from pg_temp.c('2027-01-05 19:31Z') x(i uuid,titre text,corps text))='5Conseil,5Soirée,6Soirée');
select pg_temp.v('Rien 40 min avant', (select count(*) from pg_temp.c('2027-01-05 19:20Z') x(i uuid,titre text,corps text))=0);
select pg_temp.v('Rien après le début', (select count(*) from pg_temp.c('2027-01-05 20:00Z') x(i uuid,titre text,corps text))=0);
select pg_temp.v('Rappel la veille pour minuit dix', (select count(*) from pg_temp.c('2027-01-06 23:45Z') x(i uuid,titre text,corps text))=2);
select pg_temp.v('Matin : anniversaire puis rencontres', (select corps from pg_temp.c('2027-01-05 07:02Z') x(i uuid,titre text,corps text) where right(i::text,1)='5') ~ E'^Anniversaire : Grâce M2\n');
select pg_temp.v('Aspirant : ni anniversaire ni rencontre réservée', (select corps from pg_temp.c('2027-01-05 07:02Z') x(i uuid,titre text,corps text) where right(i::text,1)='6')='Soirée à 20:00 GMT');
select pg_temp.v('Anniversaire du mouvement', (select count(*) from pg_temp.c('2026-12-31 07:30Z') x(i uuid,titre text,corps text) where corps ~ '^Le mouvement fête ses 12 ans')=3);
insert into public.evenements(titre,date,heure,aspirants) select 'Bientôt',(h at time zone 'UTC')::date,(h at time zone 'UTC')::time,true from (select now()+interval '20 minutes' h) x;
set role service_role;
select pg_temp.v('Lot : envoi une seule fois', (select count(*) from public.push_lot() where titre='Bientôt')=2 and (select count(*) from public.push_lot() where titre='Bientôt')=0);
select pg_temp.v('Clé posée une seule fois', public.push_poser_cle('{"x":1}')='{"x":1}' and public.push_poser_cle('{"x":2}')='{"x":1}');
reset role;
select case when ok then 'PASS ' else 'FAIL ' end||nom from r;
select count(*) filter (where ok)||'/'||count(*) from r;

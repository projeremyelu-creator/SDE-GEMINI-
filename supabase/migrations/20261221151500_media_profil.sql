-- Extension additive : aucun changement des lignes existantes, des comptes ou des droits précédents.
alter table public.ressources add column if not exists fichier text,
 add column if not exists fichier_nom text,
 add column if not exists fichier_mime text,
 add column if not exists fichier_taille bigint;
alter table public.profils add column if not exists photo_profil text;

alter table public.ressources add constraint ressources_fichier_coherent check (
 (fichier is null and fichier_nom is null and fichier_mime is null and fichier_taille is null)
 or (fichier is not null and fichier_nom is not null and fichier_nom <> '' and fichier_mime is not null and fichier_mime in ('audio/mpeg','video/mp4','video/webm','video/quicktime','application/pdf','application/epub+zip') and fichier_taille is not null and fichier_taille between 1 and 50000000 and fichier ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(mp3|mp4|webm|mov|pdf|epub)$')
);
alter table public.profils add constraint photo_profil_proprietaire check (
 photo_profil is null or (split_part(photo_profil,'/',1)=id::text and photo_profil ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.jpg$')
);
create unique index if not exists ressources_fichier_unique on public.ressources(fichier) where fichier is not null;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
 ('bibliotheque','bibliotheque',false,50000000,array['audio/mpeg','video/mp4','video/webm','video/quicktime','application/pdf','application/epub+zip']),
 ('avatars-profil','avatars-profil',false,3145728,array['image/jpeg'])
 on conflict(id) do nothing;

create policy bibliotheque_ecrire on storage.objects for insert to authenticated
 with check (bucket_id='bibliotheque' and prive.est(array['admin','responsable'])
 and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy bibliotheque_lire on storage.objects for select to authenticated
 using (bucket_id='bibliotheque' and prive.est(array['admin','responsable','tresorier','membre'])
 and (prive.est(array['admin','responsable']) or exists(select 1 from public.ressources r where r.fichier=storage.objects.name)));
create policy bibliotheque_supprimer on storage.objects for delete to authenticated
 using (bucket_id='bibliotheque' and prive.est(array['admin','responsable'])
 and not exists(select 1 from public.ressources r where r.fichier=storage.objects.name));

create policy avatar_profil_ecrire on storage.objects for insert to authenticated
 with check (bucket_id='avatars-profil' and prive.est(array['admin','responsable','tresorier','membre'])
 and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy avatar_profil_lire on storage.objects for select to authenticated
 using (bucket_id='avatars-profil' and prive.est(array['admin','responsable','tresorier','membre'])
 and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy avatar_profil_supprimer on storage.objects for delete to authenticated
 using (bucket_id='avatars-profil' and prive.est(array['admin','responsable','tresorier','membre'])
 and (storage.foldername(name))[1]=(select auth.uid())::text
 and not exists(select 1 from public.profils p where p.id=(select auth.uid()) and p.photo_profil=storage.objects.name));

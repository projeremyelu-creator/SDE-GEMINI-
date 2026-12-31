# SDE Gestion

Application de gestion du **Mouvement Prophético-Apostolique Soldats de l'Éternel** (SDE).
Elle est indépendante de l'application « MPA SDE » (app.mouvement-sde.org).

> « Ainsi parle le Seigneur, l'Éternel, à ces os : Voici, je vais faire entrer en vous un esprit, et vous vivrez. » — Ézéchiel 37.5

En ligne : https://gestion.mouvement-sde.org (ancienne adresse : https://projeremyelu-creator.github.io/SDE-GEMINI-/, redirigée)

## Ce qu'elle fait

| Rubrique | Fonctions |
|---|---|
| **Accueil** | Salutation et prochain rendez-vous, compte à rebours de l'anniversaire du mouvement, **parcours ALPHA 12** (jours, séances, « J'ai participé »), bloc « À faire » selon le rôle (présences, demandes d'accès, fiches incomplètes, bilan), actions rapides, verset du jour (Louis Segond 1910), chiffres, annonces épinglées, anniversaires |
| **Membres** | Fiches complètes (anniversaire, année et lieu de naissance, téléphone, statut, fonction, implantation, pôle, matricule…), photo, recherche, filtres, archivage, appel et WhatsApp, export CSV |
| **Anniversaires** | Anniversaire du mouvement, 30 prochains jours, calendrier de l'année, vœux WhatsApp, **affiche d'anniversaire** générée automatiquement, lien **« Complète ta fiche »** pour les fiches incomplètes |
| **Agenda** | Événements, **pointage des présences** (membres et visiteurs), assiduité, membres à recontacter, export vers l'agenda du téléphone |
| **Prières** | Mur de prières : sujets (anonymes ou non), « Je prie », prières exaucées et témoignages |
| **Mon espace** | Espace privé de chaque compte : aperçu à organiser soi-même, roue de vie, bilans hebdomadaires (y compris des semaines passées), objectifs, carnet, présence, contributions, fiche modifiable par son titulaire, assistance. Objectifs et carnet (`objectifs_personnels`, `carnet_personnel`) ne sont lisibles que par leur auteur |
| **Finances** | Réservées au Leader et à la SG / TG : cotisations par mois et par membre, relance WhatsApp, offrandes, dîmes, dons, dépenses, moyens de paiement, bilans mensuel et annuel, export CSV, journal de toutes les actions |
| **Bibliothèque** | Enseignements, livres, audios, vidéos ; lecture dans l'application (YouTube, Google Drive, fichiers audio et vidéo) |
| **Programmes** | Soldier's Academy, ALPHA 12, Love School, IN FIRE : inscriptions, statut et progression |
| **Annonces** | Rédiger une fois, épingler sur l'accueil, diffuser sur WhatsApp |
| **Organisation** | Pôles et implantations avec leurs responsables, statistiques (implantations, pôles, hommes/femmes, statuts, entrées, présences) |
| **Ma carte** | Carte de membre numérique avec photo et QR code (matricule), à télécharger ou partager |
| **Réglages** | Mon compte, rappels, validation des comptes et rôles, réglages du mouvement, messages types, sauvegarde complète |

## Comptes et rôles

Les données sont en ligne (Supabase, projet « SDE Gestion ») et partagées entre tous les téléphones. Chaque personne crée son compte (adresse e-mail et mot de passe) ; **un administrateur appelle la personne, confirme son identité, puis valide la demande** dans Réglages › Comptes, choisit le rôle et relie le compte à la fiche du membre.

| Rôle | Peut |
|---|---|
| Super administrateur | Leader et SG / TG propriétaires (`prive.proprietaires`) : tout, y compris les finances et la nomination des administrateurs et SG / TG |
| Administrateur | Comptes, réglages, membres, agenda et contenus ; pas les finances |
| Responsable | Membres, agenda et présences, contenus (bibliothèque, annonces, programmes), liens « Complète ta fiche » |
| SG / TG (`tresorier`) | Finances, en plus des droits de membre |
| Membre | Consulter, déposer des sujets de prière, voir sa carte et son espace privé |
| Aspirant | Accueil, son espace privé (sans finances), agenda, programmes et annonces ouverts aux aspirants |

Les bilans personnels (`bilans_personnels`) sont lisibles par leur auteur seulement ; aucune règle n’en ouvre la lecture aux administrateurs.

Les adresses des propriétaires du mouvement deviennent administrateur automatiquement après confirmation de l'adresse par e-mail. La sécurité est assurée dans la base (règles d'accès par rôle) : une personne non validée ne voit aucune donnée.

Le mode hors connexion garde les fichiers publics de l’interface. Les données des membres, les contributions, les prières et les profils nécessitent une connexion pour être chargés. Pendant une coupure, les données déjà affichées et la saisie en cours restent à l’écran, sans être enregistrées sur l’appareil.

Tests des droits : `psql -f tests/droits_base.sql`, puis la migration `20261228210000`, puis `tests/droits.sql`, sur une base PostgreSQL locale vide. Pour la V13 : même base, migration `20261230130000`, puis `tests/droits_v13.sql` (colonne `membres.anniv` à ajouter d'abord). Pour la V16 : même base, migration `20261231020000`, puis `tests/droits_v16.sql` (colonnes de `membres` à ajouter d'abord).

## Les rappels

1. **Agenda du téléphone (recommandé)** : « Ajouter les rappels à mon agenda » crée un fichier `.ics`. Ouvert sur le téléphone, il ajoute chaque anniversaire en **événement annuel avec alerte à 8 h**, ainsi que l'anniversaire du mouvement (rappel une semaine avant et le jour même). Après l'ajout de nouveaux membres, refaire l'export.
2. **Notifications** (Réglages › Rappels) : résumé du matin à 7 h GMT et rappel 30 minutes avant chaque rencontre, même application fermée. Chaque personne les active sur chaque appareil. Sur Android, il faut l'application installée depuis Chrome (l'APK 1.0.0 ne les reçoit pas) ; sur iPhone, l'ajouter à l'écran d'accueil depuis Safari.

### Côté serveur

La tâche planifiée `sde-rappels` (pg_cron, toutes les 5 minutes) appelle la fonction Edge `rappels` seulement s'il y a un envoi. Les clés sont créées par la fonction au premier usage et restent dans `prive.push_config`. La fonction se déploie sans vérification JWT de la passerelle : elle contrôle elle-même le jeton de la planification ou la session du compte. Toutes les heures de l'agenda sont en GMT.

## Installer

L'application est une PWA : quelques fichiers statiques, sans compilation. Sur le téléphone, ouvrir l'adresse puis « Ajouter à l'écran d'accueil » (ou le bouton « Installer »).

Sur un ordinateur : `python3 -m http.server` dans ce dossier, puis ouvrir http://localhost:8000.

Le portail comporte une [page d’installation Android](https://gestion.mouvement-sde.org/installer.html). Elle propose l’APK existant signé **1.0.0**, qui charge la version web publiée. La version web reste accessible depuis cette page.

## Sauvegarde et restauration

L’export JSON des réglages est un export des données métier. Utilisez le [guide officiel de sauvegarde et restauration Supabase](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore) pour restaurer la base, les profils et les comptes dans un projet de préproduction.

L’outil `scripts/sauvegarder-sde.sh DOSSIER_PRIVE` rassemble les fichiers SQL et les trois espaces de fichiers privés. Sur un poste sécurisé, préparez la CLI Supabase, AWS CLI et un dossier chiffré hors Git. Fournissez `SDE_DB_URL`, `SDE_S3_ENDPOINT`, `SDE_S3_REGION` et `SDE_S3_PROFILE` par votre gestionnaire de secrets. Configurez le profil AWS pour le style d’adresse S3 par chemin. Les droits S3 sont réservés à l’administration hors navigateur. Exécutez la sauvegarde pendant une période sans écritures pour garder la base et les fichiers cohérents.

Avant une restauration, extrayez l’archive dans un dossier privé et vérifiez `sha256sum -c SHA256SUMS`. Dans le projet de préproduction, restaurez d’abord la base selon le guide officiel et recréez les réglages Auth requis. Réimportez les objets des espaces `photos`, `bibliotheque` et `avatars-profil` par l’API Storage, sous les mêmes chemins. Contrôlez les règles d’accès, comparez le nombre de fiches et de fichiers, puis ouvrez un document et une photo avec un compte de test avant toute restauration en production.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Page de l'application |
| `styles.css` | Charte SDE : violet royal #6B4FA0, or #D4AF37, rouge #8B3A3A, nuit #14112B, ivoire #FBF8F1 ; Cormorant Garamond et Georgia |
| `app.js` | Toute la logique |
| `lib/supabase.js` | Client Supabase 2.120.1 (licence MIT) |
| `lib/qrcode.js` | Générateur de QR codes de Kazuhiko Arase 2.0.4 (licence MIT) |
| `sw.js` | Fonctionnement hors connexion et notifications |
| `manifest.webmanifest`, `icone-*.png`, `logo-sde.png` | Installation et logo officiel |

La clé Supabase présente dans `app.js` est la clé publique prévue pour les navigateurs ; l'accès aux données est contrôlé par les règles de la base.
Ne publiez jamais de fichier de sauvegarde dans ce dépôt public : il contient les coordonnées des membres.

---
Mouvement Prophético-Apostolique Soldats de l'Éternel · [mouvement-sde.org](https://mouvement-sde.org) · infosoldat@gmail.com · +225 07 78 68 95 73

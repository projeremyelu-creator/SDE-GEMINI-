# SDE Gestion

Application autonome de gestion du **Mouvement Prophético-Apostolique Soldats de l'Éternel** (SDE).
Elle est indépendante de l'application « MPA SDE » (app.mouvement-sde.org).

> « Ainsi parle le Seigneur, l'Éternel, à ces os : Voici, je vais faire entrer en vous un esprit, et vous vivrez. » — Ézéchiel 37.5

## Ce qu'elle fait

| Rubrique | Fonctions |
|---|---|
| **Accueil** | Compte à rebours jusqu'à l'anniversaire du mouvement, anniversaires du jour et de la semaine, prochains rendez-vous, chiffres clés |
| **Membres** | Fiches complètes (anniversaire, téléphone, statut, fonction, implantation, pôle, matricule…), recherche, filtres, archivage, appel et WhatsApp en un geste, export CSV |
| **Anniversaires** | Anniversaire du mouvement (date de fondation), 30 prochains jours, calendrier de l'année, fiches sans date, vœux WhatsApp pré-rédigés et modifiables |
| **Agenda** | Événements (cultes, prières, formations, conférences…), partage WhatsApp, export vers l'agenda du téléphone |
| **Ressources** | Enseignements, livres, audios, vidéos, documents, avec lien, recherche et partage |
| **Annonces** | Rédiger une fois, diffuser sur WhatsApp ou par tout moyen de partage |
| **Réglages** | Nom, date de fondation, messages types, indicatif téléphonique, sauvegarde et import |

## Les rappels

1. **Agenda du téléphone (recommandé)** : « Ajouter les rappels à mon agenda » crée un fichier `.ics`. Ouvert sur le téléphone, il ajoute chaque anniversaire en **événement annuel avec alerte à 8 h**, ainsi que l'anniversaire du mouvement (rappel une semaine avant et le jour même). Les alertes sonnent même quand l'application est fermée. Après l'ajout de nouveaux membres, refaire l'export.
2. **Notifications de l'application** : à chaque ouverture, un rappel des anniversaires et des événements du jour.

## Les données

### Liste officielle des membres (protégée)

`membres.enc.json` contient la liste officielle des membres, **chiffrée** (AES-GCM 256, clé dérivée du code d'accès par PBKDF2-SHA256, 310 000 itérations). À la première ouverture, l'application demande le **code d'accès** transmis par la direction ; elle charge alors la liste et la garde sur l'appareil. Sans le code, le fichier est illisible, même s'il est public.

Mettre la liste à jour (sur un ordinateur, avec le fichier d'export en clair, **jamais ajouté au dépôt**) :

```
node outils/chiffrer-membres.mjs SDE-transfert-donnees.json "CODE-D-ACCES"
```

puis publier le nouveau `membres.enc.json`. Les appareils déjà déverrouillés reçoivent la mise à jour à leur prochaine ouverture ; les fiches modifiées sur un appareil y sont conservées. Pour changer de code, chiffrer avec le nouveau code : chacun devra saisir le nouveau code.

- Tout est enregistré **sur l'appareil** (stockage du navigateur). Aucune donnée n'est envoyée à un serveur.
- **Sauvegarder** régulièrement (Réglages › Sauvegarder). Le fichier peut être envoyé à un autre responsable, qui l'importe sur son téléphone.
- **Importer** accepte aussi l'export de l'ancienne application « S.D.E. DIGITAL » (`SDE-transfert-donnees.json`) : membres, événements et annonces sont ajoutés sans doublon.
- Ne publiez pas les fichiers de sauvegarde dans un dépôt public : ils contiennent les coordonnées des membres.

## Installer

L'application est une PWA : quelques fichiers statiques, sans compilation.

- **En ligne** : publier le dossier sur n'importe quel hébergement statique (GitHub Pages, Cloudflare Pages, Netlify). Sur le téléphone, ouvrir l'adresse puis « Ajouter à l'écran d'accueil » (ou le bouton « Installer »). Elle fonctionne ensuite hors connexion.
- **Sur un ordinateur** : `python3 -m http.server` dans ce dossier, puis ouvrir http://localhost:8000.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Page de l'application |
| `styles.css` | Charte SDE : violet royal #6B4FA0, or #D4AF37, rouge #8B3A3A, nuit #14112B, ivoire #FBF8F1 ; Cormorant Garamond et Georgia |
| `app.js` | Toute la logique |
| `sw.js` | Fonctionnement hors connexion et notifications |
| `manifest.webmanifest`, `icone-*.png`, `logo-sde.png` | Installation et logo officiel |

---
Mouvement Prophético-Apostolique Soldats de l'Éternel · [mouvement-sde.org](https://mouvement-sde.org) · infosoldat@gmail.com · +225 07 78 68 95 73

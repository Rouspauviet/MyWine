# 50 — Release

Lancer en local, mettre en ligne, installer sur iPhone.

## Lancer en local

```bash
cd web
npm install        # la première fois
npm run dev        # http://localhost:5173
```

### Tester sur le téléphone sans mise en ligne

`npm run dev` affiche aussi une adresse "Network" (ex : `http://192.168.1.20:5173`). Ouvre-la dans Safari sur l'iPhone, connecté au même Wi-Fi.

Limites de ce mode (HTTP, pas HTTPS) : pas de service worker, donc pas de mode hors ligne, et les données sont liées à cette adresse. Suffisant pour essayer les parcours, pas pour un usage réel.

## Build

```bash
cd web
npm run build      # génère web/dist (fichiers statiques)
npm run preview    # sert web/dist en local pour vérifier
```

`web/dist` peut être déposé tel quel sur n'importe quel hébergement statique HTTPS.

## Mise en ligne — GitHub Pages

Le workflow [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml) construit `web/` et publie `web/dist` à chaque push sur `main`.

À faire une seule fois, sur github.com :

1. Dépôt → **Settings → Pages → Build and deployment → Source : GitHub Actions**.
2. Fusionner la branche dans `main` et pousser.
3. L'app est servie sur `https://rouspauviet.github.io/MyWine/`.

À savoir :

- GitHub Pages est gratuit pour un dépôt **public**. Pour un dépôt privé il faut un compte payant ; sinon utiliser Netlify ou Cloudflare Pages (glisser-déposer de `web/dist`, ou connexion au dépôt avec dossier de base `web`, commande `npm run build`, dossier publié `dist`).
- Le site publié ne contient que le code de l'app. Les fiches et photos restent sur l'appareil de chaque visiteur.
- **Changer d'adresse = repartir d'un stockage vide.** Le stockage du navigateur est lié à l'adresse du site : avant de changer d'hébergement, exporter le journal, puis l'importer sur la nouvelle adresse.

## Une adresse stable pour les testeurs

Des testeurs utilisent https://rouspauviet.github.io/MyWine (dans Safari, parfois installée sur l'écran d'accueil) et ne changeront pas de lien. Conséquences :

- **Chaque push sur `main` arrive chez eux** à leur prochaine ouverture avec du réseau (le service worker va d'abord au réseau pour la page ; GitHub Pages peut garder l'ancienne page jusqu'à 10 minutes). Rien à réinstaller.
- **Ne jamais casser ce qu'ils ont sur leur téléphone** : même chemin `/MyWine/`, même `sw.js`, mêmes routes, mêmes clés de stockage local (dont la clé d'API), fiches et sauvegardes toujours lisibles, liens d'invitation déjà partagés toujours ouverts.
- **Tester avant de pousser sur `main`** (navigateur en format mobile, puis l'iPhone du responsable si besoin), et toujours demander avant.

## Versions de côté

- branche `archive/v3-derniers-tests` : la v3 telle qu'aux derniers tests sur iPhone, avant la fusion.
- branche `archive/v2.5` : la version en ligne avant la v4.

L'aperçu `/v3/` a été retiré à la fusion (2026-12-03).

Sur iPhone, après une mise à jour qui touche l'affichage du haut de l'écran : supprimer l'icône de l'écran d'accueil et la réinstaller.

## Installer sur iPhone

1. Ouvrir l'adresse HTTPS dans **Safari**.
2. Bouton Partager → **Sur l'écran d'accueil**.
3. Lancer MyWine depuis l'icône.

Important : l'app installée a **son propre stockage**, distinct de celui de l'onglet Safari. Installer d'abord, saisir ensuite — ou exporter depuis Safari puis importer dans l'app installée.

L'installation évite que Safari efface les données d'un site resté longtemps sans visite. Elle ne remplace pas la sauvegarde.

## Sauvegarde

Paramètres → **Exporter mon journal** : un fichier JSON avec toutes les fiches et les photos. Sur iPhone, la feuille de partage permet "Enregistrer dans Fichiers" (iCloud Drive).

L'accueil affiche un rappel au-delà de 5 vins si aucune sauvegarde n'a été faite depuis 30 jours.

## Versioning

Version dans `web/package.json`, affichée en bas des paramètres.

| Version | Date | Contenu |
|---|---|---|
| 4.1.0 | 2026-12-03 | Base de connaissances pour toute la France (14 régions, 304 appellations, 63 cépages, 109 cas de test) : des pistes plus justes partout, plus seulement à Bordeaux ; propositions chiffrées pour les œnologues ; fin de parcours : boutons « Mon journal » et « Accueil » |
| 4.2.0 | 2026-12-03 | Pays étrangers : 18 pays décrits, ~70 appellations (Barolo, Rioja, Douro, Mosel, Napa…), 23 cépages ; choisir un pays oriente cépages et pistes. « Vin de France » reconnu comme hors appellation : pas d'appellation devinée sur l'étiquette, pas comptée à la révélation |
| 4.3.0 | 2026-12-03 | Pays étrangers relus et corrigés ; Italie (61 appellations) et Espagne (36) complétées, 16 cépages, sol volcanique. Corse détaillée (une signature par dénomination, Coteaux du Cap Corse, Vermentinu…). Lecture d'étiquette : autres noms de cépages de la base (Vermentinu, Primitivo, Garnacha…), appellation sur deux lignes, mentions DOC/DOCG/IGT |
| 4.4.0 | 2026-12-03 | Nouvelle icône et logogramme (accueil, révélation qui se trace puis se ferme, traces de verre dans le journal) ; écran Hypothèses plus fluide ; base rangée par région et par pays avec un sommaire ; tests de lecture d'étiquette ; doc allégée |
| 4.0.0 | 2026-12-03 | **Fusion de la v3 dans `main`.** Expérience visuelle, dégustation en 3 étapes avec « Tu as aimé ? » et « Ton souvenir », région d'abord, écran Hypothèses qui raisonne selon le niveau, plusieurs cépages à tous les niveaux, base de connaissances éditable par des œnologues (moteur de pistes, Bordeaux en référence), photo souvenir avec lecture d'étiquette en bonus (dos facultatif) |
| 2.0.0 | 2026-11-13 | Réécriture en webapp : parcours Aveugle et Mémoire, photos, prix, fiche modifiable, sauvegarde complète |
| 3.0.0 | 2026-11-14 | **Branche `v3-visuel`, publiée en 4.0.0.** Révélation mise en scène, profil comparé, carte de France, écran "Mon palais", saisie sensorielle (nuancier, roue des arômes, jauges), résultat partagé en image ; carte des saveurs, fiche cépage, base de cépages sur cinq crans, arômes précis, repère du Débutant, entraînement |
| 2.5.0 | 2026-11-14 | Rejoindre une dégustation depuis l'app (lecteur de QR code, lien à coller) ; aveugle en solo : textes du Sommeil et de la Révélation revus, photo de l'étiquette proposée d'emblée |
| 2.4.0 | 2026-11-14 | Niveau Confirmé ; Débutant guidé en trois marches à partir de ses notes ; "Aide-moi à raisonner" pour l'Amateur ; leurres de cépage corrigés pour les assemblages |
| 2.3.0 | 2026-11-14 | Partage de l'assistant avec un ami : lien chiffré et code de 8 lettres |
| 2.2.0 | 2026-11-13 | Lecture d'étiquette automatique à l'ajout d'une photo ; préparation de la dégustation par l'assistant (pistes d'attention, indices, leurres, profil attendu) ; lien d'invitation compressé |
| 2.1.1 | 2026-11-13 | Accès aux paramètres corrigé sur iPhone, numéro de version sur l'accueil |
| 2.1.0 | 2026-11-13 | Niveaux, dégustation à plusieurs sans serveur, fiche "Pour comprendre", indices, mot de l'hôte, assistant IA optionnel |

Pour forcer le renouvellement du cache hors ligne après un changement de `sw.js`, incrémenter `CACHE` dans `web/public/sw.js`.

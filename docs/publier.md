# 50 — Release

Lancer en local, vérifier, mettre en ligne, installer sur iPhone.

## Lancer en local

```bash
cd web
npm install        # la première fois
npm run dev        # http://localhost:5173 ; l'adresse « Network » s'ouvre aussi sur l'iPhone (même Wi-Fi)
```

Sur l'iPhone en HTTP local, pas de service worker ni de hors-ligne : assez pour essayer les parcours.

## Vérifier avant de mettre en ligne

```bash
npm run build          # vérifie la base (cas de dégustation, étiquettes) puis génère web/dist
npm run test:ecrans    # parcourt les écrans clés en taille iPhone, hors ligne compris
```

Puis regarder les écrans touchés en vue mobile. C'est la définition de « testé » (règle 12 de `CLAUDE.md`).

## Mise en ligne — GitHub Pages

Chaque push sur `main` est construit et publié par [`deploy.yml`](../.github/workflows/deploy.yml) sur
**https://rouspauviet.github.io/MyWine/** (GitHub Pages, source « GitHub Actions »). On travaille sur `dev` et on
ne fusionne dans `main` qu'après accord.

### Une adresse stable pour les testeurs

Des testeurs ont cette adresse dans Safari ou sur leur écran d'accueil et ne la changeront pas (règle 11) :

- **Chaque push sur `main` arrive chez eux** à la prochaine ouverture avec du réseau ; l'accueil propose
  alors « Une nouvelle version est prête ». GitHub Pages peut garder l'ancienne page jusqu'à 10 minutes.
- **Ne jamais casser ce qu'ils ont** : même chemin `/MyWine/`, même `sw.js`, mêmes routes, mêmes clés de
  stockage local (dont la clé d'API), fiches, sauvegardes et liens partagés toujours lisibles.
- `sw.js` reçoit à chaque construction une ligne `// version : x.y.z · empreinte` (vite.config.js) : sans ce changement, le
  navigateur ne réinstalle pas le service worker et le bandeau « nouvelle version » n'apparaît jamais.
- Le service worker garde tous les fichiers de la version en cours et efface ceux des précédentes : inutile de
  changer le nom du cache (`CACHE` dans `sw.js`).
- **Changer d'adresse = repartir d'un stockage vide** : exporter le journal avant, l'importer après.

## Installer sur iPhone

1. Ouvrir l'adresse dans **Safari**, bouton Partager → **Sur l'écran d'accueil**.
2. Lancer MyWine depuis l'icône.

L'app installée a **son propre stockage**, distinct de l'onglet Safari : installer d'abord, saisir ensuite (ou
exporter puis importer). L'installation évite que Safari efface les données d'un site non visité ; l'app le
demande aussi au navigateur dès la première fiche. Elle ne remplace pas la sauvegarde.

Une nouvelle icône n'apparaît qu'en supprimant le raccourci de l'écran d'accueil et en le réajoutant.

## Sauvegarde

Réglages → **Exporter mon journal** : un fichier avec toutes les fiches et les photos (sur iPhone, « Enregistrer
dans Fichiers »). L'accueil le rappelle au-delà de 5 vins sans sauvegarde depuis 30 jours.

## Versions

Version dans `web/package.json`, affichée en bas de l'accueil. Versions de côté : branches `archive/v3-derniers-tests`
(la v3 aux derniers tests sur iPhone) et `archive/v2.5` (la version en ligne avant la v4).

| Version | Date | Contenu |
|---|---|---|
| 4.10.1 | 2026-12-02 | Correctif : « Une nouvelle version est prête » s'affiche enfin (sw.js porte désormais l'empreinte de chaque version ; il était identique d'une version à l'autre, donc jamais réinstallé) ; test d'écran ajouté |
| 4.10.0 | 2026-12-02 | Profil comparé des rosés et des bulles ; pistes d'origine regroupées (« Plutôt Loire, Bourgogne ou Alsace ») ; vins d'Alsace décrits cépage par cépage ; sucre, couleurs et volumes fondés sur l'INAO et les Douanes ; 34 couleurs ajoutées ; noms officiels (La Clape, Pic Saint-Loup, Manzanilla) ; communes du Mâcon reconnues ; assemblage de la région et caractère du millésime affichés ; mises à jour plus légères (base dans un fichier à part) |
| 4.9.0 | 2026-12-02 | Carte des saveurs : chaque cépage placé d'après sa fiche (ou sa signature en bulles et en rosé), taches plus serrées ; Sémillon recalé ; fiches vérifiées sur sources spécialisées |
| 4.8.1 | 2026-12-02 | Correctif : « Mes penchants » (Mon palais) n'affiche plus de faux penchants depuis le profil en vagues ; ménage du code (variantes du moteur écartées, styles et données orphelins) |
| 4.8.0 | 2026-12-02 | Carte des saveurs v2 : une carte par type de vin (rouges, blancs, rosés, bulles) avec raisins blancs et noirs, tache du vrai cépage à la couleur du vin, ta piste en pointillé ; cépages des vins doux mieux devinés ; « piste la plus probable » ; carte de Mon palais en pause |
| 4.7.1 | 2026-12-02 | 11 fiches cépage recalées sur le vin courant (Chenin, Sauvignon, Syrah, Malbec, Tannat, Gamay…) ; outil de mesure du moteur (mode projet) |
| 4.7.0 | 2026-12-02 | Profil comparé en vagues (où se situent la plupart de ces vins), comparé à l'appellation révélée ; carte des saveurs en taches floues, axes élargis, noms gardés dans le cadre ; « acidité vive » d'un rouge enfin placée |
| 4.6.0 | 2026-12-03 | Robes en gouttes de vin ; roue des arômes : Oxydatif pour le rouge, Terreux pour le blanc, « fumé », arômes propres à chaque couleur ; formulaire décrit en un seul endroit ; code et docs réorganisés ; 477 vins de référence (mode projet) |
| 4.5.0 | 2026-12-03 | Formulaire : sucrosité (blanc, rouge), chaleur de l'alcool, effervescence et perlant, robes rouges pour les pétillants, 34 arômes ajoutés à la roue ; le moteur et « Aide-moi à raisonner » s'en servent. Une seule robe à la fois. Nom de cépage gardé tel qu'écrit sur l'étiquette. Hors ligne fiable, écrans rares chargés à la demande, « nouvelle version prête » à l'accueil |
| 4.4.0 | 2026-12-03 | Nouvelle icône et logogramme (accueil, révélation, journal) ; écran Hypothèses plus fluide ; base rangée par région et par pays avec un sommaire ; tests de lecture d'étiquette |
| 4.3.0 | 2026-12-03 | Pays étrangers relus ; Italie (61 appellations) et Espagne (36) ; Corse détaillée ; lecture d'étiquette : synonymes, appellation sur deux lignes, mentions DOC/IGT |
| 4.2.0 | 2026-12-03 | Pays étrangers (18 pays) ; « Vin de France » hors appellation |
| 4.1.0 | 2026-12-03 | Base de connaissances pour toute la France ; fin de parcours « Mon journal » / « Accueil » |
| 4.0.0 | 2026-12-03 | Fusion de la v3 : expérience visuelle, dégustation en 3 étapes, région d'abord, Hypothèses qui raisonnent, photo souvenir |
| 2.x | 2026-11 | Webapp : Aveugle et Mémoire, niveaux, dégustation à plusieurs sans serveur, assistant IA optionnel, partage de l'assistant |

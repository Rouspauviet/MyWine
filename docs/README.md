# MyWine — Documentation

## Démarrer ici

Nouveau sur le projet ? Lis d'abord [`00_Project/Overview.md`](00_Project/Overview.md) — vision, modes, architecture, fichiers clés. Puis la section **Où en est-on** ci-dessous.

> Le projet a pivoté le 2026-11-13 d'une app native (Expo + OCR) vers une **webapp PWA** — voir la [décision](60_Decisions/2026-11-13-pivot-webapp.md). Tout ce qui concernait l'app native et l'OCR a été supprimé de ce dépôt et reste archivé dans le dépôt privé `MyWine-archive`.

---

## Carte du dépôt

```
MyWine/
├── CLAUDE.md                ← règles non négociables et état, pour les agents IA (à lire en premier par un agent)
├── README.md                ← présentation courte, lien vers l'app
├── .github/workflows/
│   ├── deploy.yml           ← publie main sur GitHub Pages
│   └── knowledge.yml        ← vérifie la base de connaissances sur chaque proposition de modification
├── .claude/skills/oenologue/ ← skill « oenologue » : rédige la base de connaissances, lot par lot
├── docs/                    ← cette documentation (streams ci-dessous)
└── web/                     ← l'application (seul code du dépôt)
    ├── knowledge/           ← BASE DE CONNAISSANCES : tout le contenu vin, en YAML, écrit par des œnologues
    │   ├── README.md        ← guide de contribution (format, mots permis, ce qui a de l'effet)
    │   └── A_RELIRE.md      ← journal des doutes à trancher par les œnologues
    ├── scripts/             ← vérification de la base (check-knowledge.mjs) et chargeur Node
    ├── public/              ← manifeste PWA, service worker, icônes
    └── src/                 ← React : screens, components, data, utils, db, styles
```

Architecture détaillée de `web/src/` → [30_Engineering/README.md](30_Engineering/README.md).

## Branches et publication

| Branche | Rôle | En ligne |
|---|---|---|
| `main` | Version publiée (v2.5) | https://rouspauviet.github.io/MyWine/ |
| `v3-visuel` | Fusionnée dans `main` le 2026-12-03 (v4) ; n'est plus utilisée | — |
| `archive/…` | `archive/v3-derniers-tests` : la v3 telle qu'aux derniers tests sur iPhone · `archive/v2.5` : la version en ligne avant la v4 | Ne pas modifier |

La v3 sera fusionnée dans `main` une fois validée sur iPhone.

## Où en est-on (2026-12-03)

| Chantier | État | Référence |
|---|---|---|
| Webapp v2 — Aveugle, Mémoire, journal, photos, sauvegarde, PWA | ✅ En ligne | [Overview](00_Project/Overview.md) |
| Niveaux + dégustation à plusieurs sans serveur | ✅ À valider en conditions réelles | [Group.md](10_Product_UX/Flows/Group.md) |
| v3 : expérience visuelle (révélation mise en scène, cartes, Mon palais, saisie sensorielle) | ✅ v4, en ligne | [décision](60_Decisions/2026-11-14-experience-visuelle.md) |
| v3 : dégustation en 3 étapes, « Tu as aimé ? » avant la révélation, page « Ton souvenir » | ✅ v4, en ligne | [décision](60_Decisions/2026-12-01-region-d-abord-et-souvenir.md) |
| v3 : écran Hypothèses qui raisonne (origine → pays et climat déduits, aide selon le niveau) | ✅ v4, en ligne | [décision](60_Decisions/2026-12-01-hypotheses-qui-raisonnent.md) |
| v3 : photo souvenir ; lecture de l'étiquette sur le téléphone en simple bonus, sans promesse (dos de l'étiquette facultatif) | ✅ Mesurée sur 58 vraies photos ; stable | [décision](60_Decisions/2026-12-03-photo-souvenir-lecture-bonus.md) |
| v3 : base de connaissances éditable + moteur de pistes (signatures, fréquences, cas de test) | ✅ Toute la France rédigée (14 régions, 304 appellations, 63 cépages, 109 cas réussis) ; 🚧 relecture par des œnologues (`web/knowledge/A_RELIRE.md`) | [décision](60_Decisions/2026-12-02-modele-de-connaissances-probabiliste.md), [guide](../web/knowledge/README.md) |
| v4 sur `main`, adresse stable pour les testeurs (règle 13 de `CLAUDE.md`) | ✅ En ligne ; retours en cours | [50_Release](50_Release/README.md#une-adresse-stable-pour-les-testeurs) |
| Fin de parcours : « Mon journal » / « Accueil » | ✅ Branche de travail, à mettre en ligne | [Memory.md](10_Product_UX/Flows/Memory.md) |
| Données publiques : pas de reconnaissance par l'image ; propositions chiffrées pour la base (notes Wine Enthusiast) | ✅ Décidé, propositions générées | [décision](60_Decisions/2026-12-03-donnees-publiques-reconnaissance-et-base.md), [propositions](../web/knowledge/propositions/README.md) |
| Pays étrangers : 18 pays décrits, ~70 appellations, le moteur raisonne sur un pays choisi ; « Vin de France » hors appellation | ✅ En ligne (v4.3, Italie/Espagne complétées, Corse détaillée) | [décision](60_Decisions/2026-12-03-pays-etrangers.md) |
| Prochaines étapes | Retours des testeurs ; essai réel de la clé d'API sur iPhone ; rédaction de la base région par région, appuyée sur les propositions chiffrées | [Roadmap](70_Backlog/Roadmap.md) |

---

## Streams

| N° | Stream | Dossier | Contenu |
|---|---|---|---|
| 00 | Projet | [`00_Project/`](00_Project/) | Vision, vue d'ensemble |
| 10 | Produit / UX | [`10_Product_UX/`](10_Product_UX/) | Intentions, parcours, grammaires de dégustation |
| 20 | Design / UI | [`20_Design_UI/`](20_Design_UI/) | Design System v2, Component Kit |
| 30 | Engineering | [`30_Engineering/`](30_Engineering/) | Architecture, modèle de données, pièges web/iOS |
| 40 | QA | [`40_QA/`](40_QA/) | Checklist de test |
| 50 | Release | [`50_Release/`](50_Release/) | Lancer en local, mise en ligne, installation iPhone |
| 60 | Décisions | [`60_Decisions/`](60_Decisions/) | Décisions structurantes (1 décision = 1 fichier) |
| 70 | Backlog | [`70_Backlog/`](70_Backlog/) | Roadmap |

---

## Où est la vérité ?

| Sujet | Source de vérité |
|---|---|
| Vue d'ensemble projet | [`00_Project/Overview.md`](00_Project/Overview.md) |
| Parcours Aveugle | [`10_Product_UX/Flows/Blind.md`](10_Product_UX/Flows/Blind.md) |
| Parcours Mémoire | [`10_Product_UX/Flows/Memory.md`](10_Product_UX/Flows/Memory.md) |
| Parcours À plusieurs et niveaux de dégustateur | [`10_Product_UX/Flows/Group.md`](10_Product_UX/Flows/Group.md) |
| Grammaires de dégustation par type de vin | [`10_Product_UX/Tasting_Grammars.md`](10_Product_UX/Tasting_Grammars.md) |
| **Contenu vin** (cépages, régions, appellations, signatures, cas de test) | [`web/knowledge/`](../web/knowledge/README.md) — jamais dans le code |
| Vocabulaire du formulaire (ce que l'on peut cocher) | `web/src/data/wineData.js`, repris par `web/src/data/vocabulary.js` |
| Moteur de pistes et lecture d'étiquette | [`30_Engineering/README.md`](30_Engineering/README.md#base-de-connaissances-et-moteur) |
| Intentions UX & rituels | [`10_Product_UX/UX_Workbench.md`](10_Product_UX/UX_Workbench.md) |
| Textes affichés (micro-copy) | Directement dans `web/src/screens/` — ton : tutoiement, phrases courtes, jamais de jugement |
| Tokens & règles visuelles | [`20_Design_UI/Design_System_v2.md`](20_Design_UI/Design_System_v2.md) → implémentés dans `web/src/styles/tokens.css` |
| Specs composants | [`20_Design_UI/Component_Kit.md`](20_Design_UI/Component_Kit.md) |
| Architecture, routes, pièges | [`30_Engineering/README.md`](30_Engineering/README.md) |
| Modèle de données & format de sauvegarde | [`30_Engineering/Data_Model.md`](30_Engineering/Data_Model.md) |
| Checklist de test | [`40_QA/README.md`](40_QA/README.md) |
| Mise en ligne & installation iPhone | [`50_Release/README.md`](50_Release/README.md) |
| Décisions structurantes | [`60_Decisions/`](60_Decisions/) |
| Roadmap | [`70_Backlog/Roadmap.md`](70_Backlog/Roadmap.md) |

Règle : **un sujet = une source de vérité**. Les autres fichiers pointent vers elle.

En cas de contradiction entre un doc et le code de `web/`, le code fait foi et le doc est à corriger.

---

## Ordre de lecture

1. [`00_Project/Overview.md`](00_Project/Overview.md)
2. [`10_Product_UX/Flows/Blind.md`](10_Product_UX/Flows/Blind.md) + [`Flows/Memory.md`](10_Product_UX/Flows/Memory.md) + [`Flows/Group.md`](10_Product_UX/Flows/Group.md) — les parcours (cœur du produit)
3. [`10_Product_UX/Tasting_Grammars.md`](10_Product_UX/Tasting_Grammars.md) — pourquoi le formulaire change selon le type de vin
4. [`20_Design_UI/Design_System_v2.md`](20_Design_UI/Design_System_v2.md)
5. [`30_Engineering/README.md`](30_Engineering/README.md)
6. [`web/knowledge/README.md`](../web/knowledge/README.md) — la base de connaissances et la façon de l'enrichir
7. [`60_Decisions/README.md`](60_Decisions/README.md) — l'historique des choix, du plus ancien au plus récent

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
    │   ├── INDEX.md         ← sommaire généré (à lire avant d'ouvrir un fichier)
    │   ├── appellations/    ← un fichier par région (france/) et par pays (etranger/)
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
| `main` | Version publiée (v4.5) — chaque push est une mise en ligne chez les testeurs (règles 11 et 12) | https://rouspauviet.github.io/MyWine/ |
| `dev` | Branche de travail (ou celle qu'indique la session) ; fusionnée dans `main` sur demande | — |
| `archive/…` | `archive/v3-derniers-tests` : la v3 telle qu'aux derniers tests sur iPhone · `archive/v2.5` : la version en ligne avant la v4 | Ne pas modifier |

Ce tableau est **la seule source** de l'état du projet : `CLAUDE.md`, la Roadmap et les notes de version y renvoient.

## Où en est-on (2026-12-03)

| Chantier | État | Référence |
|---|---|---|
| Webapp — Aveugle, Mémoire, journal, photos, sauvegarde, PWA hors ligne | ✅ En ligne (v4.3) | [Overview](00_Project/Overview.md) |
| Niveaux (4) + dégustation à plusieurs sans serveur (lien chiffré, QR, code) | ✅ En ligne ; ⏳ à valider à plusieurs sur iPhone | [Group.md](10_Product_UX/Flows/Group.md) |
| Expérience visuelle (révélation mise en scène, cartes, Mon palais, saisie sensorielle, entraînement) | ✅ En ligne | [décision](60_Decisions/2026-11-14-experience-visuelle.md) |
| Dégustation en 3 étapes, région d'abord, Hypothèses qui raisonnent, « Ton souvenir », fin de parcours (Mon journal / Accueil) | ✅ En ligne | [décision](60_Decisions/2026-12-01-hypotheses-qui-raisonnent.md) |
| Photo souvenir ; lecture d'étiquette sur le téléphone en bonus (sans promesse) | ✅ En ligne ; mesurée sur 58 vraies photos | [décision](60_Decisions/2026-12-03-photo-souvenir-lecture-bonus.md) |
| Assistant IA optionnel (clé de l'utilisateur, prêt à un ami) | ✅ En ligne ; ⏳ essai réel de la clé sur iPhone | [décision](60_Decisions/2026-11-13-assistant-ia-optionnel.md) |
| Base de connaissances + moteur de pistes | ✅ En ligne : toute la France (Corse détaillée), 18 pays dont Italie et Espagne complètes — 447 appellations, 104 cépages, cas de test ; 🚧 relecture par des œnologues | [sommaire](../web/knowledge/INDEX.md), [guide](../web/knowledge/README.md), [doutes](../web/knowledge/A_RELIRE.md) |
| « Vin de France » hors appellation | ✅ En ligne | [décision](60_Decisions/2026-12-03-vin-de-france.md) |
| Données publiques : pas de reconnaissance par l'image ; propositions chiffrées (Wine Enthusiast) pour contrôler la base | ✅ | [décision](60_Decisions/2026-12-03-donnees-publiques-reconnaissance-et-base.md) |
| Audit : base en un fichier par région/pays, sommaire généré, moteur 10× plus rapide, un seul index des noms, tests de lecture d'étiquette, docs résumées, icônes allégées | ✅ En ligne (v4.4) | [décision](60_Decisions/2026-12-03-base-en-fichiers-et-sommaire.md) |
| Logogramme : icône, accueil, révélation (le rond se trace puis se ferme), traces de verre dans le journal | ✅ En ligne (v4.4) | [décision](60_Decisions/2026-12-03-logogramme.md) |
| Formulaire complété (sucre, chaleur, bulles, 34 arômes), robe unique, hors ligne fiable, nom de cépage tel qu'écrit, « nouvelle version prête » | ✅ En ligne (v4.5) | [décision](60_Decisions/2026-12-03-formulaire-sucre-chaleur-aromes.md) |
| Vins de référence (~500, mode projet) : couverture du formulaire, justesse du moteur par niveau ; robes en gouttes de vin | ✅ Branche `dev` | [décision](60_Decisions/2026-12-03-vins-de-reference.md) |
| Prochaines étapes | Retours des testeurs ; relecture œnologique ; robe rouge pour les pétillants (Lambrusco) | [Roadmap](70_Backlog/Roadmap.md) |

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
| **Contenu vin** (cépages, régions, appellations, signatures, cas de test) | [`web/knowledge/`](../web/knowledge/README.md) — jamais dans le code ; **sommaire généré** : [`INDEX.md`](../web/knowledge/INDEX.md) |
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

Pour un agent : ne lis que ce dont ta tâche a besoin. Un sujet → sa source de vérité (tableau ci-dessus) ; la base de connaissances → son sommaire d'abord, puis le seul fichier de la région ou du pays concerné.


1. [`00_Project/Overview.md`](00_Project/Overview.md)
2. [`10_Product_UX/Flows/Blind.md`](10_Product_UX/Flows/Blind.md) + [`Flows/Memory.md`](10_Product_UX/Flows/Memory.md) + [`Flows/Group.md`](10_Product_UX/Flows/Group.md) — les parcours (cœur du produit)
3. [`10_Product_UX/Tasting_Grammars.md`](10_Product_UX/Tasting_Grammars.md) — pourquoi le formulaire change selon le type de vin
4. [`20_Design_UI/Design_System_v2.md`](20_Design_UI/Design_System_v2.md)
5. [`30_Engineering/README.md`](30_Engineering/README.md)
6. [`web/knowledge/INDEX.md`](../web/knowledge/INDEX.md) puis [`README.md`](../web/knowledge/README.md) — ce que contient la base, et comment l'enrichir
7. [`60_Decisions/README.md`](60_Decisions/README.md) — l'historique des choix, du plus ancien au plus récent

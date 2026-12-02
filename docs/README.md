# MyWine — Documentation

Nouveau sur le projet ? Lis [`produit.md`](produit.md) (vision, parcours, intentions), puis **Où en est-on** ci-dessous.
Pour un agent : ne lis que ce dont ta tâche a besoin — chaque sujet a une seule source, listée plus bas.

> Le projet a pivoté le 2026-11-13 d'une app native vers une **webapp PWA** ([décision](decisions/2026-11-13-pivot-webapp.md)) ;
> l'ancien code reste dans le dépôt privé `MyWine-archive`.

## Carte du dépôt

```
MyWine/
├── CLAUDE.md                  ← règles non négociables, pour les agents (à lire en premier)
├── README.md                  ← présentation courte, lien vers l'app
├── .github/workflows/         ← deploy.yml (publie main) · knowledge.yml (vérifie la base)
├── .claude/skills/oenologue/  ← skill « oenologue » : rédige la base, lot par lot
├── docs/
│   ├── README.md              ← cette page : carte, état du projet, sources de vérité
│   ├── produit.md             ← vision, parcours, intentions, rituels, questions ouvertes
│   ├── parcours/              ← aveugle.md · memoire.md · a-plusieurs.md (et les niveaux)
│   ├── grammaires.md          ← le formulaire de dégustation, type par type
│   ├── design.md              ← design system et composants
│   ├── marque/                ← le logogramme (source SVG)
│   ├── technique.md           ← architecture, moteur, modèle de données, pièges web/iOS
│   ├── qualite.md             ← tests automatiques et checklist manuelle
│   ├── publier.md             ← vérifier, mettre en ligne, installer, versions
│   ├── roadmap.md
│   └── decisions/             ← une décision par fichier (archives/ : décisions remplacées)
└── web/                       ← l'application (seul code du dépôt)
    ├── knowledge/             ← BASE DE CONNAISSANCES : le contenu vin, en YAML, pour les œnologues
    │   ├── INDEX.md           ← sommaire généré (à lire avant d'ouvrir un fichier)
    │   ├── README.md          ← guide de contribution · A_RELIRE.md : doutes à trancher (généré)
    │   ├── appellations/      ← un fichier par région (france/) et par pays (etranger/)
    │   ├── tests/             ← cas de dégustation, cas d'étiquettes, vins de référence (jamais dans l'app)
    │   └── outils/            ← propositions chiffrées générées (contrôle, pas vérité)
    ├── scripts/               ← vérification de la base, tests d'écrans, chargeurs Node
    ├── public/                ← manifeste PWA, service worker, icônes
    └── src/                   ← React : screens, components, data, utils, db, styles
```

## Branches et publication

| Branche | Rôle | En ligne |
|---|---|---|
| `main` | Version publiée (v4.10.1) — chaque push est une mise en ligne chez les testeurs (règles 11 et 12) | https://rouspauviet.github.io/MyWine/ |
| `dev` | Branche de travail (ou celle qu'indique la session) ; fusionnée dans `main` sur demande | — |
| `archive/…` | `archive/v3-derniers-tests` : la v3 telle qu'aux derniers tests sur iPhone · `archive/v2.5` : la version en ligne avant la v4 | Ne pas modifier |

Ce tableau est **la seule source** de l'état du projet : `CLAUDE.md`, la Roadmap et les notes de version y renvoient.

## Où en est-on (2026-12-03)

| Chantier | État | Référence |
|---|---|---|
| Webapp — Aveugle, Mémoire, journal, photos, sauvegarde, PWA hors ligne | ✅ En ligne (v4.3) | [produit](produit.md) |
| Niveaux (4) + dégustation à plusieurs sans serveur (lien chiffré, QR, code) | ✅ En ligne ; ⏳ à valider à plusieurs sur iPhone | [à plusieurs](parcours/a-plusieurs.md) |
| Expérience visuelle (révélation mise en scène, cartes, Mon palais, saisie sensorielle, entraînement) | ✅ En ligne | [décision](decisions/2026-11-14-experience-visuelle.md) |
| Dégustation en 3 étapes, région d'abord, Hypothèses qui raisonnent, « Ton souvenir », fin de parcours (Mon journal / Accueil) | ✅ En ligne | [décision](decisions/2026-12-01-hypotheses-qui-raisonnent.md) |
| Photo souvenir ; lecture d'étiquette sur le téléphone en bonus (sans promesse) | ✅ En ligne ; mesurée sur 58 vraies photos | [décision](decisions/2026-12-03-photo-souvenir-lecture-bonus.md) |
| Assistant IA optionnel (clé de l'utilisateur, prêt à un ami) | ✅ En ligne ; ⏳ essai réel de la clé sur iPhone | [décision](decisions/2026-11-13-assistant-ia-optionnel.md) |
| Base de connaissances + moteur de pistes | ✅ En ligne : toute la France (Corse détaillée), 18 pays dont Italie et Espagne complètes — 448 appellations (dont 283 avec leur volume de récolte et 249 avec leur lien INAO), 104 cépages, 206 cas de test, 477 vins de référence ; 🚧 relecture par des œnologues | [sommaire](../web/knowledge/INDEX.md), [guide](../web/knowledge/README.md), [doutes](../web/knowledge/A_RELIRE.md) |
| « Vin de France » hors appellation | ✅ En ligne | [décision](decisions/2026-12-03-vin-de-france.md) |
| Données publiques : pas de reconnaissance par l'image ; propositions chiffrées (Wine Enthusiast) pour contrôler la base | ✅ | [décision](decisions/2026-12-03-donnees-publiques-reconnaissance-et-base.md) |
| Audit : base en un fichier par région/pays, sommaire généré, moteur 10× plus rapide, un seul index des noms, tests de lecture d'étiquette, docs résumées, icônes allégées | ✅ En ligne (v4.4) | [décision](decisions/2026-12-03-base-en-fichiers-et-sommaire.md) |
| Logogramme : icône, accueil, révélation (le rond se trace puis se ferme), traces de verre dans le journal | ✅ En ligne (v4.4) | [décision](decisions/2026-12-03-logogramme.md) |
| Formulaire complété (sucre, chaleur, bulles, 34 arômes), robe unique, hors ligne fiable, nom de cépage tel qu'écrit, « nouvelle version prête » | ✅ En ligne (v4.5) | [décision](decisions/2026-12-03-formulaire-sucre-chaleur-aromes.md) |
| Vins de référence (~500, mode projet) : couverture du formulaire, justesse du moteur par niveau ; robes en gouttes de vin ; code et docs réorganisés | ✅ En ligne (v4.6) | [décision](decisions/2026-12-03-vins-de-reference.md) |
| Profil en vagues et carte des saveurs en taches floues ; à la révélation, comparaison à l'appellation | ✅ En ligne (v4.7) | [décision](decisions/2026-12-04-profil-continu.md) |
| Moteur mesuré (`npm run mesure:moteur`) : BASE, température, cloche, vagues, largeurs — aucun gain établi, moteur inchangé ; 11 fiches cépage recalées | ✅ En ligne (v4.7.1) | [décision](decisions/2026-12-04-moteur-mesure-et-vagues.md) |
| Cépages et sucre : noter « liquoreux » oriente vers les cépages de vins doux (cépage en tête 61 → 81 % sur les vins doux) | ✅ En ligne (v4.8) | [décision](decisions/2026-12-04-cepages-doux.md) |
| Carte des saveurs v2 : une carte par type (rouges, blancs, rosés, bulles), raisins blancs et noirs, tache du vrai cépage à la couleur du vin et piste en pointillé ; « piste la plus probable » ; bulles décrites (corps, vivacité) ; carte de Mon palais en pause | ✅ En ligne (v4.8) | [décision](decisions/2026-12-05-carte-des-saveurs-v2.md) |
| Carte : cépages placés d'après leur fiche (pas les assemblages) ; fiches vérifiées sur sources spécialisées | ✅ En ligne (v4.9) | [décision](decisions/2026-12-05-carte-placee-par-cepage.md) |
| Base fondée sur des sources : sucre par couleur et couleurs d'après l'INAO (249 liens), volumes des Douanes (283 appellations), vins de cépage (Alsace…), climat du Rhône nord, 34 couleurs ajoutées, doutes dans les entrées et A_RELIRE généré ; profil des rosés et bulles ; pistes d'origine regroupées ; positions des réponses en un seul endroit ; base dans un fichier à part | ✅ En ligne (v4.10) | [cohérence](decisions/2026-12-05-coherence-de-la-base.md), [profil et pistes](decisions/2026-12-05-profil-roses-bulles-et-pistes-groupees.md) |
| Mémoire rapide : une photo ou un nom, « tu as aimé ? », c'est gardé ; le reste replié ; lecture d'étiquette finie après l'enregistrement | 🚧 Sur `dev` | [décision](decisions/2026-12-06-memoire-rapide.md) |
| Comparaison : la leçon de goût d'abord ; Morgon sans cépage → repère Gamay (Débutant, Amateur, Mémoire) | 🚧 Sur `dev` | [décision](decisions/2026-12-06-comparaison-gout-d-abord.md) |
| Mon palais refondu : ce que tu aimes (phrase, tache sur la carte des saveurs, cépages à essayer), palais à l'aveugle, ce que tu bois | 🚧 Sur `dev` | [décision](decisions/2026-12-06-mon-palais-ce-que-tu-aimes.md) |
| La table : résultats des invités réunis par l'hôte en QR code (ce que la table a perçu, pistes comptées) ; formulaire de l'hôte allégé | 🚧 Sur `dev` | [décision](decisions/2026-12-06-la-table.md) |
| Prochaines étapes | Relecture œnologique (A_RELIRE.md, généré : 73 doutes) ; cahiers de relecture par région (pilote Rhône) ; cahiers des charges INAO en PDF (alcool minimal, règles de sucre — le serveur de documents de l'INAO coupe la connexion depuis le cloud : à déposer à la main) ; couleurs INAO encore absentes (IGP) ; bulles par style ; carte des vins doux | [Roadmap](roadmap.md) |

### Pour reprendre (état au 2026-12-02, v4.10.1)

- **Tests** : `check:knowledge` 206/206 cas, 46/46 étiquettes, 0 erreur, 3 avertissements (écarts connus) ; `test:ecrans` 39/39 ;
  `mesure:moteur` : cépage principal en tête 67 % (88 % dans les 3), appellation 47 % (75 %), origine 38 % (67 %).
- **Sources de la base** : INAO (produits, couleurs, sec/doux — accès réseau `www.inao.gouv.fr` dans l'environnement),
  Douanes (volumes 2023-2024 — `www.douane.gouv.fr`). Scripts de collecte non versionnés : à refaire au besoin
  (recherche INAO par nom d'appellation, pagination ; fichier Douanes « Superficies et volumes déclarés en production »).
- **Règle de contenu** : n'écrire un fait que quand une source le dit ; sinon `doute:` dans l'entrée (A_RELIRE.md est généré).
- **Branches** : `dev` = travail, `main` = en ligne ; anciennes branches distantes à supprimer sur GitHub (`test/winesensed`,
  `v3-visuel`, `claude/focused-dijkstra-ej736p`).

---

## Où est la vérité ?

| Sujet | Source |
|---|---|
| Vision, intentions, rituels | [`produit.md`](produit.md) |
| Parcours Aveugle / Mémoire / À plusieurs et niveaux | [`parcours/`](parcours/aveugle.md) |
| Le formulaire : champs, ordre, niveaux | [`grammaires.md`](grammaires.md) (le pourquoi) → `web/src/data/formulaire.js` (le code, seul endroit) |
| **Contenu vin** | [`web/knowledge/`](../web/knowledge/README.md) — jamais dans le code ; sommaire : [`INDEX.md`](../web/knowledge/INDEX.md) |
| Visuel : tokens, composants | [`design.md`](design.md) → `web/src/styles/tokens.css` |
| Architecture, moteur, données, pièges | [`technique.md`](technique.md) |
| Tests | [`qualite.md`](qualite.md) |
| Mise en ligne, versions | [`publier.md`](publier.md) |
| Décisions (avec leur statut) | [`decisions/`](decisions/README.md) |
| Textes affichés | dans `web/src/screens/` — tutoiement, phrases courtes, jamais de jugement |

En cas de contradiction entre un doc et le code de `web/`, le code fait foi et le doc est à corriger.

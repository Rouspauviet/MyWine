# CLAUDE.md — MyWine

Webapp (PWA) de dégustation de vin — un journal par appareil, données 100% locales, pensée pour iPhone.

Trois usages : **déguster à l'aveugle** en remplissant un formulaire adapté à son niveau, **faire deviner une bouteille à ses invités**, et **garder un souvenir des bouteilles bues** (étiquette, prix, impression).

→ **Lire en premier** : [docs/README.md](docs/README.md) — carte du dépôt, branches, où en est-on, sources de vérité, ordre de lecture

**Branches** : `main` = version en ligne (v4, ex-v3 fusionnée le 2026-12-03) ; on repart de `main`. Travailler sur la branche indiquée par la session ; une étape testée est proposée à la fusion dans `main`. L'ancienne v3 des derniers tests est gardée sur la branche `archive/v3-derniers-tests`, la v2.5 sur `archive/v2.5`.

| Doc essentiel | Lien |
|---|---|
| Vue d'ensemble projet | [docs/00_Project/Overview.md](docs/00_Project/Overview.md) |
| Parcours Aveugle | [docs/10_Product_UX/Flows/Blind.md](docs/10_Product_UX/Flows/Blind.md) |
| Parcours Mémoire | [docs/10_Product_UX/Flows/Memory.md](docs/10_Product_UX/Flows/Memory.md) |
| Parcours À plusieurs + niveaux | [docs/10_Product_UX/Flows/Group.md](docs/10_Product_UX/Flows/Group.md) |
| Grammaires de dégustation | [docs/10_Product_UX/Tasting_Grammars.md](docs/10_Product_UX/Tasting_Grammars.md) |
| Design System v2 | [docs/20_Design_UI/Design_System_v2.md](docs/20_Design_UI/Design_System_v2.md) |
| Engineering | [docs/30_Engineering/README.md](docs/30_Engineering/README.md) |
| Décisions | [docs/60_Decisions/](docs/60_Decisions/) |
| Assistant IA | [docs/30_Engineering/README.md](docs/30_Engineering/README.md#assistant-ia-optionnel) |
| Base de connaissances (contenu vin, éditable par des œnologues) | [web/knowledge/README.md](web/knowledge/README.md) |

## Règles non négociables

1. **Données locales** — les données restent sur l'appareil (IndexedDB). Pas de compte, pas de serveur. Seule exception, volontaire : l'assistant IA, quand l'utilisateur l'a activé avec sa clé et le déclenche, envoie la photo ou la fiche concernée à Anthropic. La dégustation à plusieurs fait voyager la bouteille dans un lien chiffré, pas par un serveur.
2. **Tokens everywhere** — `web/src/styles/tokens.css` pour toutes les valeurs visuelles, jamais de valeur en dur dans `app.css` ou les composants.
3. **Pas de TypeScript** (fichiers `.jsx`).
4. **Pas de refactor UX sans décision** — créer un fichier dans `docs/60_Decisions/`.
5. **Deux modes = deux intentions** — ne jamais mélanger Aveugle et Mémoire. La dégustation à plusieurs est un mode Aveugle dont la vérité vient de l'hôte.
6. **Anti-objectif révélation** — en mode Aveugle, jamais d'info réelle avant l'étape Révélation. Chez un invité, la bouteille reste chiffrée jusqu'au code.
9. **Pas de score ni de classement** — la comparaison est bienveillante ; le niveau adapte le formulaire, il ne juge pas.
7. **Lecture d'étiquette sur l'appareil, au vocabulaire fermé** — la photo est lue sur le téléphone (`web/src/utils/ocr.js`) et le moteur de connaissances (`web/src/utils/knowledge.js`) n'y cherche que ce qu'il connaît (appellations, millésime, producteur) ; dans le doute, il ne devine pas. La photo est d'abord un souvenir : la lecture ne promet rien et ne remplit que les champs vides. L'assistant IA (`web/src/utils/ai.js`) n'est qu'un bonus — décisions [`2026-12-01`](docs/60_Decisions/2026-12-01-lecture-photo-sur-l-appareil.md), [`2026-12-03`](docs/60_Decisions/2026-12-03-photo-souvenir-lecture-bonus.md).
10. **Aucun secret dans le dépôt** — il est public. La clé d'API de l'utilisateur vit dans le navigateur de son appareil, jamais dans un fichier, un test ou un commit. Elle n'en sort que s'il la prête lui-même à un ami, chiffrée dans un lien (jamais dans une invitation de dégustation).
11. **L'app fonctionne entièrement sans clé d'API** — l'assistant IA n'ajoute que du confort.
12. **Tendances, pas vérités** — ce que disent la base de connaissances et l'assistant est présenté comme typique ; un écart n'est jamais une faute. Le contenu vin vit dans `web/knowledge/*.yaml`, jamais en dur dans le code (`npm run check:knowledge`).
8. **Toute évolution du modèle de données reste compatible** avec les fiches et les sauvegardes existantes (valeurs par défaut à la lecture).
13. **Une seule adresse, stable : https://rouspauviet.github.io/MyWine** — des testeurs l'ont dans Safari (et sur l'écran d'accueil) et ne peuvent pas en changer. Toute mise à jour leur arrive par un push sur `main`, à cette adresse : ne jamais changer le chemin de publication (`/MyWine/`, `base` de Vite), le nom ou la portée du service worker, les routes existantes (`#/journal`, `#/entry/:id`…), ni les clés du stockage local (`mywine.apiKey`, `mywine.aiModel`…) : leurs fiches, leur clé d'API et leur réglages doivent survivre à chaque mise à jour. Les liens déjà partagés (invitations, prêt de l'assistant) restent lisibles par les versions suivantes. Un push sur `main` est donc une mise en ligne chez eux : tester avant, et toujours demander.

## Rôle attendu (IA)

- Raisonner en termes d'**intention utilisateur** avant d'écrans.
- **Prendre du recul avant d'avancer sur la lancée** : quand une ressource, une contrainte ou un résultat nouveau apparaît (un jeu de données, un plafond mesuré, un retour de test), présenter les pistes possibles et leurs enjeux, avec une recommandation, plutôt que de seulement prolonger ce qui existe. Exemple : un jeu de 900 000 étiquettes sert d'abord à envisager de *reconnaître* les bouteilles et de nourrir la base, pas seulement à re-mesurer notre lecture.
- Poser des questions si une décision UX a un **impact structurel**.
- Respecter le Design System v2.
- Tester dans le navigateur (viewport mobile) avant de dire que c'est fini.

## Commandes

```bash
cd web
npm install
npm run dev              # http://localhost:5173 (accessible aussi depuis le téléphone sur le même Wi-Fi)
npm run build            # vérifie la base de connaissances puis génère web/dist
npm run check:knowledge  # vérifie la base, rejoue les cas de test (-- --avertissements, -- --couverture)
```

## État actuel (2026-12-03)

| Étape | État |
|---|---|
| App native Expo + OCR (phases 4 → 5.x) | 🗄️ Abandonnée et supprimée — décision [`2026-11-13`](docs/60_Decisions/2026-11-13-pivot-webapp.md) |
| Webapp v2 — parcours Aveugle + Mémoire, journal, photos, prix, sauvegarde | ✅ En ligne : https://rouspauviet.github.io/MyWine/ |
| Niveaux (Débutant / Amateur / Confirmé / Expert) + dégustation à plusieurs sans serveur | ✅ À valider en conditions réelles |
| Guidage par niveau — décisions [`2026-11-14`](docs/60_Decisions/2026-11-14-guidage-par-niveau.md), [`2026-12-01`](docs/60_Decisions/2026-12-01-hypotheses-qui-raisonnent.md) | ✅ En ligne (v4) : région d'abord, écran Hypothèses qui raisonne, pistes du moteur par niveau ; reste la Comparaison par niveau |
| Fiche "Pour comprendre", leurres plausibles, indices, mot de l'hôte | ✅ |
| Partage de l'assistant avec un ami (lien chiffré + code de 8 lettres) | ✅ À valider entre deux iPhone |
| Assistant IA optionnel (lecture d'étiquette, profil attendu) | ✅ Testé contre la vraie API sur une étiquette simple ; étiquettes difficiles à valider |
| v4 en ligne sur `main` ; testeurs extérieurs (dont un avec sa propre clé d'API) sur l'adresse stable — règle 13 | ⏳ **En cours** : retours des testeurs traités sur la branche de travail, puis mis en ligne sur demande |
| Parcours « clé d'API » de la v4 | ✅ Testé avec une fausse API (lecture d'étiquette, 2 photos, invitation préparée, clé refusée) ; reste un essai réel sur iPhone |
| Fin de parcours : boutons « Mon journal » / « Accueil » | ✅ Sur la branche de travail, pas encore sur `main` |
| Données publiques — décision [`2026-12-03`](docs/60_Decisions/2026-12-03-donnees-publiques-reconnaissance-et-base.md) | ✅ Reconnaissance par l'image écartée (WineSensed, Open Food Facts) ; propositions chiffrées pour la base tirées de ~20 000 notes Wine Enthusiast (`web/knowledge/propositions/`), lues par le skill `oenologue` |
| Test sur iPhone à plusieurs (QR code, code de révélation, partage) | ⏳ Avec les testeurs |
| Expérience visuelle v3 — décision [`2026-11-14`](docs/60_Decisions/2026-11-14-experience-visuelle.md) | ✅ En ligne (v4) : révélation mise en scène, profil comparé, cartes (France, saveurs), "Mon palais", fiche cépage, saisie sensorielle, entraînement, résultat en image. À valider sur iPhone avec d'autres utilisateurs |
| Moteur de connaissances — décisions [`2026-12-01`](docs/60_Decisions/2026-12-01-moteur-de-connaissances.md), [`2026-12-02`](docs/60_Decisions/2026-12-02-modele-de-connaissances-probabiliste.md) | ✅ En ligne (v4) : base YAML éditable par des œnologues, signatures et fréquences, moteur de pistes, photo souvenir avec lecture d'étiquette en bonus. **Toute la France décrite** (14 régions, 304 appellations, 63 cépages, 109 cas) par le skill `oenologue` — tout « à relire » par des œnologues (`web/knowledge/A_RELIRE.md`) |
| Pays étrangers — décision [`2026-12-03`](docs/60_Decisions/2026-12-03-pays-etrangers.md) | ✅ En ligne (v4.3) : 18 pays décrits, le moteur raisonne sur un pays choisi ; relu, Italie (61 appellations) et Espagne (36) complétées, sol volcanique ; à relire |
| Corse détaillée | ✅ En ligne (v4.3) : une signature par dénomination, Coteaux du Cap Corse, écritures corses (Vermentinu…), Biancu Gentile et Carcaghjolu Neru, 16 cas ; à relire |
| « Vin de France » — décision [`2026-12-03`](docs/60_Decisions/2026-12-03-vin-de-france.md) | ✅ En ligne (v4.2) : catégorie hors appellation sans profil, lue sur l'étiquette sans deviner d'appellation, non comparée à la révélation |
| Mode sombre, suite des statistiques | Backlog — voir [Roadmap](docs/70_Backlog/Roadmap.md) |

L'ancien code (`mobile/`, pipeline OCR) et tout l'historique d'avant le pivot sont conservés dans le dépôt privé `MyWine-archive`. Ce dépôt-ci repart d'un historique vierge.

## How we work

**Priorités** : P0 = bloquant · P1 = important · P2 = amélioration.

**Décision structurante** : créer `docs/60_Decisions/YYYY-MM-DD-titre-court.md` avec `## Contexte / ## Décision / ## Conséquences`.

**Commit** : l'IA peut commiter et pousser sur la branche de travail sans demander, par lots cohérents (une étape terminée et testée), pas à chaque petite modification. Toujours demander avant de pousser sur `main` ou de fusionner.
**Langue** : Français pour les échanges et les commentaires de code.

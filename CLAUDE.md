# CLAUDE.md — MyWine

Webapp (PWA) de dégustation de vin — un journal par appareil, données 100% locales, pensée pour iPhone.
Trois usages : **déguster à l'aveugle** avec un formulaire adapté à son niveau, **faire deviner une bouteille à ses invités**, **garder un souvenir des bouteilles bues**.

## Où trouver quoi (ne lire que ce dont la tâche a besoin)

| Besoin | Lire |
|---|---|
| Carte du dépôt, branches, **état du projet** (seule source), sources de vérité | [docs/README.md](docs/README.md) |
| Contenu vin : **sommaire d'abord**, puis le fichier de la région ou du pays | [web/knowledge/INDEX.md](web/knowledge/INDEX.md) → `web/knowledge/appellations/{france,etranger}/*.yaml` ; format : [README](web/knowledge/README.md) |
| Architecture du code, moteur, pièges web/iOS | [docs/30_Engineering/README.md](docs/30_Engineering/README.md) |
| Parcours (Aveugle, Mémoire, À plusieurs) | [docs/10_Product_UX/Flows/](docs/10_Product_UX/Flows/) |
| Visuel | [docs/20_Design_UI/Design_System_v2.md](docs/20_Design_UI/Design_System_v2.md) |
| Pourquoi c'est ainsi (décisions, avec leur statut) | [docs/60_Decisions/README.md](docs/60_Decisions/README.md) |
| Rédiger la base comme un œnologue | skill `oenologue` (`.claude/skills/oenologue/SKILL.md`) |

**Branches** : `main` = version en ligne. Travailler sur la branche indiquée par la session ; une étape testée est proposée à la fusion dans `main`. Archives : `archive/v3-derniers-tests`, `archive/v2.5`.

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
npm run check:knowledge  # vérifie la base, rejoue les cas, régénère knowledge/INDEX.md (-- --avertissements, -- --couverture)
```

## How we work

**Priorités** : P0 = bloquant · P1 = important · P2 = amélioration.

**Décision structurante** : créer `docs/60_Decisions/YYYY-MM-DD-titre-court.md` avec `## Contexte / ## Décision / ## Conséquences`.

**Commit** : l'IA peut commiter et pousser sur la branche de travail sans demander, par lots cohérents (une étape terminée et testée), pas à chaque petite modification. Toujours demander avant de pousser sur `main` ou de fusionner.
**Langue** : Français pour les échanges et les commentaires de code.

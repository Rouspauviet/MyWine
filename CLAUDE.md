# CLAUDE.md — MyWine

Webapp (PWA) de dégustation de vin — un journal par appareil, données 100% locales, pensée pour iPhone.
Trois usages : **déguster à l'aveugle** avec un formulaire adapté à son niveau, **faire deviner une bouteille à ses invités**, **garder un souvenir des bouteilles bues**.

> **Branche `design` : chantier de refonte en cours.** Avant toute chose, lire [docs/chantier-design/PLAN.md](docs/chantier-design/PLAN.md)
> (mandat, garde-fous, phases, journal d'avancement à tenir à jour). Ce bloc n'existe que sur la branche `design`.
>
> **Skills design : obligatoires pour tout travail visuel ou d'écran** (`.claude/skills/`, provenance dans `PROVENANCE.md`).
> Les invoquer réellement (outil Skill) à chaque lot, jamais « de mémoire », et dire dans le compte rendu lequel a servi
> et ce qu'il a changé.
> - `frontend-design` : avant de coder, un plan (couleurs, typographie, mise en page), confronté à sa liste de tics,
>   puis une critique sur captures.
> - `redesign-existing-projects` : l'audit d'un écran existant avant de le retoucher.
> - `ui-ux-pro-max` : des recherches ciblées (`--domain ux`, `--domain color`…) et la check-list avant livraison
>   (`references/pro-rules.md`) : cibles de 44 px, contrastes, 375 px, mouvement réduit, grande taille de texte.
> - `design-taste-frontend` : les réglages originalité, mouvement, densité et sa liste de tics (sans Tailwind ni framer-motion).
> - `minimalist-ui` : la retenue, un seul geste fort par écran (sans sa palette froide).
>
> **Tranché avec les skills le 2026-12-03, à ne pas défaire :**
> - Pas de fond crème avec une grande serif et un petit accent terre cuite (tic n° 1 de `frontend-design`).
>   **La couleur est un champ entier, jamais un simple accent.**
> - Pas de capitales au-dessus des titres, pas de points médians, pas de « → » dans les boutons, pas de libellé
>   au-dessus d'un titre, pas de cartes identiques en série.
> - L'écran ne montre que ce qu'il faut pour agir : pas de nom d'app ni de phrase de présentation.
>
> **Plan en cours** : section « Plan en cours » de `docs/chantier-design/PLAN.md` (la page du verre, 5 lots, dans l'ordre). La relire
> avant tout travail de design.

## Où trouver quoi (ne lire que ce dont la tâche a besoin)

| Besoin | Lire |
|---|---|
| Carte du dépôt, branches, **état du projet** (seule source), sources de vérité | [docs/README.md](docs/README.md) |
| Contenu vin : **sommaire d'abord**, puis le fichier de la région ou du pays | [web/knowledge/INDEX.md](web/knowledge/INDEX.md) → `web/knowledge/appellations/{france,etranger}/*.yaml` ; format : [README](web/knowledge/README.md) |
| Architecture du code, moteur, pièges web/iOS | [docs/technique.md](docs/technique.md) |
| Parcours (Aveugle, Mémoire, À plusieurs) | [docs/parcours/](docs/parcours) |
| Le formulaire de dégustation (champs, ordre, niveaux) | [docs/grammaires.md](docs/grammaires.md) → code : `web/src/data/formulaire.js` (seul endroit) |
| Visuel | [docs/design.md](docs/design.md) |
| Pourquoi c'est ainsi (décisions, avec leur statut) | [docs/decisions/README.md](docs/decisions/README.md) |
| Rédiger la base comme un œnologue | skill `oenologue` (`.claude/skills/oenologue/SKILL.md`) |

**Branches** : `main` = version en ligne ; `dev` = branche de travail (ou celle qu'indique la session), fusionnée dans `main` sur demande. Archives : `archive/v3-derniers-tests`, `archive/v2.5`.

## Règles non négociables

### Vie privée et données
1. **Tout reste sur l'appareil.** Pas de compte, pas de serveur : les fiches vivent dans le navigateur (IndexedDB). Une dégustation à plusieurs voyage dans un lien chiffré, jamais par un serveur.
2. **L'IA est un bonus, jamais une dépendance.** L'app fonctionne entièrement sans clé d'API. La clé de l'utilisateur reste dans son navigateur ; elle n'en sort que s'il la prête lui-même à un ami, chiffrée dans un lien (jamais dans une invitation). L'IA n'envoie à Anthropic que la photo ou la fiche que l'utilisateur lui confie.
3. **Le dépôt est public : ni secret, ni donnée personnelle.** Aucune clé, aucune photo ou bouteille d'un utilisateur dans un fichier, un test ou un commit. Les tests utilisent des bouteilles publiques.

### Produit
4. **Deux intentions, jamais mélangées** : Aveugle (deviner, apprendre) et Mémoire (garder un souvenir). La dégustation à plusieurs est un mode Aveugle dont la vérité vient de l'hôte.
5. **Rien de réel avant la révélation.** En Aveugle, aucune info sur la vraie bouteille avant l'étape Révélation ; le moteur ne lit que les notes du joueur ; chez un invité, la bouteille reste chiffrée jusqu'au code.
6. **Bienveillance, pas de jugement.** Pas de note globale ni de classement entre personnes ; on dit « juste, proche, à revoir » champ par champ, et le niveau adapte l'aide sans juger.
7. **La photo est un souvenir ; la lire est un bonus.** Lue sur le téléphone, elle n'y cherche que ce que la base connaît, ne remplit que les champs vides et, dans le doute, ne devine rien.
8. **Pas de changement d'expérience sans décision écrite** dans `docs/decisions/`.

### Contenu vin
9. **Des tendances, pas des vérités.** Ce que disent la base et l'IA est présenté comme typique ; un écart n'est jamais une faute (un Vin de France s'écarte souvent volontairement).
10. **Le contenu vin vit dans la base, jamais dans le code** (`web/knowledge/`). Rien d'inventé : ni producteur, ni appellation, ni millésime fictifs. Ce qui est rédigé sans relecture porte `statut: à relire` ; une entrée `relu` par un œnologue ne se modifie pas.

### Publication
11. **Une seule adresse, stable : https://rouspauviet.github.io/MyWine.** Le chemin de publication (`/MyWine/`, `base` de Vite), le nom et la portée du service worker, les routes (`#/journal`, `#/entry/:id`…), les clés du stockage local (`mywine.apiKey`, `mywine.aiModel`…) et le format des liens partagés (invitations, prêt de l'assistant) ne changent jamais. Les fiches et sauvegardes existantes restent lisibles par chaque nouvelle version (valeurs par défaut à la lecture).
12. **Un push sur `main` est une mise en ligne chez les testeurs : on teste avant, et on demande toujours.** Testé = `npm run check:knowledge` et `npm run test:ecrans` réussis, et les écrans touchés vérifiés en vue mobile.

### Conventions
JavaScript sans TypeScript (`.jsx`) · toute valeur visuelle (couleurs, tailles, durées) en token dans `web/src/styles/tokens.css` · une source de vérité par sujet · ce qui est généré (`knowledge/INDEX.md`, `knowledge/A_RELIRE.md`) ne s'écrit jamais à la main.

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
npm run test:ecrans      # après build : parcourt les écrans clés en taille iPhone, hors ligne compris
npm run mesure:moteur    # mode projet : justesse et calibration du moteur sur les vins de référence, par réglage
```

## How we work

**Priorités** : P0 = bloquant · P1 = important · P2 = amélioration.

**Décision structurante** : créer `docs/decisions/YYYY-MM-DD-titre-court.md` avec `## Contexte / ## Décision / ## Conséquences`.

**Commit** : l'IA peut commiter et pousser sur la branche de travail sans demander, par lots cohérents (une étape terminée et testée), pas à chaque petite modification. Toujours demander avant de pousser sur `main` ou de fusionner.
**Langue** : Français pour les échanges et les commentaires de code.

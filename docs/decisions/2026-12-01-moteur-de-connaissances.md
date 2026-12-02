# 2026-12-01 — Un moteur de connaissances embarqué ; la clé d'API ne sert qu'au bonus

## Contexte

- Sans clé d'API, la Révélation en solo ne remplissait rien : seule l'IA savait lire l'étiquette, et l'app ne connaissait rien d'une bouteille à partir de son appellation.
- Une clé expirée faisait échouer la lecture automatique à chaque photo, sans rien proposer d'autre.
- La règle 11 (« l'app fonctionne entièrement sans clé ») était respectée à la lettre, mais l'expérience sans clé restait pauvre. Or presque personne n'aura de clé : un invité n'en a jamais.
- L'app contient déjà le début d'une IA « à l'ancienne », sans réseau : une base de cépages (`data/wineKnowledge.js`), des profils fins (`data/grapeProfiles.js`), un raisonnement qui part des notes du joueur (`utils/reasoning.js`), des leurres et des indices tirés de la base (`utils/session.js`).

## Décision

1. **Tout ce qui aide à déguster, deviner et comprendre doit venir d'une base de connaissances embarquée dans l'app** : des faits, et des règles qui en tirent des conclusions. Elle fonctionne sans clé, sans réseau, et chez un invité.
2. **La clé d'API n'est qu'un bonus de confort** : lire une étiquette en photo, et ce qui est propre à une cuvée précise. Elle ne doit jamais être nécessaire, ni gêner quand elle manque ou expire.
3. **Une clé refusée** (expirée, supprimée, sans crédit) est reconnue : l'app le dit une fois, puis n'essaie plus rien toute seule jusqu'à ce qu'on la change. Les Paramètres l'indiquent.
4. **On construit la base par chantiers successifs, ensemble**, avec le propriétaire du produit qui valide le contenu. Chaque fait reste une **tendance** (règle 12) : un vin peut s'en écarter.

### Organisation de la base

| Couche | Contenu | Où |
|---|---|---|
| Faits | Cépages (profil sensoriel), régions (climat, voisines, cépages typiques par couleur), pays, appellations, sols | `web/src/data/` |
| Règles | Ce que les notes du joueur suggèrent ; ce qu'une appellation implique (couleur, cépages, région) ; les leurres plausibles, les indices, le profil attendu d'une bouteille | `web/src/utils/` |
| Pédagogie | Petits cours, fiche « Pour comprendre », explications des écarts | à côté des faits, en phrases courtes |

### Chantiers, dans l'ordre proposé

1. ✅ **Cépages typiques par région et par couleur**, pour le petit cours du Débutant (`data/regionGrapes.js`).
2. ✅ **Appellation → couleur(s), cépages typiques, région** pour les 255 AOC de la base (`data/appellationProfiles.js`). Taper « Saint-Émilion » remplit la fiche sans clé. À relire et compléter avec les cahiers des charges de l'INAO (données publiques).
2 bis. ✅ **Lire le texte d'une étiquette** scanné par l'iPhone : décision [2026-12-01 — Étiquette sans IA](archives/2026-12-01-etiquette-sans-ia.md).
3. **Le profil attendu, les indices et les leurres préparés par la base** pour la dégustation à plusieurs, ce que fait aujourd'hui l'assistant de l'hôte. L'assistant ne ferait plus que les affiner.
4. **Plus de cépages** : de 30 à environ 60, dont les cépages locaux déjà cités par les petits cours (Savagnin, Mondeuse, Niellucciu…).
5. **Sols et terroirs** pour le bonus du Confirmé : ce que le calcaire, l'argile, le granit, le schiste changent dans le verre, et où on les trouve.
6. **Grandes régions étrangères** (Italie, Espagne, Allemagne, Nouveau Monde) pour le petit cours.

## Conséquences

- La base grossit dans le dépôt, en fichiers de données lisibles et relus. Pas de serveur, pas de téléchargement : elle voyage avec l'app.
- La qualité du contenu devient le cœur du produit : chaque chantier passe par une relecture du propriétaire avant d'être publié.
- La lecture d'étiquette par photo reste réservée à l'assistant (pas de lecture d'étiquette faite maison, décision du pivot). Sans clé, la saisie rapide de l'appellation, enrichie par la base, joue ce rôle.
- La taille de l'app augmente un peu à chaque chantier ; au-delà de quelques centaines de Ko, charger la base à la demande.

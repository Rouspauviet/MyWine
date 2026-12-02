# Mon palais : plusieurs styles aimés, pas une moyenne

**Statut : proposée le 2026-12-02 — prototypes sur `dev` (`#/palate?vue=…`), à trancher.** Complète
[Mon palais : ce que tu aimes](2026-12-06-mon-palais-ce-que-tu-aimes.md).

## Contexte

Avec 50 bouteilles et 15 à 20 cépages, **une seule tache** « Ce que tu aimes » fait la moyenne de goûts distincts.
Exemple (journal fictif) : quelqu'un qui aime les Pinot Noir et Gamay *et* les Grenache et Mourvèdre, mais pas les
Bordeaux. La tache tombe entre les deux, sur ce qu'il aime le moins ; « À essayer » propose Dolcetto, Bobal,
Sciaccarellu (le milieu de la carte, inconnus du grand public).

## Options prototypées

- **A · Une tache** (actuel) : simple, mais fausse dès que les goûts sont multiples.
- **B · Constellation** : une bulle par cépage bu (taille = bouteilles, couleur = note moyenne). Répond à
  « quels cépages ? », montre aussi ce qu'on aime moins. Lisible à 15 cépages, chargé au-delà.
- **C · Plusieurs taches** : les vins aimés regroupés par proximité sur la carte, jusqu'à 3 styles nommés
  (« 1 · Légers et vifs — Pinot Noir ×4, Gamay ×4 »), chacun avec ses cépages et ses « À essayer » ; puis
  « Tu notes moins : Merlot, Malbec ».
- **D · Familles de style** (sans carte) : les quatre quarts de la carte, nombre de vins et note moyenne. Très
  lisible, mais une famille mélange ce qu'on aime et ce qu'on n'aime pas (Grenache et Bordeaux dans « puissants et ronds »).

Assemblages, dans B, C et D : une bouteille est placée au milieu de ses cépages (Châteauneuf : Grenache, Syrah,
Mourvèdre) et compte pour chacun.

## Recommandation

**C**, qui répond à la question de l'écran (quel style j'aime) même quand il y en a plusieurs, et garde les cépages
en mots sous la carte. B pourrait devenir un second regard (« par cépage ») si le besoin apparaît.

## Limites connues

- Les mots d'un style viennent de la place typique des cépages sur la carte, relative au centre de la carte :
  un Bordeaux s'y dit « rond » face au Nebbiolo. Tendance, pas vérité (règle 9).
- « À essayer » prend les cépages les plus proches du style, connus ou non : à restreindre aux cépages courants
  (`frequence` de la base) avant mise en ligne.

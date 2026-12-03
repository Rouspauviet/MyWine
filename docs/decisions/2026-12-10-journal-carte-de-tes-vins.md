# 2026-12-10 — Journal : la carte de tes vins

## Contexte
Point 3 du plan du chantier design. Le journal était une liste ; le compte des vins était un libellé au-dessus du
titre, et Mon palais une icône de graphique.

## Décision
- En haut, sur le champ terre cuite, **la carte de France de tes vins**, sur une plaque de lin : un point par région,
  sa taille suit le nombre de bouteilles. Dessous, une phrase : combien de vins, dans combien de régions, combien
  hors de la carte.
- **Toucher une région ne garde qu'elle** dans la liste ; la toucher encore rend tout.
- Sur la feuille : la recherche, les filtres et le livre de cave numéroté, inchangés.
- Mon palais devient un lien écrit dans l'en-tête.

## Conséquences
- `Journal.jsx` ; `FranceMap` écrit « Bordeaux 3 » (plus de point médian), aussi dans Mon palais.
- `?q=` (recherche venue de Mon palais) fonctionne toujours.

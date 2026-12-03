# 2026-12-10 — La longueur au geste

## Contexte
Point 4 du plan du chantier design. La longueur se choisissait sur une jauge (courte, moyenne, longue), alors qu'on
la mesure en vrai en comptant les secondes pendant lesquelles le goût reste après avoir avalé (les caudalies).

## Décision
- Au-dessus de la jauge Longueur, un rond d'encre : **on garde le doigt posé tant que le goût reste, on lâche quand
  il s'efface**. Un anneau se remplit, les secondes s'écrivent.
- Moins de 4 s : courte ; de 4 à 8 s : moyenne ; au-delà : longue. Un simple toucher (moins d'une demi-seconde) ne
  compte pas. Au clavier, la barre d'espace tenue fait de même.
- La jauge reste en dessous pour choisir directement, ou corriger.

## Conséquences
- `FinishHold` dans `components/Sensory.jsx`, branché sur le champ `finish` de `Tasting.jsx`. Valeurs inchangées.
- Les secondes ne sont pas enregistrées : la fiche garde courte, moyenne ou longue.

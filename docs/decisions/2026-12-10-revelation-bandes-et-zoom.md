# 2026-12-10 — Révélation : arracher les bandes, la carte zoome sur le vrai lieu

## Contexte
La révélation était une liste de cartes « Révéler : le pays ». Le plan du chantier design (point 2) reprend l'idée de
la page « Idées d'expérience » : la bouteille masquée de l'accueil, dont on arrache les bandes.

## Décision
- En haut, sur le champ terre cuite, **la bouteille masquée** : une bande de papier par réponse, posée sur
  l'étiquette (le nom en haut, puis l'appellation, la région, le pays, le cépage, le millésime, comme une vraie
  étiquette).
- On **arrache les bandes dans l'ordre**, du plus large au plus précis : pays, région, appellation, cépage,
  millésime, puis le nom. On peut toucher la bande, ou le bouton du bas. La bande suivante dépasse un peu. « Tout
  révéler » saute la séquence.
- Sous la bande arrachée, la vraie réponse s'écrit sur l'étiquette. Sur la feuille, la réponse s'ajoute en tête :
  ce que tu pensais, et juste, proche ou à revoir.
- Dès que la région est connue, **la carte de France zoome** sur le vrai lieu, avec ton idée épinglée et reliée par
  un trait. La carte des saveurs s'allume au cépage, comme avant.
- Rien de réel n'est dans la page avant que sa bande soit arrachée (règle 5).

## Conséquences
- `RevealSequence.jsx` réécrit ; `FranceMap` accepte `zoom` (cadrage animé sur la bouteille et ton idée).
- Le type de vin n'a plus de bande : il est connu depuis le début de la dégustation et figure dans la comparaison.
- Mouvement réduit : la bande disparaît sans s'envoler et la carte se cadre sans animation.

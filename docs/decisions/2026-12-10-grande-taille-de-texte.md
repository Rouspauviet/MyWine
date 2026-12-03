# 2026-12-10 — Le texte suit la taille choisie sur le téléphone

## Contexte
Check-list `ui-ux-pro-max` du lot 5 du chantier design : toutes les tailles de texte étaient en pixels. Une personne
qui grossit le texte de son iPhone (Réglages, Affichage et luminosité, Taille du texte) ne voyait aucun changement dans
l'app. Le journal, lui, n'avait que le bas de l'écran pour sa liste, la carte prenant le haut.

## Décision
- **Les tailles de texte sont en rem**, sur une base de 17 px (la taille par défaut d'iOS). Sur iPhone, la racine prend
  la taille de la police « corps » du système, qui suit le réglage du téléphone ; ailleurs, 17 px pour un navigateur à
  16 px. À la taille par défaut, l'app est identique au pixel près.
- **Les titres grandissent moins** : plafonnés à environ 1,4 fois leur taille. Le titre d'en-tête et le lien d'en-tête
  (« Mon palais ») grandissent peu, comme une barre de navigation.
- Aux grandes tailles, rien ne se coupe : étoiles, niveaux et lignes d'information passent à la ligne.
- Un champ de saisie ne descend jamais sous 16 px (sinon Safari zoome).
- **Journal** : la carte de tes vins se replie dès qu'on descend dans la liste, et revient quand on remonte en haut.
  La phrase du champ (« 12 vins, dans 4 régions de France ») reste.

## Conséquences
- `tokens.css` : `--f-*` en rem, `--f-header`, `--f-root` ; `app.css` : la racine `html` et les règles de passage à
  la ligne. Toute nouvelle taille de texte passe par un token `--f-*`, jamais en px.
- Vérifié en 375 px à 17, 23 et 28 px de texte de base : aucun débordement horizontal, aucune erreur.
- `Body` accepte `onScroll` ; `Journal.jsx` tient l'état `folded`.

# Profil comparé des rosés et des bulles ; pistes d'origine regroupées

**Statut : validée le 2026-12-02 — sur `dev` (profil des rosés et bulles, pistes d'origine regroupées ; test d'écran ajouté).**

## Contexte

- Les rosés et les bulles ont une carte des saveurs depuis la v4.8, mais pas de profil comparé à la révélation
  (seulement les rouges et les blancs). Leurs signatures décrivent désormais corps et vivacité.
- Les pistes d'origine sont souvent quasi à égalité (ex. un blanc sec et vif : Loire 26 %, Bourgogne 25 %,
  Alsace 19 %) ; une liste ordonnée suggère une hiérarchie qui n'existe pas, et la première piste d'origine n'est
  juste qu'une fois sur deux (décision moteur-mesure-et-vagues).

## Décision proposée

1. **Profil comparé pour les rosés et les bulles** : deux vagues (corps, vivacité), comparées à l'appellation
   révélée si sa signature les décrit, sinon au cépage dans ce type de vin (Grenache en rosé…). Mêmes mots qu'ailleurs.
2. **Pistes d'origine regroupées** : au lieu d'une liste « piste possible » × 3, une phrase « Plutôt Loire,
   Bourgogne ou Alsace » qui réunit les origines les plus probables jusqu'à environ deux chances sur trois, avec une
   barre et « à peu près 7 chances sur 10 d'après tes notes ». Une origine nettement devant reste seule
   (« Plutôt Bourgogne »). Toucher le groupe déplie la liste pour choisir.

## Conséquences

- Rosés et bulles ont la même pédagogie que rouges et blancs.
- Les pistes disent honnêtement l'incertitude, sans fausse hiérarchie ; le choix reste au dégustateur.

## Plan de test

`test:ecrans` : profil à vagues à la révélation d'un rosé et d'un pétillant ; à l'étape Hypothèses, la phrase
groupée et sa barre, la liste au toucher ; vue iPhone. `mesure:moteur` inchangé (affichage seulement).

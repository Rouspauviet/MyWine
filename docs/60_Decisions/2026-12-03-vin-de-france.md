# 2026-12-03 — « Vin de France » : hors appellation, souvent par choix

**Statut : adoptée.**

## Contexte

Des vignerons sortent volontairement du cahier des charges de leur appellation (un cépage, un assemblage
ou une méthode non autorisés) et vendent en « Vin de France ». Leur vin vient bien d'un lieu
(un vigneron de Cornas reste dans le Rhône), mais il n'a pas d'appellation, et rien n'y est « typique ».
Sans traitement, la lecture d'étiquette pouvait prendre un nom de lieu de la cuvée pour une appellation,
et la comparaison comptait « Cornas » comme une erreur face à « Vin de France ».

À ne pas confondre : un blanc fait en Médoc n'est pas un Vin de France, c'est un AOC Bordeaux blanc.

## Décision

1. **Catégorie connue de la base, sans profil** : `Vin de France` (type `VSIG`, vin sans indication
   géographique) dans `appellations.yaml`, sans région, sans couleurs ni signature. Le moteur ne la
   propose jamais comme piste ; elle ne déduit que le pays.
2. **Lecture d'étiquette** : si « Vin de France » est écrit (et pas de mention légale « Appellation …
   Contrôlée »), l'appellation est « Vin de France » et aucune autre n'est cherchée dans le texte ;
   le producteur ne donne pas non plus son appellation. Cépage, millésime, producteur restent lus.
3. **Lieu ≠ appellation** : la région se saisit à la main (le formulaire le rappelle). À la révélation,
   l'appellation d'un Vin de France n'est pas comparée ; le pays, la région et les cépages le sont.
4. **Pour comprendre** : une phrase rappelle que l'écart aux vins typiques de la région est sans doute voulu.

## Conséquences

- Aucune donnée existante ne change ; une fiche « Vin de France » saisie avant reste lisible.
- Même idée possible plus tard pour les IGP qui sortent des usages de leur région.

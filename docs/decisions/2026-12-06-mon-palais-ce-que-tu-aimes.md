# Mon palais : ce que tu aimes, et pourquoi

**Statut : validée le 2026-12-02 (refonte demandée) — appliquée sur `dev`.** Remplace la carte de Mon palais mise en
pause par la [carte des saveurs v2](2026-12-05-carte-des-saveurs-v2.md).

## Contexte

Le « pourquoi » de MyWine : apprendre à reconnaître ce qu'on aime et pourquoi. Mon palais est le seul écran où se
rejoignent l'Aveugle et la Mémoire, mais il ne répondait qu'en listes : types bus, cépages bus, cépages « les mieux
notés » (au moins deux notes du même cépage), justesse à l'aveugle. Il ne disait pas **quel style de vin** on aime,
et sa carte des saveurs (un point par cépage bu) était illisible avec 50 bouteilles et 20 cépages.

## Décision

L'écran répond à trois questions, dans cet ordre :

1. **Ce que tu aimes** — par type de vin (rouges, blancs, rosés, bulles), dès **3 vins aimés** (4 ou 5 étoiles, ou
   coup de cœur), en Aveugle comme en Mémoire :
   - une phrase : « Tes rouges préférés sont plutôt légers et vifs » — d'après la place typique de chaque vin aimé
     sur la carte des saveurs (celle de son cépage ; sinon du cépage d'une appellation à cépage unique), comparée au
     centre de la carte ;
   - **une seule tache**, « Ce que tu aimes », sur la carte des saveurs du type : là où se trouvent tes vins aimés.
     Tes bouteilles y sont des points d'encre (pleins : aimées ; creux : les autres). Les cépages restent les repères
     habituels ;
   - **À essayer** : jusqu'à trois cépages au cœur de cette tache que ton journal n'a pas encore ;
   - les mots de ton **ressenti** les plus fréquents sur ces vins (« Frais, Élégant »).
   Avant 3 vins aimés : une phrase qui dit combien il en manque.
2. **Ton palais à l'aveugle** — ce que tu reconnais (justes, proches, à revoir par champ) et tes penchants de
   perception, réunis.
3. **Ce que tu bois** — types, cépages, tour de France, hors de France, coups de cœur.

Toujours un portrait, jamais un bulletin : pas de score, pas de comparaison avec d'autres.

## Conséquences

- Code : `utils/palate.js` (`tastes` par type), `FlavorMap` accepte une zone et des points (`zone`, `mine`, `named`),
  `Palate.jsx` réordonné. Aucune donnée nouvelle : tout est calculé à l'affichage depuis le journal.
- La position d'un vin est celle de son cépage (fiche), pas la perception du dégustateur : la même bouteille est au
  même endroit en Aveugle et en Mémoire. Une bouteille sans cépage connu (ni déductible de l'appellation) ne compte pas.

## Plan de test

`test:ecrans` : avec trois rouges aimés, la phrase, la tache « Ce que tu aimes » et « À essayer » s'affichent, sans
chevauchement de noms ; sans vins aimés, l'invitation. Vue iPhone de Mon palais.

# 2026-12-01 — La région d'abord, un bonus par niveau, et le souvenir après la Révélation

Fait suite à [2026-11-14 — Guider la dégustation, niveau par niveau](2026-11-14-guidage-par-niveau.md), après les essais de dégustation à plusieurs.

## Contexte

- **Les vrais débutants ne savent pas choisir un cépage**, même guidés pas à pas : ils n'ont aucune idée de ce que les noms recouvrent. Le raisonnement en trois marches (climat, style, cépage) était trop exigeant pour eux.
- **Pour un Français, la région est plus facile à deviner que le cépage.** Or elle était optionnelle et placée après le cépage, à tous les niveaux. (Pour un public américain, c'est l'inverse : à rouvrir le jour où l'app vise ce public.)
- **L'étape 4/4 « Style »** (plaisir immédiat, gastronomique…) arrivait à la fin d'un formulaire de devinettes : les joueurs y cherchaient encore « la bonne réponse », alors que cette étape relève du journal, du souvenir. Le mot « Style » ne disait plus ce qu'on demandait.

## Décision

1. **La région passe avant le cépage**, à tous les niveaux.
2. **Chaque niveau a son « bonus »**, jamais obligatoire :

| Niveau | Ce qu'on demande | Bonus |
|---|---|---|
| Débutant | La région, choisie parmi les régions françaises (ou les propositions de l'hôte). Une fois choisie, **un petit cours** dit quels cépages on y trouve pour ce type de vin, et pourquoi | Le cépage, parmi ceux du petit cours (ou les propositions de l'hôte) |
| Amateur | La région, puis le cépage cherché pas à pas : climat, style, cépage (l'ancien parcours Débutant) | Le pays (et le climat quand le raisonnement ne s'applique pas) |
| Confirmé | La grille complète, sans guidage, indices sur demande | Le sol, le climat, l'appellation, le millésime, le producteur |
| Expert | Tout est ouvert, aucune aide | — |

3. **La dégustation à l'aveugle se fait en trois étapes** : Perception, Structure, Hypothèses. L'étape Style disparaît.
4. **« Tu as aimé ? » se demande juste avant la Révélation**, quand l'étiquette est encore cachée : c'est le seul moment où le plaisir n'est pas influencé par le nom ou le prix.
5. **Après la Comparaison, une page « Ton souvenir »** propose, sans aucune notion de bonne réponse : coup de cœur, impression en une phrase, **Ressenti**, occasion, date, et les accords tout en bas. Le même formulaire sert en Mémoire et en modification d'une fiche.
6. **« Ressenti » remplace « Style »** et décrit le caractère du vin tel qu'on l'a perçu, plusieurs choix possibles : léger, frais, gourmand, puissant, élégant, complexe, rustique, surprenant.

## Conséquences

- Nouvelle base de connaissances `web/src/data/regionGrapes.js` : les cépages typiques de chaque région française, par couleur, avec une phrase d'explication. C'est la première brique du moteur de connaissances (décision [2026-12-01 — Moteur de connaissances](2026-12-01-moteur-de-connaissances.md)).
- Nouveau champ `style.feel` (tableau). L'ancien `style.category` n'est plus proposé mais reste affiché sur les fiches qui l'ont. Les brouillons restés sur l'ancienne étape 4 reprennent à l'étape 3.
- Le bouton « Aide-moi à raisonner » de l'Amateur disparaît : l'Amateur a désormais le raisonnement guidé complet. Le drapeau `reasoningUsed` reste lu sur les anciennes fiches.
- En dégustation à plusieurs, l'indice « ce n'est ni X ni Y » (deux cépages écartés) vaut maintenant pour le Débutant et l'Amateur, qui choisissent tous deux parmi des propositions.
- Le petit cours ne couvre pour l'instant que la France ; pour un vin étranger, le Débutant garde les propositions de cépage courantes.

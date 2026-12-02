# 2026-12-03 — Le logogramme : la trace du verre, de la question au souvenir

**Statut : adoptée.**

## Contexte

L'icône de l'app était une image provisoire. Elle est remplacée par un logogramme (`docs/20_Design_UI/brand/`) :
le rond laissé par un verre sur la page du carnet, tracé à l'encre, **ouvert** comme une question, avec une
goutte détachée. Il dit ce que fait l'app : une dégustation est une intrigue, qui devient un souvenir.

## Décision

Le logogramme apparaît à trois endroits seulement, là où il raconte quelque chose :

1. **Accueil** : en petit au-dessus de « MyWine ».
2. **Révélation** : le rond se trace au fil des réponses dévoilées, reste ouvert ; quand la bouteille
   apparaît, la goutte tombe et le cercle se ferme. « Tout révéler » le ferme d'un coup.
3. **Journal** : un vin sans photo a sa propre trace de verre, de la couleur de son type (tokens `--wine-*`),
   unique pour chaque fiche (tirée de son identifiant) ; le journal vide montre une trace très pâle.

Pas ailleurs pour l'instant (attentes, partages) : à revoir après essai sur iPhone.
Un seul composant (`web/src/components/Logogram.jsx`), dessiné dans le code (aucune image à charger),
couleurs et durées en tokens ; avec « réduire les animations » sur l'iPhone, il apparaît sans animation.

## Conséquences

- Aucune donnée ne change ; les fiches avec photo gardent leur vignette.
- Sur iPhone, l'icône déjà posée sur l'écran d'accueil ne change qu'en supprimant et réajoutant le raccourci.

# Mémoire rapide : une photo, « tu as aimé ? », et c'est gardé

**Statut : validée le 2026-12-02 — appliquée sur `dev`.** Le blocage était bien la longueur de l'écran.

## Contexte

L'intention du parcours Mémoire (`produit.md`) : « je viens de goûter un vin, je veux m'en souvenir rapidement » —
à table, en quelques secondes, sans que l'app devienne le centre d'attention. L'écran actuel ouvre sur une vingtaine
de champs (photos, type, cuvée, producteur, appellation, région, pays, millésime, alcool, cépages, prix, lieu,
vignerons) ; « Tu as aimé ? » n'apparaît qu'après avoir fait défiler toute la bouteille. Une photo suffit déjà pour
enregistrer, mais l'écran ne le dit pas. Retour de l'utilisateur : c'est aujourd'hui **le vrai blocage** de ce mode.

## Décision proposée

1. **Un écran qui tient sans défiler sur iPhone**, dans l'ordre du geste à table :
   - un grand cadre **photo de l'étiquette** (ouvre directement l'appareil photo) ;
   - **« Tu as aimé ? »** (étoiles) et le coup de cœur ;
   - **« Un mot ? »** : l'impression en une phrase, facultative ;
   - **« Ajouter au journal »**.
2. **Sans photo**, un seul champ « Ou son nom » (cuvée, domaine ou appellation, avec les suggestions de la base) :
   la règle d'enregistrement ne change pas (un nom, un producteur, une appellation ou une photo).
3. **Le reste est replié**, en deux liens sous le bouton : « Compléter la bouteille » (tous les champs actuels) et
   « Plus de détails » (ressenti, occasion, accords, date). Rien n'est supprimé.
4. **La lecture de l'étiquette ne fait jamais attendre.** Elle tourne pendant qu'on note ; ce qu'elle trouve
   s'affiche comme aujourd'hui (« Lu sur la photo : … Vérifie »). Si l'on enregistre avant la fin, elle se termine
   et remplit les champs vides de la fiche, marqués « lu sur la photo, à vérifier ».
5. **Compléter plus tard** : la fiche d'un souvenir incomplet propose « Compléter la bouteille » en premier.
6. **Modifier une fiche** garde le formulaire complet, déplié. L'hôte d'une dégustation à plusieurs garde le sien
   (il sera revu avec le récapitulatif de la table).

## Conséquences

- Mémoriser un vin = 2 gestes (photo, étoiles) + 1 bouton. Le détail reste possible, après coup.
- Aucun changement de données ni de route (`/memory/new` inchangée) ; les fiches existantes restent lisibles.
- Code : `RecordEdit.jsx` (mode rapide pour une nouvelle fiche), `Forms.jsx` (sections repliables), lecture
  d'étiquette poursuivie après l'enregistrement.

## Mise en œuvre (2026-12-02)

- `BottleForm` et `ImpressionForm` (`Forms.jsx`) prennent `quick` ; `RecordEdit` l'active pour une nouvelle fiche.
  Cadre photo large et bas, sans le paragraphe d'aide : l'écran tient en 390 × 844.
- « Ou son nom » : appellation reconnue → appellation (région, pays, type complétés) ; « Domaine, Château, Clos,
  Mas… » → producteur ; sinon → cuvée.
- Lecture finie après l'enregistrement : `fillLater` (RecordEdit) remplit les champs vides, note `readLater` ; la fiche
  ouverte se recharge (événement `mywine:record`) et l'affiche. Avec une clé d'API, c'est l'assistant qui lit, comme avant.
- Fiche : « Compléter la bouteille » en tête quand elle n'a ni appellation, ni producteur, ni cuvée ; carte
  « La bouteille » vide masquée.

## Plan de test

- `test:ecrans` : l'écran tient en 390 × 844 sans défilement ; une photo seule s'enregistre ; un nom seul
  s'enregistre ; « Compléter la bouteille » déplie tous les champs ; modifier une fiche montre tout.
- À l'œil, vue iPhone : mémoriser avec photo, sans photo, puis compléter depuis la fiche.
- Fait : `test:ecrans` 29/29 ; étiquette générée lue après l'enregistrement (appellation, millésime remplis sur la fiche ouverte).

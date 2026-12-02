# Profil et carte des saveurs en continu (des vagues plutôt que des points)

**Statut : validée le 2026-12-02 — mise en œuvre sur `dev`.**

## Contexte

À la révélation, le profil comparé montre le cépage par **un seul point** par axe (Chenin Blanc : corps 3, acidité 5),
et la carte des saveurs place chaque cépage en **un point**. C'est trop tranché : un Chenin sec de Savennières
et un Coteaux du Layon liquoreux n'ont pas le même corps. La base sait déjà le dire : chaque appellation décrit
ses vins par des fréquences (« acidité : souvent vive, parfois tranchante »).

En calculant ces répartitions pour les blancs (maquette jointe), un second constat : sur 47 blancs dont les
appellations sont décrites, **19 fiches cépage s'écartent de plus de 0,75 point** de ce que disent leurs
appellations (Chenin : acidité 5 sur la fiche, 3,9 d'après ses appellations ; Picpoul : corps 2 contre 1,5 ;
Muscat : corps 2 contre 4,7, tiré par les vins doux naturels). Deux causes mêlées :
- certaines fiches résument mal (à relire par un œnologue) ;
- la moyenne de plusieurs appellations ramène mécaniquement vers le centre, et mélange secs et doux.

## Décision proposée

1. **Le modèle** : pour chaque cépage, un *mélange de gaussiennes* sur les deux axes de la carte
   (corps, acidité ; pour un rouge, la carte actuelle).
   - Une composante par appellation où le cépage est majoritaire ou fréquent : son centre est la moyenne
     des réponses de la signature, sa largeur leur dispersion, plus un plancher (σ ≥ 0,5 ; 0,4 à la maquette, relevé à l'écran pour qu'un cran d'écart reste « en bordure » et non « rare ») pour le flou de
     perception — une signature « toujours fraîche » n'est jamais une certitude absolue.
   - Le poids de chaque composante : la part du cépage × la fréquence de l'appellation.
   - Sans appellation décrite : la fiche du cépage, avec une largeur par défaut (σ = 0,6).
   - Rien de nouveau dans la base : tout est calculé, dans le navigateur, à partir de ce qui existe (règle 10).
2. **À la révélation, la référence la plus précise connue** : l'appellation de la bouteille si elle est
   décrite (on la connaît désormais), sinon le mélange du cépage, sinon sa fiche.
   Le texte devient « comme la plupart des Savennières » plutôt que « typique du Chenin ».
3. **Le profil comparé** : sur chaque axe, une *vague* (la densité) au lieu d'un rond ; le point du
   dégustateur posé dessus. Les mots ne changent pas d'esprit : « au cœur », « en bordure », « rare pour ce vin »
   — jamais « faux » (règle 9).
4. **La carte des saveurs** : chaque cépage est une tache floue orientée (ellipse tirée de la covariance) ;
   le vrai cépage plus marqué, avec son contour. Axes élargis à 0,5–5,5 pour que rien ne colle au bord ;
   ne sont nommés que le vrai cépage, le choix du joueur et quelques voisins, sans chevauchement ni débordement.
5. **Le moteur ne change pas** dans cette étape : c'est un changement d'affichage. Le passage du moteur au
   continu reste le chantier probabiliste, avec son protocole de mesure.
6. **Les écarts fiche / appellations** sont listés par la vérification (avertissement) et consignés dans
   `A_RELIRE.md` ; on ne corrige pas les fiches sans relecture.

## Conséquences

- Plus honnête : la vague montre qu'un vin peut être typique sans être au centre.
- Plus de calcul à l'ouverture de la révélation (quelques dizaines d'appellations, mis en cache) : négligeable.
- Les fiches qui divergent deviennent visibles ; tant qu'elles ne sont pas relues, la carte suit les appellations.
- Rien ne change dans les fiches enregistrées, les routes ou le stockage (règle 11).

## Plan de test

- `npm run check:knowledge` : résultats du moteur **identiques** (477 vins de référence, mêmes taux) — preuve
  que le moteur n'est pas touché ; nouvelle vérification : chaque cépage a une répartition, centre entre 1 et 5,
  σ ≥ plancher ; liste des écarts fiche / appellations en avertissement.
- `npm run test:ecrans` : à la révélation d'un blanc (Condrieu), le profil affiche des vagues ; sur la carte,
  toutes les étiquettes sont dans le cadre et ne se chevauchent pas, en 390 px de large ; un rouge sans appellation
  décrite retombe sur la fiche sans erreur.
- À l'œil, en vue iPhone : un blanc sec, un liquoreux, un rouge, un rosé, en thème clair et sombre.

## Mise en œuvre (2026-12-02)

- `utils/distribution.js` ; profil (`Charts.jsx`, `profile.js`) et carte (`FlavorMap.jsx`) branchés dessus ; la fiche
  cépage et l'entraînement montrent aussi la vague.
- Au passage : un rouge noté « acidité vive » n'était pas placé sur le profil (la réponse avait été ajoutée au
  formulaire sans être reportée) — corrigé, mêmes positions que les signatures.
- Vérifié : moteur identique (477 vins, mêmes taux), 39 écarts fiche / appellations en avertissement et résumés
  dans `A_RELIRE.md`, `test:ecrans` 20/20 (dont vagues, noms dans le cadre et sans chevauchement).
- Limite connue : un cépage d'assemblage hérite de la signature du vin entier (Syrah, Grenache et Mourvèdre ont
  presque le même centre, faute d'appellations où l'un est seul).

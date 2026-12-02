# Le cépage d'un vin doux : le moteur tient compte du sucre

**Statut : validée et mesurée le 2026-12-02 — sur `dev`.**

## Contexte

La fiche d'un cépage décrit son vin sec. Un Chenin du Layon ou un Sémillon de Sauternes ne lui ressemblent pas,
et le moteur ne reliait les cépages au sucre que par la région choisie : noter « liquoreux » n'orientait pas vers
les cépages qui font des vins doux. Question posée : distinguer les cépages en sec et en doux, pour orienter
dès que le dégustateur note un vin moelleux, liquoreux ou doux (premier champ de la bouche d'un blanc).

## Décision

- Le moteur donne à chaque cépage rouge ou blanc un avis gradué sur le sucre, tiré de la base : la part de vins
  doux (`doux: true`) parmi les appellations où il est majoritaire ou fréquent, pondérées par leur fréquence.
  Le Sémillon (Sauternes, Barsac, Loupiac, Monbazillac…) est souvent doux ; le Chardonnay, dont seul le Macvin
  du Jura est doux, rarement. Un sucre écrit dans la fiche l'emporte. (`PARAMS.sweet = 'gradue'`)
- Riesling, Gewurztraminer et Pinot Gris reçoivent un sucre écrit dans leur fiche (vendanges tardives, sélections
  de grains nobles, Spätlese à Trockenbeerenauslese) : leurs vins doux ne sont pas des appellations à part.
- Essayés et **écartés** :
  - le tout-ou-rien (`'sucre'`) : une seule appellation douce (le Macvin) mettait le Chardonnay en tête d'un liquoreux ;
  - décrire en plus le cépage, pour un vin doux, par les signatures de ses appellations douces (`'complet'`) :
    comme pour les vagues, les cépages d'un même vin doux (Sémillon et Sauvignon à Sauternes) y deviennent
    indiscernables.

## Mesure (`npm run mesure:moteur`, 469 vins de référence dont 36 vins doux)

| Tâche cépage principal, origine choisie | avant | après |
|---|---|---|
| Vins doux : en tête · dans les 3 premiers | 61 % · 81 % | 81 % · 92 % |
| Vins doux : gain de log-loss [IC 95 %] | | 0,45 [0,26 ; 0,68] — établi |
| Tous les vins : gain de log-loss [IC 95 %] | | 0,05 [0,02 ; 0,08] — établi |
| Tout-ou-rien, pour comparaison (vins doux · tous) | | 0,46 [0,17 ; 0,76] · 0,04 [0,01 ; 0,08] |

Les autres tâches (origine, appellation) ne changent pas : elles tenaient déjà compte du sucre.

## Conséquences

- Un blanc noté liquoreux, vif et onctueux, sans origine choisie : Chenin Blanc, Pinot Gris, Sémillon, Muscat en
  tête (avant : Pinot Gris, Chardonnay, Chenin, Sémillon…). Un écart s'explique (« liquoreux : rarement »).
- L'affichage (vagues) ne change pas : à la révélation, il compare déjà à l'appellation, douce ou sèche.
- La qualité dépend du drapeau `doux` des appellations et du sucre écrit dans les fiches : à relire.

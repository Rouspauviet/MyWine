# Le cépage d'un vin doux : le moteur tient compte du sucre

**Statut : validée et mesurée le 2026-12-02 — sur `dev`.**

## Contexte

La fiche d'un cépage décrit son vin sec. Un Chenin du Layon ou un Sémillon de Sauternes ne lui ressemblent pas,
et le moteur ne reliait les cépages au sucre que par la région choisie : noter « liquoreux » n'orientait pas vers
les cépages qui font des vins doux. Question posée : distinguer les cépages en sec et en doux, pour orienter
dès que le dégustateur note un vin moelleux, liquoreux ou doux (premier champ de la bouche d'un blanc).

## Décision

- Le moteur donne à chaque cépage rouge ou blanc un avis sur le sucre, tiré de la base : un cépage majoritaire
  ou fréquent dans au moins une appellation de vins doux (`doux: true`) peut donner un vin sec comme un vin doux ;
  les autres donnent rarement un vin doux. Un sucre écrit dans la fiche l'emporte. (`PARAMS.sweet = 'sucre'`)
- Essayé et **écarté** : décrire en plus le cépage, pour un vin doux, par les signatures de ses appellations douces
  (`'complet'`). Comme pour les vagues, les cépages d'un même vin doux (Sémillon et Sauvignon à Sauternes)
  y deviennent indiscernables : moins bon que la seule information du sucre.

## Mesure (`npm run mesure:moteur`, 469 vins de référence dont 36 vins doux)

| Tâche cépage principal, origine choisie | avant | après |
|---|---|---|
| Vins doux : en tête · dans les 3 premiers | 64 % · 81 % | 75 % · 94 % |
| Vins doux : gain de log-loss [IC 95 %] | | 0,44 [0,14 ; 0,76] — établi |
| Tous les vins : gain de log-loss | | 0,03 [−0,00 ; 0,08] — rien de dégradé |

Les autres tâches (origine, appellation) ne changent pas : elles tenaient déjà compte du sucre.

## Conséquences

- Pour un vin noté liquoreux, les pistes de cépage remontent Sémillon, Chenin, Riesling, Petit Manseng, Furmint… ;
  un écart s'explique (« liquoreux : rarement » pour un cépage qui ne fait pas de vins doux).
- L'affichage (vagues) ne change pas : à la révélation, il compare déjà à l'appellation, douce ou sèche.
- La qualité dépend du drapeau `doux` des appellations : à garder juste lors de la relecture.

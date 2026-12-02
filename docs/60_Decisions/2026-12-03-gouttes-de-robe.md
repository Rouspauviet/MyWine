# 2026-12-03 — Les robes en gouttes de vin

**Statut : adoptée.** Prolonge [le logogramme](2026-12-03-logogramme.md).

## Contexte

Le nuancier de robe montrait des pastilles en relief (ombre intérieure, liseré) qui faisaient « objet 3D »,
loin de l'esprit carnet de dégustation du reste de l'app.

## Décision

Chaque robe est une **goutte de ce vin séchée sur le papier** : un aplat plat, légèrement irrégulier (forme tirée
du nom de la robe, donc toujours la même), avec un bord un peu plus soutenu que le centre, comme une vraie tache.
La robe choisie a un bord bordeaux plus épais. Dessin partagé avec le logogramme (`web/src/utils/ink.js`) ;
couleurs, épaisseurs et opacités en tokens. Le logogramme lui-même (un anneau creux) n'est pas réutilisé : il
montre mal une couleur, surtout les jaunes pâles.

## Conséquences

- Aucune donnée ne change (les libellés de robe restent ceux des fiches).
- Le token `--shade` (ombre des anciennes pastilles) disparaît.

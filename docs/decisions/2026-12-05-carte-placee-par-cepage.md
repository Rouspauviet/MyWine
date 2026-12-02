# Carte des saveurs : chaque cépage placé d'après sa propre identité

**Statut : proposée le 2026-12-02 — sur `dev`, à valider avant mise en ligne.** Complète la carte v2.

## Contexte

Sur la carte v2, les taches se chevauchent trop, et certains cépages se superposent (Grenache, Syrah et Mourvèdre ;
Pinot Noir, Meunier et Chardonnay sur les bulles ; Grenache et Cinsault en rosé). Inquiétude légitime : ces cépages
seraient-ils décrits par leurs assemblages plutôt que par leurs particularités ?

**Vérification.** Les **fiches cépage** sont écrites cépage par cépage, et elles se distinguent nettement
(Mourvèdre : tanins 5, mûre, cuir, gibier ; Grenache : tanins 3, robe claire, fraise, garrigue ; Cinsault : léger,
floral). Confrontées à des sources spécialisées (Wine Folly, Inter Rhône, Decanter, Tablas Creek, Wine Enthusiast,
guides WSET), les 21 fiches principales concordent — structure (tanins, corps, acidité) et arômes — à une
exception près : le **Sémillon**, d'acidité moyenne plutôt que basse (corrigé, 2 → 3). Pas de raison de tout reprendre.

**La cause est ailleurs** : la carte v2 plaçait chaque cépage d'après les **signatures des appellations** où il
compte. Une appellation d'assemblage décrit le vin entier (Châteauneuf-du-Pape, Champagne, Tavel) : ses cépages y
héritent tous de la même signature, donc du même point.

## Décision

1. **Le centre d'une tache vient de l'identité du cépage** : sa fiche dans sa couleur (pour un rouge, matière =
   moyenne des tanins et du corps ; fraîcheur = acidité), ou sa **signature propre dans un autre type de vin**
   (`signatures.petillant`, `signatures.rose` dans `cepages.yaml`). Il est nuancé à 30 % par ses appellations, pour
   ne pas aligner les cépages sur une grille de notes entières.
2. **La forme de la tache vient de ses appellations dominantes** : la dispersion entre celles où il est
   majoritaire (Syrah du nord, fraîche ; du sud, plus ronde), réduite de moitié, plus un plancher de 0,45 : des
   taches plus serrées, qui se chevauchent moins.
3. **Signatures écrites par type de vin** (à relire) : en bulles, Chardonnay léger et très vif (blanc de blancs),
   Pinot Noir moyen à vineux, Meunier moyen, rond et fruité ; en rosé, Cinsault, Cabernet Franc, Gamay, Pinot Noir
   légers et frais, Grenache moyen et souple, Syrah et Mourvèdre moyens et frais.
4. Les noms des voisins (fiche cépage) sont toujours posés, comme le vrai cépage et la piste.

## Conséquences

- Les cartes se lisent : Cinsault loin du Grenache, Chardonnay loin du Pinot Noir, Mourvèdre à part de la Syrah.
- Le moteur ne change pas de méthode, mais lit désormais les `signatures` rosé et bulles de ces cépages : mesures
  inchangées (`mesure:moteur`), cépage principal légèrement meilleur (Sémillon). Un cas de test (rosado de Cigales)
  a été élargi à 4 pistes : sur ses quatre notes, il est à égalité avec les rosados de Garnacha de Navarra.
- Une fiche fausse se verra davantage sur la carte : la relecture des fiches devient plus importante.

## Plan de test

`check:knowledge` (position de chaque cépage de chaque carte), `test:ecrans` (noms dans le cadre, sans
chevauchement ; tache, piste, rosé), vue iPhone des quatre types et d'une fiche cépage — faits le 2026-12-02.

## Sources consultées

[Wine Folly — Mourvèdre](https://winefolly.com/review/mourvedre-wine/), [Inter Rhône — Mourvèdre](https://www.vins-rhone.com/en/mourvedre-grape-variety),
[Inter Rhône — Syrah](https://www.vins-rhone.com/en/syrah-grape-variety), [Wine Folly — Grenache](https://winefolly.com/deep-dive/grenache-wine/),
[Tablas Creek — Grenache](https://tablascreek.com/vineyard_and_winemaking/grapes/grenache), [Wine Folly — Cinsault](https://winefolly.com/grapes/cinsault/),
[Decanter — Meunier](https://www.decanter.com/premium/guide-to-pinot-meunier-champagne-456267/), [Decanter — blanc de noirs](https://www.decanter.com/learn/blanc-de-noirs-champagne-vs-blanc-de-blancs-44916/),
[Hachette — blanc de blancs ou blanc de noirs](https://www.hachette-vins.com/guide-vins/actualite-vin/207/champagne-blanc-de-blancs-ou-blanc-de-noirs/),
[Wine Folly — Merlot](https://winefolly.com/deep-dive/merlot/), [Wine Enthusiast — Sangiovese](https://www.wineenthusiast.com/basics/how-to-taste/sangiovese-wine-tasting-tips/),
[Wine Folly — Chenin Blanc](https://winefolly.com/grapes/chenin-blanc/), [Wine Folly — Viognier](https://winefolly.com/deep-dive/viognier/).

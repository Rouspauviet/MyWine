# Cohérence de la base : ce qui se contredit, et comment trancher

**Statut : tranché le 2026-12-02 et appliqué sur `dev`** — avec la règle de l'utilisateur : n'écrire un fait que quand une source le dit (INAO, Douanes), pas de généralité. Point 16 corrigé en route : les communes complètent l'AOC Mâcon (INAO), pas Mâcon-Villages. Point 5 (alcool et sucre des cahiers des charges) en attente des PDF.

**Appliqué (2026-12-02, v4.10.0)** : vérification ciblée ; sucre par couleur (`sucre`, d'après les produits INAO ; « sec et doux » = surtout sec, le doux y est « parfois ») ; vins de cépage (`par_cepage`) en Alsace, Alsace Grand Cru, Savoie, Haut-Adige, Collio, Rheinhessen ; climat tempéré du Rhône nord ; volumes des Douanes (`volume_hl`) ; acidité vive des grands rouges italiens ; 10 désaccords tranchés ; Pinot Gris, Malbec, Pinot Noir, Touriga Nacional à deux visages ; La Clape, Pic Saint-Loup, Manzanilla-Sanlúcar, 27 communes du Mâcon ; 34 couleurs reconnues par l'INAO ajoutées avec signature proposée ; doutes dans les entrées, A_RELIRE.md généré.

## Contexte

Trois sources d'incohérence relevées dans l'audit du 2026-12-02 :
1. 30 fiches cépage « contredisent » les signatures de leurs appellations ;
2. des champs écrits mais jamais lus (`assemblages.ou`, `millesimes.caractere` — **réglé** dans le lot A : ils
   s'affichent désormais) ;
3. `A_RELIRE.md`, tenu à la main, a dérivé : des remarques sont dépassées par des corrections plus récentes.

Analyse des 30 écarts (pour chacun : quelles appellations tirent la moyenne, sont-elles des assemblages, des vins
doux, des appellations génériques ?) — trois causes très différentes :

- **Une vérification trop naïve (22 écarts).** Elle comparait la fiche à *toutes* les appellations où le cépage
  compte, assemblages et appellations génériques compris : Carignan ou Cinsault, qui ne dominent nulle part, étaient
  comparés au Languedoc ou au Côtes du Rhône entiers. Comparés aux seules appellations où ils dominent (au plus deux
  cépages), et en tolérant qu'une fiche à l'extrême (5) ait une signature un cran en dessous, il reste 8 écarts.
- **Ce que la base ne sait pas dire (structure).** Une seule signature pour tous les vins d'Alsace (Riesling sec
  et Gewurztraminer opulent) ; un drapeau « doux » qui vaut pour toute l'appellation (le Bordeaux Supérieur blanc,
  moelleux, compte parmi les blancs secs) ; des signatures de rouges italiens qui écrivent « Fraîche » alors que
  l'échelle a « Vive » au-dessus.
- **De vrais désaccords de contenu (8).** Là, il faut choisir : la fiche ou la signature.

## À trancher

### Méthode

**1. Vérification fiche / appellations.** Comparer chaque fiche aux seules appellations où le cépage domine (au
plus deux cépages majoritaires), tolérer un cran pour une fiche à l'extrême, et ne rien dire d'un cépage qui ne
domine nulle part. *Recommandé : oui* — les avertissements passent de 30 à 8, tous réels.

### Structure de la base

**2. Doux par couleur.** Une couleur d'appellation compte comme douce si son appellation est `doux` **ou** si sa
signature dit « moelleux / liquoreux / doux : souvent ». Et écrire la sucrosité là où elle manque : Bordeaux
Supérieur blanc (moelleux), Marsala (souvent doux, parfois sec). Effet : le Bordeaux Supérieur blanc sort des
profils et cartes des blancs secs, et compte pour le sucre du Sémillon. *Recommandé : oui.*

**3. Acidité « Vive » des grands rouges italiens.** Barolo, Barbaresco, Langhe, Roero, Gattinara, Valtellina,
Barbera d'Asti et d'Alba, Chianti, Chianti Classico, Brunello, Vino Nobile, Naoussa (Xinomavro) écrivent
« Fraîche : toujours » ; leur acidité est justement ce qui les distingue. Passer à « Vive : souvent, Fraîche :
parfois ». *Recommandé : oui.*

**4. Appellations à vins de cépage.** En Alsace (et Alsace Grand Cru, Vin de Savoie, Alto Adige), le vin porte
le nom du cépage ; une seule signature ne peut pas décrire à la fois un Riesling tendu et un Gewurztraminer
opulent. Proposition : une signature par cépage dans l'appellation (`par_cepage:`), qui l'emporte sur la signature
générale quand ce cépage est choisi ou révélé. *Recommandé : oui, Alsace et Alsace Grand Cru d'abord.*

**5. Deux visages d'un même cépage.** Pinot Gris (Alsace riche et ample / Pinot Grigio italien léger), Malbec
(Cahors ferme / Mendoza velouté). La fiche garde le style français ; l'autre style vit dans ses appellations ;
l'écart est déclaré dans la fiche (`ecart_assume:` avec une phrase) et n'avertit plus. *Recommandé : oui.*

### Cas de contenu (fiche ou signature)

Pour chacun : **A** (recommandé) ou **B**.

**6. Pinot Noir, tanins.** Fiche 2 (discrets) ; Gevrey, Nuits-Saint-Georges, Pommard écrivent « marqués ».
A : garder la fiche (toutes les sources : tanins légers) et nuancer Nuits et Pommard en « présents souvent,
marqués parfois ». B : fiche à 3.

**7. Sémillon, corps.** Fiche 4 ; Graves 3,4, Bergerac sec « léger ». A : garder la fiche (texture cireuse,
assez ample) et passer Bergerac sec à « souple souvent, léger parfois » (le Sauvignon y allège le vin). B : fiche à 3.

**8. Bourboulenc, acidité.** Fiche 4 ; La Clape blanc « fraîche ». A : La Clape en « fraîche souvent, vive
parfois » (la fraîcheur saline qu'il apporte). B : fiche à 3.

**9. Palomino, acidité.** Fiche 2 ; Jerez « fraîche ». A : Jerez en « souple souvent, fraîche parfois » (un fino
paraît frais par sa salinité, pas par son acidité, basse). B : fiche à 3.

**10. Bobal, acidité.** Fiche 4 ; Utiel-Requena « moyenne ». A : Utiel-Requena en « fraîche souvent, moyenne
parfois » (le Bobal garde son acidité en climat chaud). B : fiche à 3.

**11. Arneis, acidité.** Fiche 2 ; Roero blanc « fraîche ». A : Roero blanc en « souple souvent, fraîche parfois ».
B : fiche à 3.

**12. Falanghina, corps.** Fiche 3 ; Falanghina del Sannio « léger et sec ». A : Sannio en « souple souvent,
léger parfois ». B : fiche à 2.

### Le journal des doutes et quelques faits

**13. `A_RELIRE.md` généré.** Chaque doute vit dans l'entrée qu'il concerne (champ `doute:` dans le YAML) ;
`A_RELIRE.md` est régénéré par la vérification, comme `INDEX.md`, et ne peut plus dériver. Tri des 160 lignes
actuelles : 14 points périmés retirés (liste en annexe), chaque doute de contenu déplacé dans son entrée, et les
questions ci-dessous. *Recommandé : oui.*

**14. Noms officiels.** « La Clape » (AOC depuis 2015) et « Pic Saint-Loup » (AOC depuis 2017) au lieu de
« Languedoc La Clape / Pic Saint-Loup » ; les anciens noms restent en alias (les fiches existantes restent
lisibles). *Recommandé : oui.*

**15. Manzanilla.** Aujourd'hui alias de Jerez ; c'est une DO à part (Manzanilla-Sanlúcar de Barrameda) :
en faire une appellation. *Recommandé : oui.*

**16. Mâcon + village.** « Mâcon-Lugny », « Mâcon-Azé »… sont lus comme « Mâcon » : ajouter les villages courants
en alias de Mâcon-Villages, pour la lecture d'étiquette. *Recommandé : oui.*

**17. Jura ouillé / sous voile.** Le formulaire ne distingue pas un blanc ouillé d'un blanc sous voile ; faut-il
un choix de plus ? *Recommandé : non pour l'instant* — l'arôme « Oxydatif » le dit déjà, et ajouter un champ pour
une seule région alourdirait le formulaire.

## Annexe — points de `A_RELIRE.md` périmés (retirés au point 13)

- « Le formulaire des rouges / des blancs n'a pas de champ sucre » (VDN, Porto, Moselle) : la sucrosité existe
  depuis la v4.5, le drapeau `doux` et les signatures (Moselle) la disent.
- « Faut-il un type vin doux ? » : même réponse.
- Lambrusco « décrit Rosé faute de robe rouge » : la robe « Rouge violacé » existe.
- Espagne « restent : Cigales » : ajoutée.
- Sémillon « acidité 2 gardée » : corrigée à 3 depuis.
- Rhône « Syrah fréquent » et Tavel : corrigés (relecture IA du 2026-12-03).
- Pineau des Charentes, Floc de Gascogne « à vérifier » : absents de la base.
- Gewurztraminer « probable erreur » : écrit puis contredit ; la fiche (acidité basse) est juste, c'est la
  signature générale d'Alsace qui ne convient pas (point 4).
- Chenin, Sauvignon, Syrah… « corrigés le 2026-12-04 » : faits accomplis, rien à relire de plus que leur statut.
- « Vin jaune : Savagnin derrière le Chardonnay sans région, normal ? » : oui (cépage rare), et il sort dès que
  le Jura est choisi.
- Corse « la Corse sort après Beaujolais et Bourgogne sans rien choisir » : constat, pas un doute.
- Champagne « trois cépages majoritaires » : conforme aux volumes (Pinot Noir ≈ 38 %, Meunier ≈ 32 %,
  Chardonnay ≈ 30 %) ; les styles sont désormais distingués par les signatures de cépage en bulles.
- Cabernet Sauvignon « acidité 4, corps 4 à confirmer » : confirmés par les sources (décision carte-placee-par-cepage).
- Bulles « corps et vivacité écrits » : journal de lot, les entrées portent leur statut.

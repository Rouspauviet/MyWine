# À relire — journal des doutes, lot par lot

Chaque lot rédigé sans œnologue (par l'IA, skill `oenologue`, ou par un contributeur) note ici ce qui
mérite un regard expert. Les entrées concernées portent `statut: à relire` ; une fois validées, passez-les
en `statut: relu` et rayez la ligne ici.

## Tout l'existant — 2026-12-02
- Toute la base actuelle a été écrite sans relecture d'œnologue : elle porte `statut: à relire`.
- Bordeaux (lot de référence) : signatures des 33 appellations à confirmer en priorité, en particulier
  les fréquences d'appellations (« courante », « peu courante », « rare ») et le style des Côtes.
- Cabernet Sauvignon : acidité passée de 3 à 4 et corps de 5 à 4 ; à confirmer.

## Loire — 2026-12-03

- Région : part du Melon « fréquent » et du Sauvignon « majoritaire » à égalité avec le Chenin — à pondérer selon les volumes réels.
- Sauvignon du Centre (Quincy, Reuilly, Menetou-Salon, Giennois) : signatures très proches de Sancerre, peu distinctives — normal, à affiner par un œnologue.
- Coteaux d'Ancenis blanc : Malvoisie (Pinot Gris) souvent moelleux ; pas de signature écrite.
- Contrôle par les notes Wine Enthusiast (outils/propositions/) : retenus Chinon fruits noirs (parfois), Sancerre rouge boisé (parfois), Savennières miel (parfois). Non retenus mais à regarder : Anjou et Saumur blancs souvent boisés, amande et noix (élevage en fût de certains Chenins secs) ; Muscadet « onctueuse » (effet de l'élevage sur lie).
- Nouvelles appellations ajoutées (réelles, absentes de la base) : Rosé d'Anjou, Cabernet d'Anjou, Rosé de Loire.
- Nouveaux sols ajoutés à sols.yaml : silex, craie, marnes, galets (proposés au Confirmé). À valider.

## Beaujolais, Champagne, Alsace — 2026-12-03

- Beaujolais : les crus « Moulin-à-Vent » et « Morgon » sont proches (structurés), de même que « Fleurie » et « Chiroubles » (floraux).
- Champagne : les trois cépages tous « majoritaire » (les volumes réels : Meunier et Pinot Noir devant le Chardonnay). Les styles (blanc de blancs, blanc de noirs, rosé) ne sont pas distingués dans la base.
- Alsace : une seule appellation pour tous les cépages ; la signature est donc générale, le cépage se devine par sa fiche. Faut-il distinguer « Alsace Riesling », « Alsace Gewurztraminer »… ?
- Alsace : vendanges tardives et sélections de grains nobles non distinguées.

## Rhône — 2026-12-03

- Région : Grenache « majoritaire », Syrah « fréquent » (le Grenache domine en volume ; la Syrah règne seule au nord).
- Villages du sud (Cairanne, Vinsobres, Vacqueyras, Rasteau, Lirac, Beaumes-de-Venise) : signatures proches, peu distinctives ; c'est la réalité de la dégustation, à affiner par un œnologue.
- Contrôle par les notes Wine Enthusiast : retenus le fumé de la Syrah du nord (Côte-Rôtie, Crozes, Saint-Joseph), le cuir du Châteauneuf, le boisé et le miel de certains Condrieu, la noix de l'Hermitage blanc âgé. Non retenus : Cornas et Hermitage « boisé, vanille, cèdre » (style d'élevage moderne, à discuter) ; blancs du sud « ananas, minéral ».
- Counoise citée (Châteauneuf, région) sans fiche cépage : rare, laissé tel quel.
- Costières de Nîmes rattachée au Rhône dans la base (administrativement Rhône, géographiquement Languedoc) : signature écrite en conséquence.

## Languedoc, Roussillon, Provence — 2026-12-03

- Languedoc : villages et crus (Pézenas, Terrasses du Larzac, Minervois La Livinière…) peu distincts entre eux à l'aveugle ; signatures dérivées d'un socle commun.
- Nouvelle appellation ajoutée : Picpoul de Pinet (réelle, absente de la base, très courante).
- Vins doux naturels rouges (Banyuls, Maury, Rivesaltes) : le formulaire des rouges n'a pas de champ « sucre » ; décrits par le fruit confit, le corps et la robe tuilée. Faut-il un type « vin doux » ?
- IGP : seulement fréquences et cépages (pas de signature), comme prévu.
- Provence rosé : Grenache et Cinsault « majoritaire » à égalité ; Tibouren cité sans fiche.

## Sud-Ouest, Jura, Savoie, Corse — 2026-12-03

- Sud-Ouest : cépages rares cités sans fiche (Abouriou, Duras, Len de l'El, Courbu, Baroque) ; à décrire si utile.
- Nouvelle IGP ajoutée : Côtes de Gascogne (réelle, très courante, absente de la base).
- Jura : la distinction « ouillé / sous voile » n'existe pas dans le formulaire ; les blancs mélangent les deux styles dans leur signature (Oxydatif : parfois/souvent).
- Savoie : crus (Apremont, Chignin, Abymes…) non distingués ; seule l'appellation Vin de Savoie.
- Corse : les dénominations (Calvi, Figari, Porto-Vecchio, Sartène) partagent une signature générale, peu distinctive.
- Cas « vin jaune » sans région : le Jura est bien retrouvé, mais pas le Savagnin (cépage rare, le Chardonnay passe devant) ; avec le Jura choisi, Savagnin et Château-Chalon sortent. Normal ?
- Fiches cépage ajoutées aussi pour Petit Verdot et Muscadelle (cités par Bordeaux).

## Bourgogne — 2026-12-03

- Côte de Nuits et Côte de Beaune : beaucoup de villages ont des signatures proches (c'est la réalité de la dégustation à l'aveugle) ; les cas ne demandent l'appellation que dans les 4 ou 5 premières pistes.
- Grands crus (Chambertin, Musigny, Romanée-Conti, Montrachet…) : fréquence « rare » ; signatures dérivées de leur village, avec « Longue : toujours ».
- Mâcon avec nom de village (Mâcon-Azé, Mâcon-Lugny…) : lu comme « Mâcon » ; faut-il des alias par village ?
- Contrôle par les notes Wine Enthusiast : très cohérent ; retenus la fraise du Pinot (parfois), les épices et la prune de Gevrey. Non retenus : « fruits tropicaux » de Corton-Charlemagne et Rully (mot du dégustateur, à discuter).
- Relecture : « Fruits rouges : toujours » ramené à « souvent » pour le Pinot (un vieux Bourgogne peut n'avoir plus que sous-bois et épices).
- Chablis : « Boisé : rarement » vrai pour la majorité, pas pour certains premiers et grands crus élevés en fût.

## Relecture par l'IA (œnologue) — 2026-12-03

Relecture d'ensemble des 14 régions après rédaction. Vérifié : aucune couleur, aucun cépage, aucune mention « doux » perdus par rapport à la base d'origine ; les parts et les cépages autorisés sont cohérents avec les cahiers des charges connus.
Corrigé : Tavel (« seule appellation du Rhône consacrée au rosé », pas un « grand cru ») ; Syrah « fréquent » et non « majoritaire » pour le Rhône rouge ; sols de Corbières-Boutenac (argilo-calcaires) ; Crépy intégré à Vin de Savoie depuis 2018 ; La Clape (2015) et Pic Saint-Loup (2017) devenues appellations à part entière ; « Fruits rouges : toujours » ramené à « souvent » pour le Pinot de Bourgogne.
Reste pour les œnologues humains : les noms officiels de La Clape et Pic Saint-Loup (la base garde « Languedoc La Clape », « Languedoc Pic Saint-Loup », avec les noms courts en alias), et les points listés région par région ci-dessus.

## Pays étrangers — 2026-12-03

- Pays étrangers : première version (2026-12-03). Chaque pays a ses cépages par couleur et un petit cours ; ~70 appellations étrangères principales, avec signature. Beaucoup d'autres restent à ajouter (Italie et Espagne surtout).
- Types d'appellations étendus pour l'étranger : DOCG, DOC, IGT, DOCa, DOQ, DO, Qualitätswein, DAC, AVA, WO, GI.
- Cépages cités sans fiche (rares) : Rondinella, Touriga Franca, Trincadeira, Loureiro, Sercial, Malvasia, Xarel·lo, Parellada, Pedro Ximénez, Müller-Thurgau, Dornfelder, Zweigelt, Petite Arvine, Hárslevelű, Agiorgitiko, Bonarda, Grillo.
- Porto et Madère : le formulaire n'a pas de champ « sucre » pour les rouges ; décrits par le fruit confit et le corps (comme les vins doux naturels).
- Géorgie : un vin orange (qvevri) décrit avec le vocabulaire « orange » du formulaire.

## Italie et Espagne — 2026-12-03

- Relecture des pays étrangers (2026-12-03) : Soave (le « Trebbiano di Soave » est le Verdicchio, pas l'Ugni Blanc) ; Etna et Santorin sur sol volcanique (nouveau sol) ; rouges de Swartland et Hunter Valley réécrits (plus frais, moins boisés, ils copiaient Barossa) ; Madère : la Tinta Negra majoritaire ; Rioja : Graciano ; Bierzo : blancs de Godello.
- Lambrusco : un rouge pétillant, mais le formulaire « pétillant » n'a pas de robe rouge (Blanc cristallin, Jaune pâle, Rosé, Doré) : décrit « Rosé » faute de mieux. À trancher (UX).
- Mosel, Rheingau, Nahe : beaucoup de Rieslings y sont demi-secs (Kabinett, Spätlese) ; le formulaire blanc n'a pas de champ sucre, donc rien ne le dit.
- Jerez : « Manzanilla » reste un alias du Jerez (c'est en fait sa propre DO, Manzanilla-Sanlúcar de Barrameda) ; Montilla-Moriles, voisin très proche, sort souvent derrière le Jerez — normal.
- Marsala : du sec au doux ; pas marqué « doux ». Orvieto existe aussi en doux (abboccato, amabile).
- Italie : 32 appellations ajoutées (Piémont, Lombardie, Trentin-Haut-Adige, Frioul, Vénétie, Toscane, Marches, Abruzzes, Ombrie, Latium, Campanie, Basilicate, Pouilles, Sicile, Sardaigne). Restent : Sangiovese di Romagna, Teroldego, Nero di Troia, Brachetto, Recioto, Vin Santo…
- Espagne : 20 appellations ajoutées (Pays basque, Galice, Aragon, Catalogne, Valence, Murcie, Castille-La Manche, Madrid, Andalousie, Canaries). Restent : Rías Baixas sous-zones, Cigales, Bullas, Binissalem, Tenerife, Ribera del Guadiana…
- Alias à surveiller pour la lecture d'étiquette (noms de villes) : Alicante, Málaga, Marsala, Trento, Orvieto, Frascati — le moteur ne les prend que sur une ligne courte ou après « Denominación de Origen » / « DOC ».
- Cépages cités sans fiche : Carricante, Schiava, Friulano, Ribolla Gialla, Rondinella, Grechetto, Malvasia Nera, Frappato, Catarratto, Vernaccia, Tinta Negra.
- Compléments : Friuli Colli Orientali, Maremma Toscana, Veneto, Salento, Puglia, Umbria (IGT), Valencia, Vino de la Tierra de Castilla y León, Ribeiro, Cigales ; écritures longues d'étiquette ajoutées en alias (Valpolicella Classico Superiore Ripasso, Barbera d'Asti Superiore, Bolgheri Superiore…). Cépages cités sans fiche en plus : Refosco, Nero di Troia, Merseguera, Treixadura.

## Corse — 2026-12-03

- Corse, lot détaillé (2026-12-03) : chaque dénomination a maintenant sa signature (Sartène : Sciaccarellu plus solaire qu'Ajaccio ; Calvi : rouges mûrs, blancs floraux ; Figari : rouges sombres et fermes ; Porto-Vecchio : frais, rosés vifs) — ce sont des tendances de terroir, à confirmer par des dégustateurs corses.
- Nouvelle dénomination : Vin de Corse Coteaux du Cap Corse (blancs de Vermentinu très salins sur schistes).
- Le rosé passe en premier pour Vin de Corse et Porto-Vecchio (plus de la moitié de la production corse) ; à vérifier par dénomination.
- Minustellu ajouté comme synonyme du Graciano (identité génétique admise) ; Niellucciu présenté comme « proche du Sangiovese » (parenté discutée).
- Fiches ajoutées : Biancu Gentile, Carcaghjolu Neru. Cités sans fiche : Codivarta. Restent hors base : Morescola, Barbarossa, Genovese, Rossola.
- Sans rien choisir, un rouge clair poivré et framboisé sort d'abord Beaujolais, Bourgogne, Loire, Jura avant la Corse : normal (régions bien plus courantes, profils proches) ; la Corse sort dès que le Sciaccarellu est choisi.
- Écritures corses reconnues sur les étiquettes : Vermentinu, Malvasia di Corsica, « Corse Calvi », « Corse Sartène »….

## Sucre, chaleur, bulles — 2026-12-03

- Nouveaux champs du formulaire (décision 2026-12-03-formulaire-sucre-chaleur-aromes) : sucrosité (blanc, rouge), chaleur de l'alcool (rouge, blanc, rosé), effervescence (pétillant), petit perlant (blanc). Le moteur les déduit tant qu'aucune signature ne les écrit : sucre d'après le drapeau « doux » de l'appellation (et, pour une région, s'il y existe des vins doux de cette couleur), chaleur d'après le climat de la région ou du pays et le corps du cépage. À affiner par des signatures écrites là où c'est faux (ex. Riesling allemand demi-sec : fait pour la Moselle seulement).
- Signatures ajoutées : effervescence (Champagne mousseux, Moscato d'Asti perlant, Lambrusco pétillant et rouge violacé, Prosecco), petit perlant (Muscadet Sèvre et Maine, Vinho Verde), sucrosité (Moselle, Vouvray).
- Arômes : 34 arômes cités par les fiches cépage ajoutés à la roue (pétrole, olive noire, garrigue, fleur d'oranger…), et une famille Pâtisserie (beurre, brioche, noisette, levure) pour les blancs élevés sur lies ; quelques écritures alignées (Cire → Cire d'abeille, Graphite → Mine de crayon, Cacao → Chocolat…).

## Fiches cépage face à leurs appellations — 2026-12-04

La vérification compare chaque fiche cépage (notes de 1 à 5) à ce que disent les signatures des appellations où il
domine (décision 2026-12-04-profil-continu). Liste à jour : `npm run check:knowledge -- --avertissements`.

**Principe retenu** : la fiche décrit le vin sec et monocépage typique ; elle peut garder un extrême quand c'est
ce qui distingue le cépage (tanins 5 du Nebbiolo, acidité 2 du Gewurztraminer). La moyenne des appellations, elle,
est mécaniquement tirée vers le centre (« souvent vive, parfois tranchante » ≈ 4,2) et mélange secs, doux et
assemblages : un écart n'est donc pas une erreur en soi.

**Corrigé (11 fiches, à relire)** — l'extrême ne correspondait pas au vin courant :
- Chenin Blanc et Sauvignon Blanc : acidité 5 → 4 (vive, rarement tranchante ; le Riesling garde 5) ; Picpoul 5 → 4.
- Syrah, Malbec, Tannat : corps 5 → 4 (Côte-Rôtie, Cahors, Madiran : denses mais pas les plus amples ; le
  Shiraz australien et le Malbec argentin restent au-dessus).
- Gamay : tanins 1 → 2 (légers mais présents, nets dans les crus du Beaujolais). Pinotage : tanins 3 → 4.
- Zinfandel / Primitivo : acidité 2 → 3. Clairette et Bourboulenc : corps 2 → 3 (blancs du Sud assez amples).

**Gardé tel quel, à confirmer** :
- Extrêmes distinctifs : tanins 5 du Cabernet Sauvignon, du Nebbiolo, du Mourvèdre, du Tannat ; acidité 5 du
  Riesling, du Savagnin, du Furmint, du Sangiovese, de la Barbera, du Nebbiolo, du Xinomavro.
- Acidité basse qui caractérise le cépage, contre des signatures régionales plus fraîches : Gewurztraminer,
  Chasselas, Palomino, Arneis, Sémillon (2). Ici, ce sont plutôt les signatures d'Alsace ou de Savoie qui
  pourraient être trop génériques.
- Mélange de styles : Muscat (corps tiré par les vins doux naturels), Furmint (Tokaji), Muscadelle.
- Pinot Gris : corps 4 (Alsace) contre 2,4 d'après ses appellations (Pinot Grigio italiens légers) — deux vins
  différents sous un même cépage ; Falanghina, corps 3 contre 1,5 : signature campanienne peut-être trop maigre.
- Cinsault, Mondeuse, Sciaccarellu, Carignan, Niellucciu, Mauzac, Ugni Blanc, Bobal, Carménère : écarts modérés,
  cohérents avec le rôle d'assemblage de ces cépages.

## Cépages et sucre — 2026-12-04

- Riesling, Gewurztraminer, Pinot Gris : sucrosité ajoutée à la fiche (sec souvent ; demi-sec, moelleux, liquoreux
  parfois) pour les vendanges tardives et sélections de grains nobles, qui ne sont pas des appellations à part.
- Le moteur lit désormais le drapeau `doux` des appellations pour savoir quels cépages font des vins doux
  (décision 2026-12-04-cepages-doux) : un drapeau oublié ou abusif se voit maintenant dans les pistes de cépage.
  À vérifier en priorité : Macvin du Jura (vin de liqueur, compte comme doux), Pineau des Charentes, Floc de Gascogne.

## Bulles : corps et vivacité — 2026-12-05

Pour la carte des saveurs des bulles (décision 2026-12-05-carte-des-saveurs-v2), corps et vivacité écrits dans les
signatures pétillantes qui ne les avaient pas (21 appellations). Repères : Crémant d'Alsace, Seyssel, Blanquette et
Gaillac légers ; Champagne moyen, parfois ample (blancs de noirs vineux) ou léger (blancs de blancs) ; Vouvray et
Franciacorta parfois amples ; Saint-Péray (Marsanne, Roussanne) et vins doux (Clairette de Die, Moscato) souples.
À confirmer : Lambrusco (corps moyen), Bugey-Cerdon (vivacité fraîche malgré le sucre).

## Cépages par type de vin, et vérification des fiches — 2026-12-05

- Fiches confrontées à des sources spécialisées (décision 2026-12-05-carte-placee-par-cepage, sources citées) :
  21 cépages principaux concordants. Corrigé : **Sémillon** acidité 2 → 3 (moyenne ; haute dans les liquoreux).
  À confirmer : acidité du Meunier (les sources divergent : un peu plus ou un peu moins acide que le Pinot Noir).
- `signatures` par type écrites (corps, vivacité) : bulles — Chardonnay, Pinot Noir, Pinot Meunier ; rosé — Grenache,
  Cinsault, Syrah, Mourvèdre, Cabernet Franc, Gamay, Pinot Noir. Elles placent ces cépages sur les cartes des bulles
  et des rosés, et le moteur les lit pour ces types.
- Cas « Rosado de Cigales » élargi à 4 pistes : à égalité avec les rosados de Garnacha de Navarra et La Mancha.

# À relire — ce qui attend un regard d'œnologue

> Généré par `npm run check:knowledge` — ne pas modifier à la main. Pour noter un doute : un champ `doute:` dans
> l'entrée concernée (YAML). Pour lever un doute : corriger l'entrée, retirer le doute, passer l'entrée en `statut: relu`.

**Relu par un œnologue** : 0/448 appellations · 0/104 cépages · 0/14 régions · 0/19 pays.

## Régions

- **Bordeaux** — Style des Côtes de Bordeaux à confirmer ; fréquences à recouper avec les volumes (volume_hl) et la visibilité au restaurant.
- **Bourgogne** — Villages de la Côte proches entre eux, grands crus dérivés de leur village (« longue : toujours ») : à affiner par un dégustateur.
- **Corse** — Signatures des dénominations (Sartène, Calvi, Figari, Porto-Vecchio) : tendances de terroir à confirmer par des dégustateurs corses.
- **Languedoc** — Villages et crus (Pézenas, Terrasses du Larzac, Minervois La Livinière…) peu distincts entre eux ; signatures dérivées d'un socle commun.
- **Loire** — Parts régionales : Melon « fréquent » et Sauvignon « majoritaire » à égalité avec le Chenin — à pondérer selon les volumes réels.
- **Rhône** — Villages du sud (Cairanne, Vinsobres, Vacqueyras, Rasteau, Lirac, Beaumes-de-Venise) : signatures proches, peu distinctives — à affiner.

## Appellations · etranger/italie.yaml

- **Lambrusco** — Corps « moyen » à confirmer (pétillant rouge).

## Appellations · france/beaujolais.yaml

- **Fleurie** — Proche de Chiroubles (crus floraux) : signatures peu distinctes.
- **Moulin-à-Vent** — Proche de Morgon (crus structurés) : signatures peu distinctes.

## Appellations · france/bourgogne.yaml

- **Chablis Premier Cru** — « Boisé : rarement » vrai pour la plupart des Chablis, moins pour certains premiers crus élevés en fût.
- **Chablis Grand Cru** — « Boisé : rarement » vrai pour la plupart des Chablis, moins pour certains grands crus élevés en fût.
- **Corton-Charlemagne** — Notes publiques : « fruits tropicaux » — mot du dégustateur, non retenu, à discuter.
- **Rully** — Notes publiques : « fruits tropicaux » — non retenu, à discuter.

## Appellations · france/corse.yaml

- **Vin de Corse** — Le rosé passe en premier (plus de la moitié de la production corse) : à vérifier par dénomination.
- **Vin de Corse Porto-Vecchio** — Le rosé passe en premier : à vérifier.

## Appellations · france/jura.yaml

- **Arbois** — Blancs : signature mêlant ouillé et sous voile — styles non distingués.
- **Côtes du Jura** — Blancs : signature mêlant ouillé et sous voile (Oxydatif parfois) — styles non distingués.
- **Macvin du Jura** — Vin de liqueur : compte comme doux pour le sucre des cépages (Chardonnay, Savagnin) — à confirmer.

## Appellations · france/loire.yaml

- **Muscadet Sèvre et Maine** — Notes de dégustation publiques : « onctueuse » (élevage sur lie) — non retenu, à regarder.
- **Coteaux d'Ancenis** — Blanc de Malvoisie (Pinot Gris) souvent moelleux ; pas de signature écrite.
- **Anjou** — Notes de dégustation publiques : blancs souvent boisés, amande et noix (Chenins secs élevés en fût) — non retenu, à regarder.
- **Saumur** — Notes de dégustation publiques : blancs souvent boisés (élevage en fût de certains Chenins) — non retenu, à regarder.
- **Menetou-Salon** — Signature très proche de Sancerre, peu distinctive : à affiner.
- **Quincy** — Signature très proche de Sancerre, peu distinctive : à affiner.
- **Reuilly** — Signature très proche de Sancerre, peu distinctive : à affiner.
- **Coteaux du Giennois** — Signature très proche de Sancerre, peu distinctive : à affiner.

## Appellations · france/provence.yaml

- **Côtes de Provence** — Rosé : Grenache et Cinsault « majoritaire » à égalité ; Tibouren cité sans fiche.

## Appellations · france/rhone.yaml

- **Hermitage** — Notes publiques : « boisé, vanille, cèdre » (élevage moderne) — non retenu, à discuter.
- **Cornas** — Notes publiques : « boisé, vanille, cèdre » (élevage moderne) — non retenu, à discuter.
- **Costières de Nîmes** — Rattachée au Rhône (administrativement), géographiquement en Languedoc : signature écrite en conséquence.

## Appellations · france/savoie.yaml

- **Vin de Savoie** — Crus (Apremont, Chignin, Abymes…) non distingués ; Crépy y est intégré depuis 2018.
- **Bugey** — Vivacité « fraîche » malgré le sucre (Cerdon) à confirmer.

## Cépages

- **Pinot Meunier** — Acidité : les sources divergent (un peu plus ou un peu moins acide que le Pinot Noir).
- **Niellucciu** — Présenté comme « proche du Sangiovese » : parenté discutée.
- **Graciano** — Minustellu (Corse) donné comme synonyme : identité génétique admise, à confirmer.

## Fiches cépage et appellations en désaccord (relevé par la vérification)

- Pinot Noir : fiche et appellations divergent (tanins 2 sur la fiche, 2.8 là où il domine (Alsace, Bourgogne, Irancy) ; corps 2 sur la fiche, 2.8 là où il domine (Alsace, Bourgogne, Irancy)) — à trancher
- Syrah : fiche et appellations divergent (acidité 3 sur la fiche, 3.8 là où il domine (Minervois La Livinière, Côte Rôtie, Saint-Joseph)) — à trancher
- Sémillon : fiche et appellations divergent (corps 4 sur la fiche, 3.0 là où il domine (Bordeaux Supérieur, Graves, Sainte-Foy-Bordeaux)) — à trancher
- Touriga Nacional : fiche et appellations divergent (corps 4 sur la fiche, 3.0 là où il domine (Dão) ; acidité 3 sur la fiche, 4.0 là où il domine (Dão)) — à trancher

## Écarts assumés (deux visages d'un cépage)

- **Malbec** — Deux visages : la fiche décrit le Malbec de Cahors, sombre et ferme ; celui de Mendoza, plus mûr et velouté (tanins présents plutôt que marqués), vit dans ses appellations argentines.
- **Pinot Gris** — Deux visages : la fiche décrit le Pinot Gris d'Alsace, ample et riche ; le Pinot Grigio italien, léger et vif, vit dans ses appellations (Venezie, Veneto, Alto Adige).

## Cépages cités sans fiche

Tibouren (8), Rondinella (4), Molette (3), Xarel·lo (3), Parellada (3), Touriga Franca (3), Malvasia (3), Grillo (3), Ribolla Gialla (3), Counoise (2), Trincadeira (2), Loureiro (2), Sercial (2), Müller-Thurgau (2), Petite Arvine (2), Hárslevelű (2), Bonarda (2), Pineau d'Aunis (2), Courbu (2), Friulano (2), Grechetto (2), Malvasia Nera (2), Catarratto (2), Dornfelder (1), Zweigelt (1), Agiorgitiko (1), Codivarta (1), Abouriou (1), Duras (1), Len de l'El (1), Baroque (1), Merseguera (1), Treixadura (1), Carricante (1), Schiava (1), Vernaccia (1), Frappato (1), Refosco (1), Nero di Troia (1), Tinta Negra (1)

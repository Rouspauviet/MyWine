# Sommaire de la base de connaissances

> Généré par `npm run check:knowledge` — ne pas modifier à la main. Format et règles : [README.md](README.md) · doutes : [A_RELIRE.md](A_RELIRE.md).

**448 appellations · 104 cépages · 14 régions · 19 pays · 177 cas de test** — relus par un œnologue : 0 appellations, 0 cépages, 0 régions.

| Fichier | Contenu |
|---|---|
| `appellations/france/<région>.yaml` · `appellations/etranger/<pays>.yaml` | les appellations, un fichier par région française et par pays (liste ci-dessous) |
| `regions.yaml` | les 14 régions françaises : cépages par couleur, petit cours |
| `pays.yaml` | les 19 pays (climat, voisins) ; 18 décrits comme des régions |
| `cepages.yaml` | 104 fiches cépage ; `autres-cepages.yaml` : cépages seulement nommés |
| `tests/cas.yaml` | les cas de dégustation rejoués à chaque vérification (sections ci-dessous) |
| `tests/cas-etiquettes.yaml` | 21 textes d'étiquette et ce que la lecture doit en tirer |
| `tests/references/*.yaml` | 477 vins de référence (mode projet) : couverture du formulaire, justesse du moteur par niveau |
| `aromes.yaml`, `styles.yaml`, `climats.yaml`, `sols.yaml`, `assemblages.yaml`, `millesimes.yaml`, `producteurs.yaml` | vocabulaire et repères partagés |
| `outils/propositions/` | propositions chiffrées tirées de notes de dégustation publiques (contrôle, pas vérité) |

## Appellations, par fichier

### france/alsace.yaml (3)

Alsace *(AOC, blanc, rouge)* · Alsace Grand Cru *(AOC, blanc)* · Crémant d'Alsace *(AOC, pétillant)*

### france/beaujolais.yaml (13)

Beaujolais *(AOC, rouge, rosé, blanc)* · Beaujolais Villages *(AOC, rouge, rosé, blanc)* · Brouilly *(AOC, rouge)* · Côte de Brouilly *(AOC, rouge)* · Chénas *(AOC, rouge)* · Chiroubles *(AOC, rouge)* · Fleurie *(AOC, rouge)* · Juliénas *(AOC, rouge)* · Morgon *(AOC, rouge)* · Moulin-à-Vent *(AOC, rouge)* · Régnié *(AOC, rouge)* · Saint-Amour *(AOC, rouge)* · Coteaux du Lyonnais *(AOC, rouge, blanc, rosé)*

### france/bordeaux.yaml (33)

Bordeaux *(AOC, rouge, blanc, rosé, clairet)* · Bordeaux Supérieur *(AOC, rouge, blanc)* · Médoc *(AOC, rouge, blanc)* · Haut-Médoc *(AOC, rouge)* · Pauillac *(AOC, rouge)* · Saint-Estèphe *(AOC, rouge)* · Saint-Julien *(AOC, rouge)* · Margaux *(AOC, rouge)* · Moulis-en-Médoc *(AOC, rouge)* · Listrac-Médoc *(AOC, rouge)* · Saint-Émilion *(AOC, rouge)* · Saint-Émilion Grand Cru *(AOC, rouge)* · Pomerol *(AOC, rouge)* · Lalande-de-Pomerol *(AOC, rouge)* · Fronsac *(AOC, rouge)* · Canon-Fronsac *(AOC, rouge)* · Graves *(AOC, rouge, blanc)* · Pessac-Léognan *(AOC, rouge, blanc)* · Sauternes *(AOC, blanc)* · Barsac *(AOC, blanc)* · Entre-Deux-Mers *(AOC, blanc)* · Blaye Côtes de Bordeaux *(AOC, rouge, blanc)* · Côtes de Bourg *(AOC, rouge, blanc)* · Castillon Côtes de Bordeaux *(AOC, rouge)* · Francs Côtes de Bordeaux *(AOC, rouge, blanc)* · Côtes de Bordeaux *(AOC, rouge, blanc)* · Loupiac *(AOC, blanc)* · Sainte-Croix-du-Mont *(AOC, blanc)* · Cadillac *(AOC, blanc)* · Cérons *(AOC, blanc)* · Graves de Vayres *(AOC, rouge, blanc)* · Sainte-Foy-Bordeaux *(AOC, rouge, blanc)* · Crémant de Bordeaux *(AOC, pétillant)*

### france/bourgogne.yaml (56)

Bourgogne *(AOC, rouge, blanc, rosé)* · Bourgogne Aligoté *(AOC, blanc)* · Bourgogne Passe-Tout-Grains *(AOC, rouge, rosé)* · Crémant de Bourgogne *(AOC, pétillant)* · Petit Chablis *(AOC, blanc)* · Chablis *(AOC, blanc)* · Chablis Premier Cru *(AOC, blanc)* · Chablis Grand Cru *(AOC, blanc)* · Irancy *(AOC, rouge)* · Saint-Bris *(AOC, blanc)* · Marsannay *(AOC, rouge, rosé, blanc)* · Fixin *(AOC, rouge, blanc)* · Gevrey-Chambertin *(AOC, rouge)* · Morey-Saint-Denis *(AOC, rouge, blanc)* · Chambolle-Musigny *(AOC, rouge)* · Vougeot *(AOC, rouge, blanc)* · Vosne-Romanée *(AOC, rouge)* · Nuits-Saint-Georges *(AOC, rouge, blanc)* · Côte de Nuits-Villages *(AOC, rouge, blanc)* · Ladoix *(AOC, rouge, blanc)* · Pernand-Vergelesses *(AOC, rouge, blanc)* · Aloxe-Corton *(AOC, rouge, blanc)* · Savigny-lès-Beaune *(AOC, rouge, blanc)* · Chorey-lès-Beaune *(AOC, rouge, blanc)* · Beaune *(AOC, rouge, blanc)* · Pommard *(AOC, rouge)* · Volnay *(AOC, rouge)* · Monthélie *(AOC, rouge, blanc)* · Saint-Aubin *(AOC, rouge, blanc)* · Auxey-Duresses *(AOC, rouge, blanc)* · Meursault *(AOC, rouge, blanc)* · Puligny-Montrachet *(AOC, rouge, blanc)* · Chassagne-Montrachet *(AOC, rouge, blanc)* · Santenay *(AOC, rouge, blanc)* · Maranges *(AOC, rouge, blanc)* · Côte de Beaune-Villages *(AOC, rouge)* · Corton *(AOC, rouge, blanc)* · Corton-Charlemagne *(AOC, blanc)* · Montrachet *(AOC, blanc)* · Chambertin *(AOC, rouge)* · Clos de Vougeot *(AOC, rouge)* · Musigny *(AOC, rouge, blanc)* · Richebourg *(AOC, rouge)* · Romanée-Conti *(AOC, rouge)* · Bouzeron *(AOC, blanc)* · Rully *(AOC, rouge, blanc)* · Mercurey *(AOC, rouge, blanc)* · Givry *(AOC, rouge, blanc)* · Montagny *(AOC, blanc)* · Mâcon *(AOC, blanc, rouge, rosé)* · Mâcon Villages *(AOC, blanc)* · Pouilly-Fuissé *(AOC, blanc)* · Pouilly-Loché *(AOC, blanc)* · Pouilly-Vinzelles *(AOC, blanc)* · Saint-Véran *(AOC, blanc)* · Viré-Clessé *(AOC, blanc)*

### france/champagne.yaml (3)

Champagne *(AOC, pétillant)* · Coteaux Champenois *(AOC, blanc, rouge)* · Rosé des Riceys *(AOC, rosé)*

### france/corse.yaml (10)

Ajaccio *(AOC, rouge, rosé, blanc)* · Patrimonio *(AOC, rouge, blanc, rosé)* · Muscat du Cap Corse *(AOC, blanc)* · Vin de Corse *(AOC, rosé, rouge, blanc)* · Vin de Corse Calvi *(AOC, rouge, rosé, blanc)* · Vin de Corse Figari *(AOC, rouge, rosé, blanc)* · Vin de Corse Porto-Vecchio *(AOC, rosé, rouge, blanc)* · Vin de Corse Sartène *(AOC, rouge, rosé, blanc)* · Île de Beauté *(IGP, rouge, blanc, rosé)* · Vin de Corse Coteaux du Cap Corse *(AOC, blanc, rouge, rosé)*

### france/ile-de-france.yaml (1)

Vin de Pays de l'Île de France *(IGP, rouge, blanc)*

### france/jura.yaml (6)

Arbois *(AOC, blanc, rouge, rosé)* · Château-Chalon *(AOC, blanc)* · L'Étoile *(AOC, blanc)* · Côtes du Jura *(AOC, blanc, rouge, rosé)* · Crémant du Jura *(AOC, pétillant)* · Macvin du Jura *(AOC, blanc)*

### france/languedoc.yaml (43)

Languedoc *(AOC, rouge, blanc, rosé)* · La Clape *(AOC, rouge, blanc)* · Pic Saint-Loup *(AOC, rouge, rosé)* · Languedoc Pézenas *(AOC, rouge)* · Languedoc Terrasses du Larzac *(AOC, rouge)* · Faugères *(AOC, rouge, blanc, rosé)* · Saint-Chinian *(AOC, rouge, blanc, rosé)* · Fitou *(AOC, rouge)* · Minervois *(AOC, rouge, blanc, rosé)* · Minervois La Livinière *(AOC, rouge)* · Corbières *(AOC, rouge, blanc, rosé)* · Corbières Boutenac *(AOC, rouge)* · Malepère *(AOC, rouge, rosé)* · Cabardès *(AOC, rouge, rosé)* · Limoux *(AOC, blanc, rouge)* · Crémant de Limoux *(AOC, pétillant)* · Blanquette de Limoux *(AOC, pétillant)* · Clairette du Languedoc *(AOC, blanc)* · Muscat de Frontignan *(AOC, blanc)* · Muscat de Mireval *(AOC, blanc)* · Muscat de Lunel *(AOC, blanc)* · Muscat de Saint-Jean-de-Minervois *(AOC, blanc)* · Pays d'Oc *(IGP, rouge, blanc, rosé)* · Gard *(IGP, rouge, rosé)* · Hérault *(IGP, rouge, blanc)* · Aude *(IGP, rouge, blanc)* · Haute Vallée de l'Aude *(IGP, rouge, blanc)* · Pays Cathare *(IGP, rouge)* · Duché d'Uzès *(IGP, rouge, blanc)* · Cévennes *(IGP, rouge, blanc)* · Mont Baudile *(IGP, rouge)* · Côtes de Thau *(IGP, blanc)* · Val de Cesse *(IGP, rouge)* · Val de Dagne *(IGP, rouge)* · Sables de Camargue *(IGP, rouge, rosé)* · Coteaux Flaviens *(IGP, rouge)* · Terre de Sommières *(IGP, rouge)* · Saint-Guilhem-le-Désert *(IGP, rouge, blanc)* · Haute Vallée de l'Orb *(IGP, rouge)* · Vallée du Paradis *(IGP, rouge)* · Côtes de Brian *(IGP, rouge)* · Picpoul de Pinet *(AOC, blanc)* · Coteaux de Narbonne *(IGP, rouge, blanc)*

### france/loire.yaml (47)

Muscadet *(AOC, blanc)* · Muscadet Sèvre et Maine *(AOC, blanc)* · Muscadet Côtes de Grandlieu *(AOC, blanc)* · Muscadet Coteaux de la Loire *(AOC, blanc)* · Gros Plant du Pays Nantais *(AOC, blanc)* · Fiefs Vendéens *(AOC, rosé, rouge, blanc)* · Coteaux d'Ancenis *(AOC, rouge, rosé, blanc)* · Anjou *(AOC, rouge, blanc)* · Anjou-Gamay *(AOC, rouge)* · Anjou Villages *(AOC, rouge)* · Anjou Villages Brissac *(AOC, rouge)* · Savennières *(AOC, blanc)* · Coteaux du Layon *(AOC, blanc)* · Coteaux de l'Aubance *(AOC, blanc)* · Bonnezeaux *(AOC, blanc)* · Quarts de Chaume *(AOC, blanc)* · Saumur *(AOC, rouge, blanc, pétillant, rosé)* · Saumur Champigny *(AOC, rouge)* · Crémant de Loire *(AOC, pétillant)* · Touraine *(AOC, blanc, rouge, rosé)* · Touraine Amboise *(AOC, rouge, blanc, rosé)* · Touraine Azay-le-Rideau *(AOC, blanc, rosé)* · Touraine Mesland *(AOC, rouge, blanc, rosé)* · Vouvray *(AOC, blanc, pétillant)* · Montlouis-sur-Loire *(AOC, blanc, pétillant)* · Chinon *(AOC, rouge, rosé, blanc)* · Bourgueil *(AOC, rouge, rosé)* · Saint-Nicolas-de-Bourgueil *(AOC, rouge, rosé)* · Cheverny *(AOC, blanc, rouge, rosé)* · Cour-Cheverny *(AOC, blanc)* · Valençay *(AOC, blanc, rouge, rosé)* · Orléans *(AOC, rouge, blanc, rosé)* · Orléans-Cléry *(AOC, rouge)* · Pouilly-Fumé *(AOC, blanc)* · Sancerre *(AOC, blanc, rouge, rosé)* · Menetou-Salon *(AOC, blanc, rouge, rosé)* · Quincy *(AOC, blanc)* · Reuilly *(AOC, blanc, rouge, rosé)* · Coteaux du Giennois *(AOC, blanc, rouge, rosé)* · Côte Roannaise *(AOC, rouge, rosé)* · Saint-Pourçain *(AOC, rouge, blanc, rosé)* · Val de Loire *(IGP, blanc, rouge, rosé)* · Charentes *(IGP, blanc, rouge)* · Coteaux du Cher et de l'Arnon *(IGP, blanc, rouge)* · Rosé d'Anjou *(AOC, rosé)* · Cabernet d'Anjou *(AOC, rosé)* · Rosé de Loire *(AOC, rosé)*

### france/provence.yaml (13)

Côtes de Provence *(AOC, rosé, rouge, blanc)* · Coteaux d'Aix-en-Provence *(AOC, rosé, rouge, blanc)* · Palette *(AOC, rouge, blanc, rosé)* · Cassis *(AOC, blanc, rosé, rouge)* · Bandol *(AOC, rouge, rosé, blanc)* · Les Baux-de-Provence *(AOC, rouge, rosé, blanc)* · Coteaux Varois en Provence *(AOC, rosé, rouge, blanc)* · Coteaux de Pierrevert *(AOC, rouge, rosé, blanc)* · Méditerranée *(IGP, rouge, rosé)* · Var *(IGP, rouge, rosé)* · Bouches-du-Rhône *(IGP, rouge, rosé)* · Alpilles *(IGP, rouge, rosé)* · Coteaux du Verdon *(IGP, rouge, rosé)*

### france/rhone.yaml (29)

Côte Rôtie *(AOC, rouge)* · Condrieu *(AOC, blanc)* · Château-Grillet *(AOC, blanc)* · Saint-Joseph *(AOC, rouge, blanc)* · Crozes-Hermitage *(AOC, rouge, blanc)* · Hermitage *(AOC, rouge, blanc)* · Cornas *(AOC, rouge)* · Saint-Péray *(AOC, blanc, pétillant)* · Châteauneuf-du-Pape *(AOC, rouge, blanc)* · Gigondas *(AOC, rouge, rosé, blanc)* · Vacqueyras *(AOC, rouge, blanc, rosé)* · Beaumes-de-Venise *(AOC, rouge)* · Muscat de Beaumes-de-Venise *(AOC, blanc)* · Rasteau *(AOC, rouge, rosé, blanc)* · Lirac *(AOC, rouge, blanc, rosé)* · Tavel *(AOC, rosé)* · Cairanne *(AOC, rouge, blanc)* · Vinsobres *(AOC, rouge)* · Côtes du Rhône *(AOC, rouge, blanc, rosé)* · Côtes du Rhône Villages *(AOC, rouge, blanc, rosé)* · Ventoux *(AOC, rouge, rosé, blanc)* · Luberon *(AOC, rosé, rouge, blanc)* · Grignan-les-Adhémar *(AOC, rouge, blanc, rosé)* · Costières de Nîmes *(AOC, rouge, rosé, blanc)* · Clairette de Die *(AOC, pétillant)* · Vaucluse *(IGP, rouge, rosé)* · Ardèche *(IGP, rouge, blanc)* · Drôme *(IGP, rouge, blanc)* · Collines Rhodaniennes *(IGP, rouge, blanc)*

### france/roussillon.yaml (9)

Côtes du Roussillon *(AOC, rouge, blanc, rosé)* · Côtes du Roussillon Villages *(AOC, rouge)* · Maury *(AOC, rouge, blanc)* · Banyuls *(AOC, rouge, blanc)* · Collioure *(AOC, rouge, rosé, blanc)* · Muscat de Rivesaltes *(AOC, blanc)* · Rivesaltes *(AOC, rouge, blanc)* · Pyrénées-Orientales *(IGP, rouge, blanc)* · Côtes Catalanes *(IGP, rouge, blanc)*

### france/savoie.yaml (7)

Vin de Savoie *(AOC, blanc, rouge, rosé)* · Roussette de Savoie *(AOC, blanc)* · Seyssel *(AOC, blanc, pétillant)* · Bugey *(AOC, rouge, blanc, pétillant, rosé)* · Roussette du Bugey *(AOC, blanc)* · Crépy *(AOC, blanc)* · Ain *(IGP, rouge, blanc)*

### france/sud-ouest.yaml (34)

Bergerac *(AOC, rouge, blanc, rosé)* · Côtes de Bergerac *(AOC, rouge, blanc)* · Pécharmant *(AOC, rouge)* · Monbazillac *(AOC, blanc)* · Rosette *(AOC, blanc)* · Saussignac *(AOC, blanc)* · Montravel *(AOC, blanc, rouge)* · Côtes du Marmandais *(AOC, rouge, rosé, blanc)* · Duras *(AOC, rouge, blanc)* · Buzet *(AOC, rouge, rosé, blanc)* · Cahors *(AOC, rouge)* · Gaillac *(AOC, rouge, blanc, pétillant, rosé)* · Fronton *(AOC, rouge, rosé)* · Marcillac *(AOC, rouge, rosé)* · Entraygues-Le Fel *(AOC, rouge, blanc)* · Estaing *(AOC, rouge, blanc, rosé)* · Saint-Sardos *(AOC, rouge)* · Jurançon *(AOC, blanc)* · Jurançon Sec *(AOC, blanc)* · Madiran *(AOC, rouge)* · Pacherenc du Vic-Bilh *(AOC, blanc)* · Irouléguy *(AOC, rouge, rosé, blanc)* · Tursan *(AOC, rouge, blanc, rosé)* · Béarn *(AOC, rouge, rosé, blanc)* · Gers *(IGP, rouge, blanc)* · Landes *(IGP, rouge, blanc)* · Pyrénées-Atlantiques *(IGP, rouge, blanc)* · Lot *(IGP, rouge, blanc)* · Lot-et-Garonne *(IGP, rouge)* · Dordogne *(IGP, rouge, blanc)* · Comté Tolosan *(IGP, rouge, blanc, rosé)* · Coteaux du Quercy *(IGP, rouge)* · Coteaux de Glanes *(IGP, rouge)* · Côtes de Gascogne *(IGP, rouge, blanc)*

### france/vin-de-france.yaml (1)

Vin de France *(VSIG)*

### etranger/afrique-du-sud.yaml (2)

Stellenbosch *(WO, rouge, blanc)* · Swartland *(WO, blanc, rouge)*

### etranger/allemagne.yaml (5)

Mosel *(Qualitätswein, blanc)* · Rheingau *(Qualitätswein, blanc)* · Pfalz *(Qualitätswein, blanc, rouge)* · Rheinhessen *(Qualitätswein, blanc)* · Nahe *(Qualitätswein, blanc)*

### etranger/argentine.yaml (2)

Mendoza *(GI, rouge, blanc)* · Salta *(GI, blanc, rouge)*

### etranger/australie.yaml (7)

Barossa Valley *(GI, rouge)* · McLaren Vale *(GI, rouge)* · Coonawarra *(GI, rouge)* · Margaret River *(GI, rouge, blanc)* · Clare Valley *(GI, blanc)* · Hunter Valley *(GI, blanc, rouge)* · Yarra Valley *(GI, rouge, blanc)*

### etranger/autriche.yaml (3)

Wachau *(DAC, blanc)* · Kamptal *(DAC, blanc)* · Mittelburgenland *(DAC, rouge)*

### etranger/chili.yaml (3)

Valle del Maipo *(DO, rouge)* · Valle de Colchagua *(DO, rouge)* · Valle de Casablanca *(DO, blanc)*

### etranger/espagne.yaml (37)

Rioja *(DOCa, rouge, blanc, rosé)* · Ribera del Duero *(DO, rouge)* · Toro *(DO, rouge)* · Priorat *(DOQ, rouge)* · Montsant *(DO, rouge)* · Rías Baixas *(DO, blanc)* · Rueda *(DO, blanc)* · Cava *(DO, pétillant)* · Jerez *(DO, blanc)* · Manzanilla-Sanlúcar de Barrameda *(DO, blanc)* · Bierzo *(DO, rouge, blanc)* · Navarra *(DO, rosé, rouge)* · Jumilla *(DO, rouge)* · Getariako Txakolina *(DO, blanc)* · Valdeorras *(DO, blanc, rouge)* · Ribeira Sacra *(DO, rouge, blanc)* · Campo de Borja *(DO, rouge)* · Calatayud *(DO, rouge)* · Cariñena *(DO, rouge)* · Somontano *(DO, rouge, blanc)* · Penedès *(DO, blanc, rouge)* · Terra Alta *(DO, blanc, rouge)* · Empordà *(DO, rouge)* · Utiel-Requena *(DO, rouge, rosé)* · Yecla *(DO, rouge)* · Alicante *(DO, rouge, blanc)* · La Mancha *(DO, rouge, blanc)* · Valdepeñas *(DO, rouge)* · Vinos de Madrid *(DO, rouge)* · Montilla-Moriles *(DO, blanc)* · Málaga *(DO, blanc)* · Lanzarote *(DO, blanc)* · Vino de la Tierra de Castilla *(IGP, rouge, blanc)* · Valencia *(DO, rouge, blanc)* · Vino de la Tierra de Castilla y León *(IGP, rouge, blanc)* · Ribeiro *(DO, blanc)* · Cigales *(DO, rosé, rouge)*

### etranger/etats-unis.yaml (4)

Napa Valley *(AVA, rouge, blanc)* · Sonoma County *(AVA, rouge, blanc)* · Lodi *(AVA, rouge)* · Willamette Valley *(AVA, rouge, blanc)*

### etranger/georgie.yaml (1)

Kakhétie *(AOP, rouge, orange)*

### etranger/grece.yaml (2)

Santorin *(AOP, blanc)* · Naoussa *(AOP, rouge)*

### etranger/hongrie.yaml (1)

Tokaj *(AOP, blanc)*

### etranger/italie.yaml (61)

Barolo *(DOCG, rouge)* · Barbaresco *(DOCG, rouge)* · Barbera d'Asti *(DOCG, rouge)* · Moscato d'Asti *(DOCG, pétillant)* · Chianti *(DOCG, rouge)* · Chianti Classico *(DOCG, rouge)* · Brunello di Montalcino *(DOCG, rouge)* · Vino Nobile di Montepulciano *(DOCG, rouge)* · Bolgheri *(DOC, rouge)* · Valpolicella *(DOC, rouge)* · Amarone della Valpolicella *(DOCG, rouge)* · Soave *(DOC, blanc)* · Prosecco *(DOC, pétillant)* · Conegliano Valdobbiadene Prosecco Superiore *(DOCG, pétillant)* · Franciacorta *(DOCG, pétillant)* · Pinot Grigio delle Venezie *(DOC, blanc)* · Montepulciano d'Abruzzo *(DOC, rouge)* · Primitivo di Manduria *(DOC, rouge)* · Taurasi *(DOCG, rouge)* · Etna *(DOC, rouge, blanc)* · Sicilia *(DOC, rouge, blanc)* · Lambrusco *(DOC, pétillant)* · Vermentino di Gallura *(DOCG, blanc)* · Langhe *(DOC, rouge, blanc)* · Roero *(DOCG, blanc, rouge)* · Gavi *(DOCG, blanc)* · Dolcetto d'Alba *(DOC, rouge)* · Barbera d'Alba *(DOC, rouge)* · Gattinara *(DOCG, rouge)* · Valtellina Superiore *(DOCG, rouge)* · Lugana *(DOC, blanc)* · Alto Adige *(DOC, blanc, rouge)* · Trento *(DOC, pétillant)* · Collio *(DOC, blanc, orange)* · Valpolicella Ripasso *(DOC, rouge)* · Bardolino *(DOC, rouge, rosé)* · Toscana *(IGT, rouge, blanc)* · Morellino di Scansano *(DOCG, rouge)* · Rosso di Montalcino *(DOC, rouge)* · Vernaccia di San Gimignano *(DOCG, blanc)* · Verdicchio dei Castelli di Jesi *(DOC, blanc)* · Rosso Conero *(DOC, rouge)* · Cerasuolo d'Abruzzo *(DOC, rosé)* · Montefalco Sagrantino *(DOCG, rouge)* · Orvieto *(DOC, blanc)* · Frascati *(DOC, blanc)* · Fiano di Avellino *(DOCG, blanc)* · Greco di Tufo *(DOCG, blanc)* · Falanghina del Sannio *(DOC, blanc)* · Aglianico del Vulture *(DOC, rouge)* · Salice Salentino *(DOC, rouge, rosé)* · Cerasuolo di Vittoria *(DOCG, rouge)* · Marsala *(DOC, blanc)* · Terre Siciliane *(IGT, rouge, blanc)* · Cannonau di Sardegna *(DOC, rouge)* · Friuli Colli Orientali *(DOC, blanc, rouge)* · Maremma Toscana *(DOC, rouge, blanc)* · Veneto *(IGT, rouge, blanc)* · Salento *(IGT, rouge, rosé)* · Puglia *(IGT, rouge)* · Umbria *(IGT, rouge, blanc)*

### etranger/liban.yaml (1)

Bekaa *(GI, rouge)*

### etranger/nouvelle-zelande.yaml (3)

Marlborough *(GI, blanc, rouge)* · Central Otago *(GI, rouge)* · Hawke's Bay *(GI, rouge)*

### etranger/portugal.yaml (6)

Porto *(DOC, rouge)* · Douro *(DOC, rouge)* · Vinho Verde *(DOC, blanc)* · Dão *(DOC, rouge)* · Alentejo *(DOC, rouge)* · Madère *(DOC, blanc)*

### etranger/suisse.yaml (2)

Valais *(AOC, blanc, rouge)* · Lavaux *(AOC, blanc)*

## Régions et pays décrits

Alsace *(blanc, rouge, pétillant)* · Beaujolais *(rouge, blanc, rosé)* · Bordeaux *(rouge, rosé, blanc, pétillant)* · Bourgogne *(rouge, blanc, rosé, pétillant)* · Champagne *(pétillant, blanc, rouge, rosé)* · Corse *(rosé, rouge, blanc)* · Jura *(blanc, rouge, pétillant)* · Languedoc *(rouge, blanc, rosé, pétillant)* · Loire *(blanc, rouge, rosé, pétillant)* · Provence *(rosé, rouge, blanc)* · Rhône *(rouge, blanc, rosé, pétillant)* · Roussillon *(rouge, blanc, rosé)* · Savoie *(blanc, rouge, pétillant)* · Sud-Ouest *(rouge, blanc, rosé)*

Italie *(rouge, blanc, pétillant, rosé)* · Espagne *(rouge, blanc, pétillant, rosé)* · Portugal *(rouge, blanc, rosé)* · Allemagne *(blanc, rouge)* · Autriche *(blanc, rouge)* · Suisse *(blanc, rouge)* · Grèce *(blanc, rouge)* · Hongrie *(blanc, rouge)* · Géorgie *(rouge, orange, blanc)* · États-Unis *(rouge, blanc, rosé)* · Argentine *(rouge, blanc)* · Chili *(rouge, blanc)* · Afrique du Sud *(rouge, blanc)* · Australie *(rouge, blanc)* · Nouvelle-Zélande *(blanc, rouge)* · Maroc *(rouge, rosé)* · Liban *(rouge)* · Uruguay *(rouge)*

## Cépages

**Rouges** : Aglianico, Barbera, Blaufränkisch, Bobal, Cabernet Franc, Cabernet Sauvignon, Carcaghjolu Neru, Carignan, Carménère, César, Cinsault, Corvina, Dolcetto, Fer Servadou, Gamay, Graciano, Grenache, Grolleau, Lagrein, Lambrusco, Malbec, Mencía, Merlot, Mondeuse, Montepulciano, Mourvèdre, Nebbiolo, Négrette, Negroamaro, Nerello Mascalese, Nero d'Avola, Niellucciu, Petit Verdot, Pinot Meunier, Pinot Noir, Pinotage, Poulsard, Sagrantino, Sangiovese, Saperavi, Sciaccarellu, Syrah, Tannat, Tempranillo, Touriga Nacional, Trousseau, Xinomavro, Zinfandel

**Blancs** : Airén, Albariño, Aligoté, Altesse, Arneis, Assyrtiko, Auxerrois, Biancu Gentile, Bourboulenc, Chardonnay, Chasselas, Chenin Blanc, Clairette, Colombard, Cortese, Falanghina, Fiano, Folle Blanche, Furmint, Garganega, Gewurztraminer, Glera, Godello, Greco, Grenache Blanc, Gros Manseng, Grüner Veltliner, Hondarrabi Zuri, Jacquère, Macabeo, Marsanne, Mauzac, Melon de Bourgogne, Muscadelle, Muscat, Palomino, Pedro Ximénez, Petit Manseng, Picpoul, Pinot Blanc, Pinot Gris, Riesling, Rkatsiteli, Romorantin, Roussanne, Sauvignon Blanc, Savagnin, Sémillon, Sylvaner, Torrontés, Tressallier, Ugni Blanc, Verdejo, Verdicchio, Vermentino, Viognier

## Cas de test, par section

Bordeaux (lot de référence) (12) · Loire (21) · Beaujolais, Champagne, Alsace (9) · Rhône (15) · Languedoc, Roussillon, Provence (12) · Sud-Ouest, Jura, Savoie, Corse (13) · Bourgogne (13) · Pays étrangers (16) · Italie et Espagne (37) · Corse (16) · Sucre, chaleur, bulles (11) · Couleurs ajoutées d'après l'INAO (2026-12-05) (2)

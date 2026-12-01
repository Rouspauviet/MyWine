// Base de connaissances — ce qu'implique une appellation : ses couleurs et ses cépages typiques.
// Chantier 2 du moteur de connaissances (décision 2026-12-01) : taper ou scanner « Saint-Émilion »
// suffit à remplir la région, le pays, la couleur et les cépages, sans clé d'API.
//
// Clé = identifiant de appellationsFR.json sans son préfixe (« fr-aoc- »).
// r = rouge · b = blanc · p = rosé · m = pétillant (effervescent) — la PREMIÈRE couleur écrite est
// la plus fréquente ; c'est elle qu'on propose quand le type n'est pas encore choisi.
// Les cépages sont du plus courant au moins courant (le premier est souvent le dominant).
// doux : l'appellation est surtout connue pour ses vins doux ou liquoreux.
// Ce sont des tendances (règle 12) : un domaine peut faire autrement, ce n'est jamais une faute.
// Les IGP ne sont pas décrites : leur région sert de repère (voir regionGrapes.js).
// « Malbec » est aussi appelé Côt (Loire, Cahors) ; « Vermentino » est le Rolle de Provence.

const CS = 'Cabernet Sauvignon'
const CF = 'Cabernet Franc'
const BDX_R = `Merlot, ${CS}, ${CF}`
const MEDOC_R = `${CS}, Merlot, ${CF}, Petit Verdot`
const RIVE_DROITE = `Merlot, ${CF}, ${CS}`
const BDX_B = 'Sauvignon Blanc, Sémillon, Muscadelle'
const LIQUOREUX = 'Sémillon, Sauvignon Blanc, Muscadelle'
const PN = 'Pinot Noir'
const CH = 'Chardonnay'
const GSM = 'Grenache, Syrah, Mourvèdre'
const RHONE_B = 'Grenache Blanc, Clairette, Roussanne, Marsanne, Bourboulenc, Viognier'
const NORD_B = 'Marsanne, Roussanne'
const LANGUEDOC_R = 'Syrah, Grenache, Mourvèdre, Carignan, Cinsault'
const LANGUEDOC_B = 'Grenache Blanc, Roussanne, Marsanne, Vermentino, Bourboulenc'
const SUD_P = 'Grenache, Cinsault, Syrah'
const CHENIN = 'Chenin Blanc'
const MELON = 'Melon de Bourgogne'
const SB = 'Sauvignon Blanc'
const CORSE_R = 'Niellucciu, Sciaccarellu, Grenache'

const RAW = {
  // ── Bordeaux ──
  'bordeaux': { r: BDX_R, b: BDX_B, p: `Merlot, ${CF}, ${CS}` },
  'bordeaux-superieur': { r: BDX_R, b: LIQUOREUX },
  'medoc': { r: MEDOC_R },
  'haut-medoc': { r: MEDOC_R },
  'pauillac': { r: MEDOC_R },
  'saint-estephe': { r: MEDOC_R },
  'saint-julien': { r: MEDOC_R },
  'margaux': { r: MEDOC_R },
  'moulis-en-medoc': { r: `Merlot, ${CS}, ${CF}, Petit Verdot` },
  'listrac-medoc': { r: `Merlot, ${CS}, ${CF}, Petit Verdot` },
  'saint-emilion': { r: RIVE_DROITE },
  'saint-emilion-grand-cru': { r: RIVE_DROITE },
  'pomerol': { r: RIVE_DROITE },
  'lalande-de-pomerol': { r: RIVE_DROITE },
  'fronsac': { r: RIVE_DROITE },
  'canon-fronsac': { r: RIVE_DROITE },
  'graves': { r: `${CS}, Merlot, ${CF}`, b: 'Sémillon, Sauvignon Blanc, Muscadelle' },
  'pessac-leognan': { r: `${CS}, Merlot, ${CF}`, b: 'Sauvignon Blanc, Sémillon' },
  'sauternes': { b: LIQUOREUX, doux: 1 },
  'barsac': { b: LIQUOREUX, doux: 1 },
  'loupiac': { b: LIQUOREUX, doux: 1 },
  'sainte-croix-du-mont': { b: LIQUOREUX, doux: 1 },
  'cadillac': { b: LIQUOREUX, doux: 1 },
  'cerons': { b: LIQUOREUX, doux: 1 },
  'entre-deux-mers': { b: BDX_B },
  'blaye-cotes-de-bordeaux': { r: `Merlot, ${CS}, ${CF}, Malbec`, b: BDX_B },
  'cotes-de-bourg': { r: `Merlot, ${CS}, ${CF}, Malbec`, b: BDX_B },
  'castillon-cotes-de-bordeaux': { r: RIVE_DROITE },
  'francs-cotes-de-bordeaux': { r: RIVE_DROITE, b: BDX_B },
  'cotes-de-bordeaux': { r: RIVE_DROITE, b: BDX_B },
  'graves-de-vayres': { r: BDX_R, b: BDX_B },
  'sainte-foy-bordeaux': { r: BDX_R, b: LIQUOREUX },
  'cremant-de-bordeaux': { m: `Sémillon, Sauvignon Blanc, ${CF}, Merlot` },

  // ── Bourgogne ──
  'bourgogne': { r: PN, b: CH, p: PN },
  'bourgogne-aligote': { b: 'Aligoté' },
  'bourgogne-passe-tout-grains': { r: `Gamay, ${PN}`, p: `Gamay, ${PN}` },
  'cremant-de-bourgogne': { m: `${CH}, ${PN}, Aligoté, Gamay` },
  'petit-chablis': { b: CH },
  'chablis': { b: CH },
  'chablis-premier-cru': { b: CH },
  'chablis-grand-cru': { b: CH },
  'irancy': { r: `${PN}, César` },
  'saint-bris': { b: SB },
  'marsannay': { r: PN, p: PN, b: CH },
  'fixin': { r: PN, b: CH },
  'gevrey-chambertin': { r: PN },
  'morey-saint-denis': { r: PN, b: CH },
  'chambolle-musigny': { r: PN },
  'vougeot': { r: PN, b: CH },
  'vosne-romanee': { r: PN },
  'nuits-saint-georges': { r: PN, b: CH },
  'cote-de-nuits-villages': { r: PN, b: CH },
  'ladoix': { r: PN, b: CH },
  'pernand-vergelesses': { r: PN, b: CH },
  'aloxe-corton': { r: PN, b: CH },
  'savigny-les-beaune': { r: PN, b: CH },
  'chorey-les-beaune': { r: PN, b: CH },
  'beaune': { r: PN, b: CH },
  'pommard': { r: PN },
  'volnay': { r: PN },
  'monthelie': { r: PN, b: CH },
  'saint-aubin': { b: CH, r: PN },
  'auxey-duresses': { r: PN, b: CH },
  'meursault': { b: CH, r: PN },
  'puligny-montrachet': { b: CH, r: PN },
  'chassagne-montrachet': { b: CH, r: PN },
  'santenay': { r: PN, b: CH },
  'maranges': { r: PN, b: CH },
  'cote-de-beaune-villages': { r: PN },
  'corton': { r: PN, b: CH },
  'corton-charlemagne': { b: CH },
  'montrachet': { b: CH },
  'chambertin': { r: PN },
  'clos-de-vougeot': { r: PN },
  'musigny': { r: PN, b: CH },
  'richebourg': { r: PN },
  'romanee-conti': { r: PN },
  'bouzeron': { b: 'Aligoté' },
  'rully': { b: CH, r: PN },
  'mercurey': { r: PN, b: CH },
  'givry': { r: PN, b: CH },
  'montagny': { b: CH },
  'macon': { b: CH, r: `Gamay, ${PN}`, p: `Gamay, ${PN}` },
  'macon-villages': { b: CH },
  'pouilly-fuisse': { b: CH },
  'pouilly-loche': { b: CH },
  'pouilly-vinzelles': { b: CH },
  'saint-veran': { b: CH },
  'vire-clesse': { b: CH },

  // ── Beaujolais ──
  'beaujolais': { r: 'Gamay', b: CH, p: 'Gamay' },
  'beaujolais-villages': { r: 'Gamay', b: CH, p: 'Gamay' },
  'brouilly': { r: 'Gamay' },
  'cote-de-brouilly': { r: 'Gamay' },
  'chenas': { r: 'Gamay' },
  'chiroubles': { r: 'Gamay' },
  'fleurie': { r: 'Gamay' },
  'julienas': { r: 'Gamay' },
  'morgon': { r: 'Gamay' },
  'moulin-a-vent': { r: 'Gamay' },
  'regnie': { r: 'Gamay' },
  'saint-amour': { r: 'Gamay' },
  'coteaux-du-lyonnais': { r: 'Gamay', b: `${CH}, Aligoté`, p: 'Gamay' },

  // ── Champagne ──
  'champagne': { m: `${CH}, ${PN}, Pinot Meunier` },
  'coteaux-champenois': { b: CH, r: `${PN}, Pinot Meunier` },
  'rose-des-riceys': { p: PN },

  // ── Alsace ──
  'alsace': { b: 'Riesling, Gewurztraminer, Pinot Gris, Pinot Blanc, Muscat, Sylvaner', r: PN },
  'alsace-grand-cru': { b: 'Riesling, Gewurztraminer, Pinot Gris, Muscat' },
  'cremant-d-alsace': { m: `Pinot Blanc, Auxerrois, Riesling, Pinot Gris, ${CH}, ${PN}` },

  // ── Rhône ──
  'cote-rotie': { r: 'Syrah, Viognier' },
  'condrieu': { b: 'Viognier' },
  'chateau-grillet': { b: 'Viognier' },
  'saint-joseph': { r: 'Syrah', b: NORD_B },
  'crozes-hermitage': { r: 'Syrah', b: NORD_B },
  'hermitage': { r: 'Syrah', b: NORD_B },
  'cornas': { r: 'Syrah' },
  'saint-peray': { b: NORD_B, m: NORD_B },
  'chateauneuf-du-pape': { r: `${GSM}, Cinsault`, b: 'Grenache Blanc, Clairette, Roussanne, Bourboulenc' },
  'gigondas': { r: GSM, p: SUD_P },
  'vacqueyras': { r: GSM, b: RHONE_B, p: SUD_P },
  'beaumes-de-venise': { r: GSM },
  'muscat-de-beaumes-de-venise': { b: 'Muscat', doux: 1 },
  'rasteau': { r: GSM },
  'lirac': { r: `${GSM}, Cinsault`, b: RHONE_B, p: SUD_P },
  'tavel': { p: 'Grenache, Cinsault, Syrah, Mourvèdre' },
  'cairanne': { r: GSM, b: RHONE_B },
  'vinsobres': { r: 'Grenache, Syrah, Mourvèdre' },
  'cotes-du-rhone': { r: `${GSM}, Carignan, Cinsault`, b: RHONE_B, p: SUD_P },
  'cotes-du-rhone-villages': { r: GSM, b: RHONE_B, p: SUD_P },
  'ventoux': { r: 'Grenache, Syrah, Carignan, Cinsault', p: SUD_P, b: 'Clairette, Bourboulenc, Grenache Blanc' },
  'luberon': { r: 'Grenache, Syrah', p: SUD_P, b: 'Vermentino, Grenache Blanc, Clairette' },
  'grignan-les-adhemar': { r: 'Grenache, Syrah', b: 'Viognier, Grenache Blanc, Marsanne', p: SUD_P },
  'costieres-de-nimes': { r: 'Syrah, Grenache, Mourvèdre', p: SUD_P, b: 'Grenache Blanc, Roussanne' },
  'clairette-de-die': { m: 'Muscat, Clairette' },

  // ── Loire ──
  'muscadet': { b: MELON },
  'muscadet-sevre-et-maine': { b: MELON },
  'muscadet-cotes-de-grandlieu': { b: MELON },
  'muscadet-coteaux-de-la-loire': { b: MELON },
  'gros-plant-du-pays-nantais': { b: 'Folle Blanche' },
  'fiefs-vendeens': { r: `${PN}, ${CF}, Gamay`, p: `${PN}, Gamay`, b: `${CHENIN}, ${CH}` },
  'coteaux-d-ancenis': { r: 'Gamay', p: 'Gamay', b: 'Pinot Gris' },
  'anjou': { r: `${CF}, ${CS}`, b: CHENIN },
  'anjou-gamay': { r: 'Gamay' },
  'anjou-villages': { r: `${CF}, ${CS}` },
  'anjou-villages-brissac': { r: `${CF}, ${CS}` },
  'savennieres': { b: CHENIN },
  'coteaux-du-layon': { b: CHENIN, doux: 1 },
  'coteaux-de-l-aubance': { b: CHENIN, doux: 1 },
  'bonnezeaux': { b: CHENIN, doux: 1 },
  'quarts-de-chaume': { b: CHENIN, doux: 1 },
  'saumur': { r: CF, b: CHENIN, m: `${CHENIN}, ${CH}, ${CF}` },
  'saumur-champigny': { r: CF },
  'cremant-de-loire': { m: `${CHENIN}, ${CH}, ${CF}` },
  'touraine': { b: SB, r: `Gamay, ${CF}, Malbec`, p: `Gamay, ${CF}` },
  'touraine-amboise': { r: `Malbec, ${CF}, Gamay`, b: CHENIN },
  'touraine-azay-le-rideau': { b: CHENIN, p: 'Grolleau' },
  'touraine-mesland': { r: `Gamay, ${CF}, Malbec`, b: CHENIN },
  'vouvray': { b: CHENIN, m: CHENIN },
  'montlouis-sur-loire': { b: CHENIN, m: CHENIN },
  'chinon': { r: CF, p: CF, b: CHENIN },
  'bourgueil': { r: CF },
  'saint-nicolas-de-bourgueil': { r: CF },
  'cheverny': { b: `${SB}, ${CH}`, r: `${PN}, Gamay` },
  'cour-cheverny': { b: 'Romorantin' },
  'valencay': { b: SB, r: `Gamay, ${PN}, Malbec` },
  'orleans': { r: `Pinot Meunier, ${PN}`, b: CH },
  'orleans-clery': { r: CF },
  'pouilly-fume': { b: SB },
  'sancerre': { b: SB, r: PN, p: PN },
  'menetou-salon': { b: SB, r: PN },
  'quincy': { b: SB },
  'reuilly': { b: SB, r: PN, p: 'Pinot Gris' },
  'coteaux-du-giennois': { b: SB, r: `${PN}, Gamay` },
  'cote-roannaise': { r: 'Gamay' },
  'saint-pourcain': { r: `Gamay, ${PN}`, b: `${CH}, Tressallier` },

  // ── Languedoc ──
  'languedoc': { r: LANGUEDOC_R, b: LANGUEDOC_B, p: SUD_P },
  'languedoc-la-clape': { r: 'Syrah, Grenache, Mourvèdre, Carignan', b: 'Bourboulenc, Grenache Blanc, Roussanne' },
  'languedoc-pic-saint-loup': { r: 'Syrah, Grenache, Mourvèdre' },
  'languedoc-pezenas': { r: 'Syrah, Grenache, Mourvèdre, Carignan' },
  'languedoc-terrasses-du-larzac': { r: 'Syrah, Grenache, Mourvèdre, Carignan' },
  'faugeres': { r: 'Syrah, Grenache, Mourvèdre, Carignan', b: LANGUEDOC_B, p: SUD_P },
  'saint-chinian': { r: 'Syrah, Grenache, Mourvèdre, Carignan', b: LANGUEDOC_B, p: SUD_P },
  'fitou': { r: 'Carignan, Grenache, Syrah' },
  'minervois': { r: 'Syrah, Grenache, Carignan, Mourvèdre', b: LANGUEDOC_B, p: SUD_P },
  'minervois-la-liviniere': { r: 'Syrah, Grenache, Carignan, Mourvèdre' },
  'corbieres': { r: 'Carignan, Grenache, Syrah, Mourvèdre', b: LANGUEDOC_B, p: SUD_P },
  'corbieres-boutenac': { r: 'Carignan, Grenache, Syrah, Mourvèdre' },
  'malepere': { r: `Merlot, ${CF}, Malbec` },
  'cabardes': { r: `Merlot, ${CS}, Syrah, Grenache` },
  'limoux': { b: `${CH}, ${CHENIN}, Mauzac`, r: 'Merlot' },
  'cremant-de-limoux': { m: `${CH}, ${CHENIN}, Mauzac, ${PN}` },
  'blanquette-de-limoux': { m: 'Mauzac' },
  'clairette-du-languedoc': { b: 'Clairette' },
  'muscat-de-frontignan': { b: 'Muscat', doux: 1 },
  'muscat-de-mireval': { b: 'Muscat', doux: 1 },
  'muscat-de-lunel': { b: 'Muscat', doux: 1 },
  'muscat-de-saint-jean-de-minervois': { b: 'Muscat', doux: 1 },

  // ── Roussillon ──
  'cotes-du-roussillon': { r: 'Grenache, Carignan, Syrah, Mourvèdre', b: 'Grenache Blanc, Macabeo', p: SUD_P },
  'cotes-du-roussillon-villages': { r: 'Grenache, Carignan, Syrah, Mourvèdre' },
  'maury': { r: 'Grenache', doux: 1 },
  'banyuls': { r: 'Grenache', doux: 1 },
  'collioure': { r: 'Grenache, Mourvèdre, Syrah, Carignan', p: SUD_P, b: 'Grenache Blanc' },
  'muscat-de-rivesaltes': { b: 'Muscat', doux: 1 },
  'rivesaltes': { r: 'Grenache', b: 'Grenache Blanc, Macabeo', doux: 1 },

  // ── Provence ──
  'cotes-de-provence': { p: 'Grenache, Cinsault, Syrah, Mourvèdre', r: 'Grenache, Syrah, Mourvèdre, Cinsault', b: 'Vermentino, Ugni Blanc, Clairette, Sémillon' },
  'coteaux-d-aix-en-provence': { p: SUD_P, r: `Grenache, Syrah, ${CS}`, b: 'Vermentino' },
  'palette': { r: 'Mourvèdre, Grenache, Cinsault', b: 'Clairette', p: SUD_P },
  'cassis': { b: 'Marsanne, Clairette, Ugni Blanc', p: SUD_P },
  'bandol': { r: 'Mourvèdre, Grenache, Cinsault', p: 'Mourvèdre, Grenache, Cinsault', b: 'Clairette, Ugni Blanc, Bourboulenc' },
  'les-baux-de-provence': { r: `Grenache, Syrah, ${CS}`, p: SUD_P, b: 'Vermentino, Clairette' },
  'coteaux-varois-en-provence': { p: SUD_P, r: 'Grenache, Syrah, Mourvèdre', b: 'Vermentino' },
  'coteaux-de-pierrevert': { r: 'Grenache, Syrah', p: SUD_P, b: 'Vermentino, Grenache Blanc' },

  // ── Sud-Ouest ──
  'bergerac': { r: `Merlot, ${CF}, ${CS}, Malbec`, b: BDX_B, p: `Merlot, ${CF}` },
  'cotes-de-bergerac': { r: `Merlot, ${CS}, ${CF}`, b: LIQUOREUX },
  'pecharmant': { r: `Merlot, ${CF}, ${CS}, Malbec` },
  'monbazillac': { b: LIQUOREUX, doux: 1 },
  'rosette': { b: LIQUOREUX, doux: 1 },
  'saussignac': { b: LIQUOREUX, doux: 1 },
  'montravel': { b: 'Sauvignon Blanc, Sémillon', r: `Merlot, ${CS}` },
  'cotes-du-marmandais': { r: `Merlot, ${CF}, Abouriou, Syrah` },
  'duras': { r: BDX_R, b: 'Sauvignon Blanc, Sémillon' },
  'buzet': { r: BDX_R },
  'cahors': { r: 'Malbec, Merlot, Tannat' },
  'gaillac': { r: 'Duras, Fer Servadou, Syrah', b: 'Mauzac, Len de l\'El', m: 'Mauzac' },
  'fronton': { r: 'Négrette, Syrah, Cabernet Franc', p: 'Négrette' },
  'marcillac': { r: 'Fer Servadou' },
  'entraygues-le-fel': { r: `Fer Servadou, ${CF}`, b: CHENIN },
  'estaing': { r: 'Fer Servadou, Gamay', b: CHENIN },
  'saint-sardos': { r: 'Syrah, Tannat' },
  'jurancon': { b: 'Petit Manseng, Gros Manseng', doux: 1 },
  'jurancon-sec': { b: 'Gros Manseng, Petit Manseng' },
  'madiran': { r: `Tannat, ${CF}, ${CS}` },
  'pacherenc-du-vic-bilh': { b: 'Petit Manseng, Gros Manseng, Courbu' },
  'irouleguy': { r: `Tannat, ${CF}`, p: `Tannat, ${CF}`, b: 'Gros Manseng, Petit Manseng' },
  'tursan': { r: `Tannat, ${CF}`, b: 'Baroque', p: `Tannat, ${CF}` },
  'bearn': { r: `Tannat, ${CF}`, p: `Tannat, ${CF}` },

  // ── Jura ──
  'arbois': { b: `${CH}, Savagnin`, r: `Poulsard, Trousseau, ${PN}` },
  'chateau-chalon': { b: 'Savagnin' },
  'l-etoile': { b: `${CH}, Savagnin` },
  'cotes-du-jura': { b: `${CH}, Savagnin`, r: `Poulsard, Trousseau, ${PN}` },
  'cremant-du-jura': { m: `${CH}, ${PN}, Poulsard` },
  'macvin-du-jura': { b: `${CH}, Savagnin`, doux: 1 },

  // ── Savoie et Bugey ──
  'vin-de-savoie': { b: `Jacquère, Altesse, Chasselas, ${CH}`, r: `Mondeuse, Gamay, ${PN}` },
  'roussette-de-savoie': { b: 'Altesse' },
  'seyssel': { b: 'Altesse, Molette', m: 'Altesse, Molette' },
  'bugey': { r: `Gamay, ${PN}, Mondeuse`, b: CH, m: `${CH}, Gamay` },
  'roussette-du-bugey': { b: 'Altesse' },
  'crepy': { b: 'Chasselas' },

  // ── Corse ──
  'ajaccio': { r: 'Sciaccarellu, Grenache', p: 'Sciaccarellu, Grenache', b: 'Vermentino' },
  'patrimonio': { r: 'Niellucciu', b: 'Vermentino', p: 'Niellucciu' },
  'muscat-du-cap-corse': { b: 'Muscat', doux: 1 },
  'vin-de-corse': { r: CORSE_R, p: CORSE_R, b: 'Vermentino' },
  'vin-de-corse-calvi': { r: CORSE_R, p: CORSE_R, b: 'Vermentino' },
  'vin-de-corse-figari': { r: 'Sciaccarellu, Niellucciu, Grenache', p: CORSE_R, b: 'Vermentino' },
  'vin-de-corse-porto-vecchio': { r: 'Niellucciu, Sciaccarellu, Grenache', p: CORSE_R, b: 'Vermentino' },
  'vin-de-corse-sartene': { r: 'Sciaccarellu, Grenache', p: CORSE_R, b: 'Vermentino' },
}

const COLOR_KEYS = { r: 'rouge', b: 'blanc', p: 'rose', m: 'petillant' }
const split = (list) => list.split(',').map(s => s.trim()).filter(Boolean)

// { [id]: { types: ['rouge', 'blanc'…], grapes: { rouge: [...], … }, sweet } }
export const APPELLATION_PROFILES = Object.fromEntries(Object.entries(RAW).map(([id, raw]) => {
  const types = Object.keys(raw).filter(k => COLOR_KEYS[k]).map(k => COLOR_KEYS[k])
  const grapes = Object.fromEntries(Object.entries(raw).filter(([k]) => COLOR_KEYS[k]).map(([k, v]) => [COLOR_KEYS[k], split(v)]))
  return [id, { types, grapes, sweet: !!raw.doux }]
}))

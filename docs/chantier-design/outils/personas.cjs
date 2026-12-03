// Deux journaux fictifs de 50 bouteilles (appellations publiques, sans producteur)
// [type, appellation, région, pays, cépages, note, coup de cœur, mode]
const CS = 'Cabernet Sauvignon', M = 'Merlot', CF = 'Cabernet Franc', G = 'Grenache', SY = 'Syrah', MV = 'Mourvèdre'
const camille = [
  // rouges légers et vifs, aimés
  ['rouge', 'Volnay', 'Bourgogne', 'France', ['Pinot Noir'], 5], ['rouge', 'Gevrey-Chambertin', 'Bourgogne', 'France', ['Pinot Noir'], 4],
  ['rouge', 'Bourgogne', 'Bourgogne', 'France', ['Pinot Noir'], 4], ['rouge', 'Sancerre', 'Loire', 'France', ['Pinot Noir'], 4, true],
  ['rouge', 'Alsace', 'Alsace', 'France', ['Pinot Noir'], 3], ['rouge', 'Morgon', 'Beaujolais', 'France', [], 5, false, 'blind'],
  ['rouge', 'Fleurie', 'Beaujolais', 'France', ['Gamay'], 4], ['rouge', 'Brouilly', 'Beaujolais', 'France', ['Gamay'], 4],
  ['rouge', 'Juliénas', 'Beaujolais', 'France', ['Gamay'], 3], ['rouge', 'Chiroubles', 'Beaujolais', 'France', ['Gamay'], 5, true],
  ['rouge', 'Arbois', 'Jura', 'France', ['Trousseau'], 5], ['rouge', 'Arbois', 'Jura', 'France', ['Poulsard'], 4],
  ['rouge', 'Chinon', 'Loire', 'France', [CF], 3, false, 'blind'], ['rouge', 'Bourgueil', 'Loire', 'France', [CF], 3], ['rouge', 'Saumur-Champigny', 'Loire', 'France', [CF], 4],
  // rouges du soleil, ronds et puissants, aimés
  ['rouge', 'Châteauneuf-du-Pape', 'Rhône', 'France', [G, SY, MV], 5], ['rouge', 'Gigondas', 'Rhône', 'France', [G, SY], 4],
  ['rouge', 'Vacqueyras', 'Rhône', 'France', [G, SY], 4, false, 'blind'], ['rouge', 'Priorat', '', 'Espagne', [G, 'Carignan'], 5],
  ['rouge', 'Côtes du Rhône', 'Rhône', 'France', [G], 3], ['rouge', 'Bandol', 'Provence', 'France', [MV], 5, true], ['rouge', 'Bandol', 'Provence', 'France', [MV, G], 4],
  // Bordeaux et grands tanniques, moins aimés
  ['rouge', 'Pauillac', 'Bordeaux', 'France', [CS, M], 2], ['rouge', 'Saint-Émilion Grand Cru', 'Bordeaux', 'France', [M, CF], 3, false, 'blind'],
  ['rouge', 'Margaux', 'Bordeaux', 'France', [CS, M], 3], ['rouge', 'Pomerol', 'Bordeaux', 'France', [M], 2], ['rouge', 'Haut-Médoc', 'Bordeaux', 'France', [CS, M], 2],
  ['rouge', 'Cahors', 'Sud-Ouest', 'France', ['Malbec'], 2], ['rouge', 'Mendoza', '', 'Argentine', ['Malbec'], 2],
  ['rouge', 'Crozes-Hermitage', 'Rhône', 'France', [SY], 3], ['rouge', 'Barolo', '', 'Italie', ['Nebbiolo'], 3], ['rouge', 'Rioja', '', 'Espagne', ['Tempranillo'], null],
  // blancs
  ['blanc', 'Vouvray', 'Loire', 'France', ['Chenin Blanc'], 5], ['blanc', 'Savennières', 'Loire', 'France', ['Chenin Blanc'], 5, true],
  ['blanc', 'Montlouis-sur-Loire', 'Loire', 'France', ['Chenin Blanc'], 4], ['blanc', 'Alsace', 'Alsace', 'France', ['Riesling'], 5],
  ['blanc', 'Mosel', '', 'Allemagne', ['Riesling'], 4], ['blanc', 'Chablis', 'Bourgogne', 'France', [], 4, false, 'blind'],
  ['blanc', 'Meursault', 'Bourgogne', 'France', ['Chardonnay'], 3], ['blanc', 'Mâcon-Villages', 'Bourgogne', 'France', ['Chardonnay'], 3],
  ['blanc', 'Sancerre', 'Loire', 'France', ['Sauvignon Blanc'], 3], ['blanc', 'Touraine', 'Loire', 'France', ['Sauvignon Blanc'], 2],
  ['blanc', 'Marlborough', '', 'Nouvelle-Zélande', ['Sauvignon Blanc'], 2], ['blanc', 'Condrieu', 'Rhône', 'France', ['Viognier'], 3],
  ['blanc', 'Muscadet Sèvre et Maine', 'Loire', 'France', ['Melon de Bourgogne'], 4], ['blanc', 'Alsace', 'Alsace', 'France', ['Pinot Gris'], 2],
  // rosés, bulles
  ['rose', 'Bandol', 'Provence', 'France', [MV, G, 'Cinsault'], 4], ['rose', 'Tavel', 'Rhône', 'France', [G, 'Cinsault'], 3],
  ['petillant', 'Champagne', 'Champagne', 'France', ['Chardonnay'], 5, true], ['petillant', 'Crémant de Loire', 'Loire', 'France', ['Chenin Blanc'], 4],
]
const thomas = [
  ['rouge', 'Pauillac', 'Bordeaux', 'France', [CS, M], 5, true], ['rouge', 'Saint-Julien', 'Bordeaux', 'France', [CS, M], 5],
  ['rouge', 'Margaux', 'Bordeaux', 'France', [CS, M], 4], ['rouge', 'Pessac-Léognan', 'Bordeaux', 'France', [CS, M], 4, false, 'blind'],
  ['rouge', 'Saint-Émilion Grand Cru', 'Bordeaux', 'France', [M, CF], 3], ['rouge', 'Pomerol', 'Bordeaux', 'France', [M], 4],
  ['rouge', 'Haut-Médoc', 'Bordeaux', 'France', [CS, M, 'Petit Verdot'], 3], ['rouge', 'Cahors', 'Sud-Ouest', 'France', ['Malbec'], 4],
  ['rouge', 'Madiran', 'Sud-Ouest', 'France', ['Tannat'], 5, true], ['rouge', 'Barolo', '', 'Italie', ['Nebbiolo'], 5, true],
  ['rouge', 'Barbaresco', '', 'Italie', ['Nebbiolo'], 4], ['rouge', 'Brunello di Montalcino', '', 'Italie', ['Sangiovese'], 4],
  ['rouge', 'Chianti Classico', '', 'Italie', ['Sangiovese'], 3], ['rouge', 'Hermitage', 'Rhône', 'France', [SY], 5],
  ['rouge', 'Côte-Rôtie', 'Rhône', 'France', [SY], 5, false, 'blind'], ['rouge', 'Cornas', 'Rhône', 'France', [SY], 4],
  ['rouge', 'Saint-Joseph', 'Rhône', 'France', [SY], 4], ['rouge', 'Crozes-Hermitage', 'Rhône', 'France', [SY], 3],
  ['rouge', 'Ribera del Duero', '', 'Espagne', ['Tempranillo'], 4], ['rouge', 'Rioja', '', 'Espagne', ['Tempranillo'], 3],
  ['rouge', 'Douro', '', 'Portugal', ['Touriga Nacional'], 4], ['rouge', 'Napa Valley', '', 'États-Unis', [CS], 4],
  ['rouge', 'Mendoza', '', 'Argentine', ['Malbec'], 3], ['rouge', 'Bandol', 'Provence', 'France', [MV], 3],
  ['rouge', 'Châteauneuf-du-Pape', 'Rhône', 'France', [G, SY, MV], 3], ['rouge', 'Gigondas', 'Rhône', 'France', [G, SY], 2],
  ['rouge', 'Beaujolais-Villages', 'Beaujolais', 'France', ['Gamay'], 2], ['rouge', 'Morgon', 'Beaujolais', 'France', ['Gamay'], 3, false, 'blind'],
  ['rouge', 'Bourgogne', 'Bourgogne', 'France', ['Pinot Noir'], 2], ['rouge', 'Chinon', 'Loire', 'France', [CF], 3],
  ['rouge', 'Pic Saint-Loup', 'Languedoc', 'France', [SY, G], 3], ['rouge', 'Faugères', 'Languedoc', 'France', [SY, G, 'Carignan'], 3],
  ['rouge', 'Amarone della Valpolicella', '', 'Italie', ['Corvina'], 3], ['rouge', 'Primitivo di Manduria', '', 'Italie', ['Zinfandel'], 2],
  ['rouge', 'Collioure', 'Roussillon', 'France', [G, SY], null],
  ['blanc', 'Meursault', 'Bourgogne', 'France', ['Chardonnay'], 5, true], ['blanc', 'Puligny-Montrachet', 'Bourgogne', 'France', ['Chardonnay'], 4],
  ['blanc', 'Condrieu', 'Rhône', 'France', ['Viognier'], 5], ['blanc', 'Hermitage', 'Rhône', 'France', ['Marsanne', 'Roussanne'], 4],
  ['blanc', 'Chablis', 'Bourgogne', 'France', ['Chardonnay'], 3], ['blanc', 'Sancerre', 'Loire', 'France', ['Sauvignon Blanc'], 2],
  ['blanc', 'Alsace', 'Alsace', 'France', ['Gewurztraminer'], 3], ['blanc', 'Alsace', 'Alsace', 'France', ['Riesling'], 3],
  ['blanc', 'Pessac-Léognan', 'Bordeaux', 'France', ['Sauvignon Blanc', 'Sémillon'], 4], ['blanc', 'Vouvray', 'Loire', 'France', ['Chenin Blanc'], 3],
  ['rose', 'Côtes de Provence', 'Provence', 'France', [G, 'Cinsault'], 3], ['rose', 'Tavel', 'Rhône', 'France', [G, 'Cinsault'], 4],
  ['petillant', 'Champagne', 'Champagne', 'France', ['Chardonnay'], 4], ['petillant', 'Champagne', 'Champagne', 'France', ['Pinot Noir', 'Pinot Meunier'], 5],
  ['petillant', 'Prosecco', '', 'Italie', ['Glera'], 2],
]
module.exports = { camille, thomas }

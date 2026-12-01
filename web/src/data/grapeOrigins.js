// Base de connaissances — où pousse chaque cépage HORS de France, là où on le rencontre le plus.
// En France, c'est regionGrapes.js qui fait foi (cépages par région et par couleur).
// Sert au niveau Amateur : un cépage choisi d'abord indique où chercher l'origine.
// Ce sont des tendances (règle 12). Les noms de pays sont ceux de wineData.js (COUNTRIES).

export const GRAPE_ABROAD = {
  'Pinot Noir': ['États-Unis', 'Nouvelle-Zélande', 'Allemagne', 'Suisse'],
  'Gamay': ['Suisse'],
  'Cabernet Franc': ['Italie', 'Hongrie'],
  'Merlot': ['Italie', 'Chili', 'États-Unis', 'Suisse'],
  'Cabernet Sauvignon': ['États-Unis', 'Chili', 'Australie', 'Afrique du Sud', 'Argentine'],
  'Syrah': ['Australie', 'Afrique du Sud', 'Chili', 'Argentine'],
  'Grenache': ['Espagne', 'Australie', 'Italie'],
  'Mourvèdre': ['Espagne', 'Australie'],
  'Carignan': ['Espagne', 'Chili', 'Maroc'],
  'Cinsault': ['Afrique du Sud', 'Maroc'],
  'Malbec': ['Argentine', 'Chili'],
  'Tannat': [],
  'Sangiovese': ['Italie'],
  'Nebbiolo': ['Italie'],
  'Tempranillo': ['Espagne', 'Portugal', 'Argentine'],
  'Zinfandel': ['États-Unis', 'Italie'],
  'Chardonnay': ['États-Unis', 'Australie', 'Chili', 'Afrique du Sud', 'Nouvelle-Zélande'],
  'Sauvignon Blanc': ['Nouvelle-Zélande', 'Chili', 'Afrique du Sud', 'Autriche'],
  'Chenin Blanc': ['Afrique du Sud'],
  'Riesling': ['Allemagne', 'Autriche', 'Australie'],
  'Gewurztraminer': ['Allemagne', 'Italie'],
  'Viognier': ['États-Unis', 'Australie'],
  'Pinot Gris': ['Italie', 'Allemagne', 'Nouvelle-Zélande', 'Hongrie'],
  'Sémillon': ['Australie', 'Afrique du Sud'],
  'Vermentino': ['Italie'],
  'Muscat': ['Espagne', 'Italie', 'Grèce', 'Portugal'],
  'Albariño': ['Espagne', 'Portugal'],
}

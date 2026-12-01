// Base de connaissances — les cépages typiques de chaque région française, par couleur.
// Première brique du « moteur de connaissances » de l'app (décision 2026-12-01) : tout ce qui
// aide à deviner doit venir d'ici, sans clé d'API.
// Sert au mini-cours du niveau Débutant : une fois la région choisie, le cépage se cherche
// parmi deux ou trois candidats, avec une phrase pour comprendre pourquoi.
// Ce sont des tendances : un vin peut s'en écarter, ce n'est jamais une faute.
// Les cépages sont du plus courant au moins courant. Les noms reprennent ceux de wineKnowledge.js
// quand le cépage y est décrit (fiche cépage, carte des saveurs).
import { normalize } from '../utils/text'

export const REGION_GRAPES = {
  'Alsace': {
    blanc: { grapes: ['Riesling', 'Gewurztraminer', 'Pinot Gris', 'Muscat'], note: 'Des vins de cépage : son nom est souvent écrit sur l\'étiquette. Riesling sec et tendu, Gewurztraminer très parfumé (litchi, rose), Pinot Gris plus rond.' },
    rouge: { grapes: ['Pinot Noir'], note: 'Un seul cépage rouge : le Pinot Noir, pour des rouges légers et fruités.' },
    petillant: { grapes: ['Pinot Blanc', 'Riesling', 'Chardonnay', 'Pinot Noir'], note: 'Le Crémant d\'Alsace, surtout à base de Pinot Blanc.' },
  },
  'Beaujolais': {
    rouge: { grapes: ['Gamay'], note: 'Presque tout est Gamay : un rouge fruité (fraise, framboise), léger, avec peu de tanins.' },
    blanc: { grapes: ['Chardonnay'], note: 'Le blanc, rare, est du Chardonnay, comme en Bourgogne voisine.' },
  },
  'Bordeaux': {
    rouge: { grapes: ['Merlot', 'Cabernet Sauvignon', 'Cabernet Franc', 'Malbec'], note: 'Toujours des assemblages. Rive droite (Saint-Émilion, Pomerol) : surtout du Merlot, avec du Cabernet Franc. Rive gauche (Médoc, Graves) : surtout du Cabernet Sauvignon. Le Malbec n\'y est qu\'une petite touche.' },
    blanc: { grapes: ['Sauvignon Blanc', 'Sémillon'], note: 'Le Sauvignon apporte la fraîcheur, le Sémillon le gras. Dans les liquoreux comme Sauternes, c\'est surtout du Sémillon.' },
  },
  'Bourgogne': {
    rouge: { grapes: ['Pinot Noir', 'Gamay'], note: 'Le rouge, c\'est presque toujours du Pinot Noir : léger, fruits rouges, peu de tanins.' },
    blanc: { grapes: ['Chardonnay', 'Aligoté'], note: 'Le blanc, c\'est le Chardonnay (Chablis, Meursault, Mâcon…). L\'Aligoté donne des blancs plus vifs et plus simples.' },
    petillant: { grapes: ['Chardonnay', 'Pinot Noir'], note: 'Le Crémant de Bourgogne reprend les deux cépages de la région.' },
  },
  'Champagne': {
    petillant: { grapes: ['Chardonnay', 'Pinot Noir', 'Pinot Meunier'], note: 'Trois cépages, souvent assemblés. « Blanc de blancs » : 100 % Chardonnay. « Blanc de noirs » : Pinot Noir et Meunier.' },
    blanc: { grapes: ['Chardonnay', 'Pinot Noir', 'Pinot Meunier'], note: 'Le vin tranquille y est rare : mêmes cépages que le Champagne.' },
    rouge: { grapes: ['Pinot Noir', 'Pinot Meunier'], note: 'Les rares rouges (Coteaux champenois) sont surtout du Pinot Noir.' },
  },
  'Corse': {
    rouge: { grapes: ['Niellucciu', 'Sciaccarellu', 'Grenache'], note: 'Des cépages qu\'on ne trouve presque qu\'ici : le Niellucciu (cousin du Sangiovese) au nord, le Sciaccarellu, plus léger et poivré, au sud.' },
    blanc: { grapes: ['Vermentino'], note: 'Le blanc corse, c\'est le Vermentinu (Vermentino) : frais, agrumes, une pointe amère.' },
  },
  'Jura': {
    blanc: { grapes: ['Chardonnay', 'Savagnin'], note: 'Le Savagnin donne les vins « jaunes », au goût de noix. Le Chardonnay y est souvent plus vif qu\'en Bourgogne.' },
    rouge: { grapes: ['Poulsard', 'Trousseau', 'Pinot Noir'], note: 'Des rouges très clairs et légers : Poulsard surtout, Trousseau un peu plus coloré.' },
    petillant: { grapes: ['Chardonnay', 'Pinot Noir'], note: 'Le Crémant du Jura, surtout à base de Chardonnay.' },
  },
  'Languedoc': {
    rouge: { grapes: ['Syrah', 'Grenache', 'Carignan', 'Mourvèdre'], note: 'Des assemblages du Sud, au soleil : Syrah et Grenache en tête, Carignan pour le caractère. Arômes de fruits noirs et de garrigue.' },
    blanc: { grapes: ['Grenache Blanc', 'Roussanne', 'Picpoul', 'Vermentino'], note: 'Des blancs du Sud, ronds, sauf le Picpoul de Pinet, vif et salin.' },
  },
  'Loire': {
    blanc: { grapes: ['Sauvignon Blanc', 'Chenin Blanc', 'Melon de Bourgogne'], note: 'Trois blancs selon l\'endroit : le Sauvignon à l\'est (Sancerre, Pouilly-Fumé), le Chenin au centre (Vouvray, Anjou, Savennières), le Melon près de l\'océan (Muscadet).' },
    rouge: { grapes: ['Cabernet Franc', 'Gamay', 'Pinot Noir'], note: 'Le rouge, c\'est surtout le Cabernet Franc (Chinon, Bourgueil, Saumur) : poivron, fruits rouges, fraîcheur. Le Pinot Noir à Sancerre.' },
    petillant: { grapes: ['Chenin Blanc', 'Chardonnay', 'Cabernet Franc'], note: 'Crémant de Loire et Vouvray pétillant : surtout du Chenin.' },
  },
  'Provence': {
    rouge: { grapes: ['Mourvèdre', 'Grenache', 'Syrah', 'Cinsault'], note: 'Le Mourvèdre fait les grands rouges de Bandol, puissants et tanniques. Ailleurs, des assemblages Grenache-Syrah.' },
    blanc: { grapes: ['Vermentino', 'Clairette', 'Ugni Blanc'], note: 'Le Vermentino (appelé Rolle ici) en tête : des blancs frais et parfumés.' },
  },
  'Rhône': {
    rouge: { grapes: ['Syrah', 'Grenache', 'Mourvèdre'], note: 'Au nord (Côte-Rôtie, Hermitage, Crozes-Hermitage) : la Syrah seule, poivrée. Au sud (Châteauneuf-du-Pape, Côtes-du-Rhône) : des assemblages menés par le Grenache, plus chaleureux.' },
    blanc: { grapes: ['Viognier', 'Marsanne', 'Roussanne', 'Grenache Blanc'], note: 'Le Viognier, très parfumé (abricot, fleurs), à Condrieu. Marsanne et Roussanne, plus amples, ailleurs.' },
  },
  'Roussillon': {
    rouge: { grapes: ['Grenache', 'Carignan', 'Syrah', 'Mourvèdre'], note: 'Le Grenache domine, au soleil le plus fort de France : des rouges puissants, et des vins doux comme Banyuls ou Maury.' },
    blanc: { grapes: ['Grenache Blanc', 'Macabeo', 'Muscat'], note: 'Des blancs du Sud, et le Muscat pour les vins doux de Rivesaltes.' },
  },
  'Savoie': {
    blanc: { grapes: ['Jacquère', 'Altesse', 'Chasselas'], note: 'Des blancs de montagne, légers et vifs : la Jacquère surtout.' },
    rouge: { grapes: ['Mondeuse', 'Gamay', 'Pinot Noir'], note: 'La Mondeuse, cépage local poivré, et du Gamay.' },
  },
  'Sud-Ouest': {
    rouge: { grapes: ['Malbec', 'Tannat', 'Cabernet Franc', 'Négrette'], note: 'Un cépage par appellation, souvent : le Malbec à Cahors (sombre, tannique), le Tannat à Madiran (très tannique), la Négrette à Fronton.' },
    blanc: { grapes: ['Petit Manseng', 'Gros Manseng', 'Colombard', 'Sauvignon Blanc'], note: 'Les Manseng à Jurançon, secs ou moelleux ; le Colombard en Gascogne, frais et fruité.' },
  },
}

// Couleur de raisin à chercher selon le type de vin : rosé et clairet viennent de raisins rouges,
// l'orange de raisins blancs. Pour un pétillant, on retombe sur le blanc si la région n'a pas d'entrée.
function colorsFor(wineType) {
  if (wineType === 'rouge' || wineType === 'rose' || wineType === 'clairet') return ['rouge']
  if (wineType === 'petillant') return ['petillant', 'blanc']
  return ['blanc']
}

// { region, grapes, note } pour cette région et ce type de vin, ou null si la base ne sait pas
export function typicalGrapes(region, wineType) {
  const key = Object.keys(REGION_GRAPES).find(r => normalize(r) === normalize(region))
  if (!key) return null
  for (const color of colorsFor(wineType)) {
    const entry = REGION_GRAPES[key][color]
    if (entry) return { region: key, ...entry }
  }
  return null
}

// Régions proposées au Débutant pour ce type de vin : celles où la base connaît des cépages
export function regionsFor(wineType) {
  return Object.keys(REGION_GRAPES).filter(r => typicalGrapes(r, wineType))
}

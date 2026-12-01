// Cépages typiques de chaque région française, par couleur, avec le « petit cours » du Débutant —
// vue de web/knowledge/regions.yaml (champ par_couleur). Ce sont des tendances (règle 12).
import { normalize } from '../utils/text'
import { KB, colorEntry } from './knowledgeBase'

// { [région]: { [couleur]: { grapes, note } } }
export const REGION_GRAPES = Object.fromEntries(KB.regions.filter(r => r.par_couleur).map(r => [
  r.nom,
  // Le petit cours ne propose pas les cépages rares (le Malbec à Bordeaux) : ils restent connus du moteur
  Object.fromEntries(Object.entries(r.par_couleur).map(([color, e]) => {
    const entry = colorEntry(e)
    return [color, { grapes: entry.grapes.filter(g => g.share !== 'rare').map(g => g.name), note: entry.note }]
  })),
]))

// Couleur de raisin à chercher selon le type de vin : rosé et clairet viennent de raisins rouges,
// l'orange de raisins blancs. Pour un pétillant, on retombe sur le blanc si la région n'a pas d'entrée.
function colorsFor(wineType) {
  if (wineType === 'rouge') return ['rouge']
  // rosé et clairet : leur propre petit cours s'il existe, sinon celui des rouges (mêmes raisins)
  if (wineType === 'rose' || wineType === 'clairet') return ['rose', 'rouge']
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

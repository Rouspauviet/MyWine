// Profils fins des cépages — vue de web/knowledge/cepages.yaml (notes de 1 à 5, arômes précis,
// régions françaises, pays) et des arômes précis par famille (web/knowledge/aromes.yaml).
// Ce sont des tendances générales : un vin peut s'en écarter (terroir, millésime, vinification).
import { findGrape } from './wineKnowledge'
import { KB } from './knowledgeBase'

const PROFILES = Object.fromEntries(KB.cepages.map(c => [c.nom, {
  ...(c.tanins != null ? { tannin: c.tanins } : {}),
  body: c.corps,
  acidity: c.acidite,
  notes: c.aromes ?? [],
  regions: c.regions ?? [],
  abroad: c.etranger ?? [],
}]))

// Le profil fin d'un cépage (objet de wineKnowledge ou nom), ou null s'il n'est pas dans la base
export function fineProfile(grape) {
  const entry = typeof grape === 'string' ? findGrape(grape) : grape
  return entry ? (PROFILES[entry.name] ?? null) : null
}

// Arômes précis proposés sous chaque famille de la roue (rouges et blancs)
export const AROMA_DETAILS = Object.fromEntries(KB.aromes.map(a => [a.famille, a.precis]))


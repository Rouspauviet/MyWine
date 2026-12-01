// Base de connaissances vin — vue « cépages, régions, pays » de web/knowledge/*.yaml
// (contenu écrit par des œnologues : voir web/knowledge/README.md ; ne rien écrire en dur ici).
// Sert à la fiche « Pour comprendre », aux leurres plausibles, aux indices de la dégustation
// à plusieurs, au raisonnement guidé. Ce sont des tendances, toujours présentées comme telles.
import { normalize } from '../utils/text'
import { KB, toLevel } from './knowledgeBase'

// Cépages : { name, aliases, color, robe, tannin, body, acidity ('faible'… : tirés des notes de 1 à 5),
//   style, aromas (familles de la roue), confusables, about }
export const GRAPES = KB.cepages.map(c => ({
  name: c.nom,
  ...(c.synonymes?.length ? { aliases: c.synonymes } : {}),
  color: c.couleur,
  ...(c.robe ? { robe: c.robe } : {}),
  ...(c.tanins != null ? { tannin: toLevel.tannin(c.tanins) } : {}),
  body: toLevel.body(c.corps),
  acidity: toLevel.acidity(c.acidite),
  style: c.style,
  aromas: c.familles ?? [],
  confusables: c.confusions ?? [],
  about: c.a_propos ?? '',
}))

// Phrases d'indice selon le style du cépage (dégustation à plusieurs) et libellés courts
export const GRAPE_STYLES = Object.fromEntries(KB.styles.map(s => [s.cle, s.indice]))
export const STYLE_LABELS = Object.fromEntries(KB.styles.map(s => [s.cle, s.nom]))

// climate : 'frais' | 'tempere' | 'chaud' · neighbors : régions qu'on confond volontiers
export const REGIONS = Object.fromEntries(KB.regions.map(r => [r.nom, { climate: r.climat, neighbors: r.voisines ?? [], about: r.a_propos ?? '' }]))
export const COUNTRIES = Object.fromEntries(KB.pays.map(c => [c.nom, { climate: c.climat, neighbors: c.voisins ?? [] }]))
export const CLIMATE_CLUES = Object.fromEntries(KB.climats.map(c => [c.cle, c.indice]))

function findIn(table, name) {
  const key = normalize(name)
  if (!key) return null
  const entry = Object.entries(table).find(([k]) => normalize(k) === key)
  return entry ? { name: entry[0], ...entry[1] } : null
}

// Comparaison de noms de cépage : sans tenir compte des tirets ni des apostrophes ("Cabernet-Sauvignon")
const looseKey = (name) => normalize(name).replace(/[-'’\s]+/g, ' ')

export function findGrape(name) {
  const key = looseKey(name)
  if (!key) return null
  return GRAPES.find(g => [g.name, ...(g.aliases ?? [])].some(n => looseKey(n) === key)) ?? null
}

// Identité d'un cépage, quel que soit le nom sous lequel il est écrit : "Grenache noir" et "Garnacha"
// désignent le même cépage que "Grenache". Sert à ne pas proposer en leurre un cépage de la bouteille.
export function grapeKey(name) {
  return looseKey(findGrape(name)?.name ?? name)
}
export const findRegion = (name) => findIn(REGIONS, name)
export const findCountry = (name) => findIn(COUNTRIES, name)

// Climat d'origine d'une bouteille : la région prime, sinon le pays
export function climateOf(reality) {
  return findRegion(reality.region)?.climate ?? findCountry(reality.country)?.climate ?? null
}

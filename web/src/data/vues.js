// Les vues de la base de connaissances pour les écrans : la même base (knowledgeBase.js), présentée sous les
// formes dont chaque écran a besoin. Aucun contenu vin ici (règle 10) : tout vient de web/knowledge/.
import { nameKey } from '../utils/text'
import { KB, toLevel, grapeNamed, colorEntry } from './knowledgeBase'


// ─── wineKnowledge ──────────────────────────────────────────────
// Base de connaissances vin — vue « cépages, régions, pays » de web/knowledge/*.yaml
// (contenu écrit par des œnologues : voir web/knowledge/README.md ; ne rien écrire en dur ici).
// Sert à la fiche « Pour comprendre », aux leurres plausibles, aux indices de la dégustation
// à plusieurs, au raisonnement guidé. Ce sont des tendances, toujours présentées comme telles.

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

// Noms comparés avec nameKey (sans accents, tirets ni apostrophes : « Cabernet-Sauvignon »), via les index de la base
const keyed = (table) => new Map(Object.keys(table).map(name => [nameKey(name), name]))
const REGION_KEYS = keyed(REGIONS), COUNTRY_KEYS = keyed(COUNTRIES)
function findIn(table, keys, name) {
  const found = keys.get(nameKey(name))
  return found ? { name: found, ...table[found] } : null
}

const GRAPE_VIEWS = new Map(GRAPES.map(g => [g.name, g]))
export function findGrape(name) {
  const entry = grapeNamed(name)
  return entry ? GRAPE_VIEWS.get(entry.nom) ?? null : null
}

// Identité d'un cépage, quel que soit le nom sous lequel il est écrit : "Grenache noir" et "Garnacha"
// désignent le même cépage que "Grenache". Sert à ne pas proposer en leurre un cépage de la bouteille.
export function grapeKey(name) {
  return nameKey(findGrape(name)?.name ?? name)
}
export const findRegion = (name) => findIn(REGIONS, REGION_KEYS, name)
export const findCountry = (name) => findIn(COUNTRIES, COUNTRY_KEYS, name)

// Climat d'origine d'une bouteille : la région prime, sinon le pays
export function climateOf(reality) {
  return findRegion(reality.region)?.climate ?? findCountry(reality.country)?.climate ?? null
}


// ─── grapeProfiles ──────────────────────────────────────────────
// Profils fins des cépages — vue de web/knowledge/cepages.yaml (notes de 1 à 5, arômes précis,
// régions françaises, pays) et des arômes précis par famille (web/knowledge/aromes.yaml).
// Ce sont des tendances générales : un vin peut s'en écarter (terroir, millésime, vinification).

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
// Les arômes précis d'une famille pour une couleur de vin (seulement_rouge / seulement_blanc dans aromes.yaml)
export function aromasOf(family, type) {
  const entry = KB.aromes.find(a => a.famille === family)
  if (!entry) return []
  const other = type === 'blanc' ? entry.seulement_rouge : type === 'rouge' ? entry.seulement_blanc : null
  return (entry.precis ?? []).filter(p => !(other ?? []).includes(p))
}


// ─── appellationList ──────────────────────────────────────────────
// Liste des appellations, sous la forme qu'attendaient les écrans — vue de web/knowledge/appellations/

export const APPELLATION_LIST = KB.appellations.map(a => ({
  id: a.id,
  name: a.nom,
  type: a.type,
  aliases: a.alias ?? [],
  aliasesWeak: a.alias_faibles ?? [],
  region: a.region,
  country: a.pays,
}))


// ─── appellations ──────────────────────────────────────────────
// Autocomplétion des appellations françaises (AOC/AOP/IGP)
// Choisir une appellation permet de déduire région et pays.

const LIST = APPELLATION_LIST.map(a => ({
  name: a.name,
  type: a.type,
  region: a.region,
  country: a.country,
  keys: [a.name, ...(a.aliases ?? [])].map(nameKey),
}))

export function searchAppellations(query, max = 6) {
  const q = nameKey(query)
  if (q.length < 2) return []
  const exact = []
  const starts = []
  const contains = []
  for (const a of LIST) {
    // Saisi tel quel (« Bordeaux ») : proposé en premier, pour confirmer que c'est une appellation à part entière
    if (a.keys.some(k => k === q)) exact.push({ ...a, exact: true })
    else if (a.keys.some(k => k.startsWith(q))) starts.push(a)
    else if (a.keys.some(k => k.includes(q))) contains.push(a)
  }
  return [...exact, ...starts, ...contains].slice(0, max)
}

export const REGION_NAMES = [...new Set(LIST.map(a => a.region).filter(Boolean))]
  .sort((a, b) => a.localeCompare(b, 'fr'))


// ─── appellationProfiles ──────────────────────────────────────────────
// Ce qu'implique une appellation : ses couleurs et ses cépages typiques — vue de
// web/knowledge/appellations/ (champs couleurs et doux). La première couleur écrite est la plus
// fréquente. Ce sont des tendances (règle 9) ; les IGP n'ont en général pas de couleurs décrites.

// { [id sans préfixe]: { types: ['rouge', 'blanc'…], grapes: { rouge: [...], … }, sweet } }
export const APPELLATION_PROFILES = Object.fromEntries(KB.appellations.filter(a => a.couleurs).map(a => [
  a.id.replace(/^[a-z]{2}-[a-z]+-/, ''),
  {
    types: Object.keys(a.couleurs),
    grapes: Object.fromEntries(Object.entries(a.couleurs).map(([color, e]) => [color, colorEntry(e).grapes.map(g => g.name)])),
    sweet: !!a.doux,
  },
]))


// ─── grapeVarieties ──────────────────────────────────────────────
// Noms de cépages proposés à la saisie (autocomplétion) : tous ceux que la base connaît —
// décrits (cepages.yaml, avec synonymes), cités par les régions, appellations et assemblages,
// ou simplement listés (autres-cepages.yaml).

const cited = [
  ...KB.regions.flatMap(r => Object.values(r.par_couleur ?? {}).flatMap(e => colorEntry(e).grapes.map(g => g.name))),
  ...KB.appellations.flatMap(a => Object.values(a.couleurs ?? {}).flatMap(e => colorEntry(e).grapes.map(g => g.name))),
  ...KB.assemblages.flatMap(b => b.cepages ?? []),
]

export const GRAPE_VARIETIES_SORTED = [...new Set([
  ...KB.cepages.flatMap(c => [c.nom, ...(c.synonymes ?? [])]),
  ...cited,
  ...KB.autresCepages,
])].sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' }))


// ─── regionGrapes ──────────────────────────────────────────────
// Cépages typiques de chaque région française, par couleur, avec le « petit cours » du Débutant —
// vue de web/knowledge/regions.yaml (champ par_couleur). Ce sont des tendances (règle 9).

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
  const key = Object.keys(REGION_GRAPES).find(r => nameKey(r) === nameKey(region))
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

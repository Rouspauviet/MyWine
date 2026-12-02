// Raisonnement embarqué — guide le joueur à partir de ce qu'il a lui-même noté.
// On croise ses notes (robe, tanins, corps, acidité, arômes, maturité du fruit) avec la base de cépages
// pour proposer un climat probable et des cépages compatibles, chacun avec ses raisons.
// Rien ici ne lit la vraie bouteille : ce raisonnement ne peut donc rien révéler.
// Ce sont des tendances : on propose des pistes, on ne corrige pas.
import { findGrape } from '../data/wineKnowledge'
import { rankGrapes, evidenceOf } from './engine'
import { perceivedOf, flavorPoint } from './profile'

// ─── Lecture des notes sur des axes communs ──────────────────────────────────

const TANNIN = { t1: 'faible', t2: 'faible', t3: 'moyen', t4: 'fort', t5: 'fort' }
const ACIDITY_RED = { faible: 'faible', moyenne: 'moyenne', fraiche: 'haute', vive: 'haute' }
// Chaleur de l'alcool : l'un des meilleurs indices du climat
const HEAT = { legere: 'faible', equilibree: 'moyen', chaleureuse: 'fort', brulante: 'fort' }
// Un vin doux : le miel et l'or y viennent du raisin (pourriture noble, passerillage), pas de l'âge
const SWEET = ['moelleux', 'liquoreux', 'doux']
const ACIDITY_WHITE = { plate: 'faible', souple: 'faible', fraiche: 'moyenne', vive: 'haute', tranchante: 'haute' }
const BODY_WHITE = { legere: 'leger', souple: 'moyen', onctueuse: 'ample', grasse: 'ample' }

// Robe d'un rouge : son intensité oriente vers des cépages clairs ou profonds ; tuilé ou brun dit l'âge
const ROBE_DEPTH = { 'Rubis clair': 'clair', 'Rubis': 'moyen', 'Grenat': 'moyen', 'Pourpre': 'profond' }
const ROBE_AGE = {
  'Pourpre': 'jeune', 'Rubis clair': 'jeune', 'Tuilé': 'evolue', 'Brun': 'evolue',
  'Jaune pâle': 'jeune', 'Jaune citrin': 'jeune', 'Or': 'evolue', 'Ambré': 'evolue',
}
// Arômes qui viennent avec le temps
const AGED_AROMAS = ['Terreux', 'Animal', 'Oxydatif', 'Miel/Cire']

// Comment on redit au joueur ce qu'il a noté
const NOTE_PHRASES = {
  tannin: { faible: 'des tanins discrets', moyen: 'des tanins présents', fort: 'des tanins marqués' },
  body: { leger: 'un corps léger', moyen: 'un corps moyen', ample: 'un corps ample' },
  acidity: { faible: 'peu d\'acidité', moyenne: 'une acidité moyenne', haute: 'une acidité vive' },
  maturity: { frais: 'un fruit frais', mur: 'un fruit mûr', cuit: 'un fruit cuit ou confit' },
  depth: { clair: 'une robe claire', moyen: 'une robe moyennement soutenue', profond: 'une robe sombre' },
  heat: { faible: 'peu d\'alcool', moyen: 'un alcool équilibré', fort: 'une finale chaleureuse' },
  sweet: { demisec: 'un peu de sucre', moelleux: 'un vin moelleux', liquoreux: 'un vin liquoreux', leger: 'un peu de sucre', doux: 'un vin doux' },
}

// Le raisonnement ne vaut que pour les rouges et les blancs tranquilles : les profils de cépage
// de la base décrivent ces vins-là.
function colorOf(wineType) {
  return wineType === 'rouge' || wineType === 'blanc' ? wineType : null
}

export function readNotes(record) {
  const color = colorOf(record.wineType)
  const data = record.structure?.v === 2 ? (record.structure.data ?? {}) : {}
  const robe = record.perception?.robe?.[0]
  const notes = { color, aromas: record.perception?.aromaFamilies ?? [], robe }
  if (color === 'rouge') {
    notes.depth = ROBE_DEPTH[robe]
    notes.tannin = TANNIN[data.taninIntensity]
    notes.body = data.body
    notes.acidity = ACIDITY_RED[data.acidity]
    notes.maturity = NOTE_PHRASES.maturity[data.fruitMaturity] ? data.fruitMaturity : undefined
    notes.heat = HEAT[data.heat]
    notes.sweet = NOTE_PHRASES.sweet[data.perceivedSweetness] ? data.perceivedSweetness : undefined
  } else if (color === 'blanc') {
    notes.body = BODY_WHITE[data.texture]
    notes.acidity = ACIDITY_WHITE[data.acidity]
    notes.heat = HEAT[data.heat]
    notes.sweet = NOTE_PHRASES.sweet[data.perceivedSweetness] ? data.perceivedSweetness : undefined
  }
  return notes
}

// Ce que le joueur a noté, en mots : ['des tanins discrets', 'un corps léger', 'des arômes de fruits rouges']
function notePhrases(notes) {
  const phrases = ['sweet', 'depth', 'tannin', 'body', 'acidity', 'heat', 'maturity']
    .filter(axis => notes[axis])
    .map(axis => NOTE_PHRASES[axis][notes[axis]])
  if (notes.aromas.length) phrases.push(`des arômes (${notes.aromas.slice(0, 3).join(', ').toLowerCase()})`)
  return phrases
}

// ─── Climat ──────────────────────────────────────────────────────────────────

// Un vin vif et léger évoque un climat frais ; un vin ample, mûr et peu acide, un climat chaud.
function climateLean(notes) {
  const cool = []
  const warm = []
  // la chaleur de l'alcool d'abord : c'est l'indice le plus direct
  if (notes.heat === 'fort') warm.push(NOTE_PHRASES.heat.fort)
  if (notes.heat === 'faible') cool.push(NOTE_PHRASES.heat.faible)
  if (notes.acidity === 'haute') cool.push(NOTE_PHRASES.acidity.haute)
  if (notes.acidity === 'faible') warm.push(NOTE_PHRASES.acidity.faible)
  if (notes.body === 'leger') cool.push(NOTE_PHRASES.body.leger)
  if (notes.body === 'ample') warm.push(NOTE_PHRASES.body.ample)
  if (notes.maturity === 'frais') cool.push(NOTE_PHRASES.maturity.frais)
  if (notes.maturity === 'cuit') warm.push(NOTE_PHRASES.maturity.cuit)
  if (!cool.length && !warm.length) return null
  if (cool.length > warm.length) return { value: 'frais', label: 'plutôt frais', reasons: cool }
  if (warm.length > cool.length) return { value: 'chaud', label: 'plutôt chaud', reasons: warm }
  return { value: 'tempere', label: 'tempéré', reasons: [...cool, ...warm] }
}

// ─── Cépages ─────────────────────────────────────────────────────────────────

// Résultat du raisonnement pour une dégustation en cours.
//   available : le raisonnement s'applique à ce type de vin
//   enough    : le joueur a noté assez de choses pour en tirer quelque chose
//   noted     : ses notes redites en mots · climate : { value, label, reasons } ou null
//   candidates: cépages, du plus au moins probable (moteur de pistes, utils/engine.js) : ses notes, la
//               fréquence du cépage et, si le joueur a déjà choisi une région, la part du cépage dans
//               cette région · styles : styles des meilleurs
export function reason(record) {
  const notes = readNotes(record)
  if (!notes.color) return { available: false, enough: false, noted: [], climate: null, candidates: [], styles: [], fitOf: () => null, age: ageLean(record) }
  const noted = notePhrases(notes)
  const enough = evidenceOf(record) >= 2
  // Région française choisie, sinon pays étranger choisi (les pays décrits orientent aussi les cépages)
  const h = record.hypotheses ?? {}
  const region = h.region || (h.country && h.country !== 'France' ? h.country : '')
  const ranked = enough ? rankGrapes(record, { region, max: 40 }) : []
  const best = ranked[0]?.share || 1
  // score relatif au meilleur (1 = la piste la plus probable), pour comparer et ordonner
  const toCandidate = (r) => ({ grape: findGrape(r.name), fits: r.fits.map(f => f.text), gaps: r.gaps.map(g => g.text), score: r.share / best })
  const candidates = ranked.filter(r => findGrape(r.name)).map(toCandidate)
  const byName = new Map(ranked.map(r => [r.name.toLowerCase(), r]))
  const fitOf = (name) => {
    if (!enough) return null
    const r = byName.get(findGrape(name)?.name.toLowerCase() ?? name.toLowerCase())
    return r ? toCandidate(r) : null
  }
  const styles = [...new Set(candidates.slice(0, 3).map(c => c.grape.style))].slice(0, 2)
  // point : où ses notes le placent sur la carte des saveurs (null s'il manque la matière ou l'acidité)
  const point = flavorPoint(perceivedOf(record), notes.color)
  return { available: true, enough, color: notes.color, noted, climate: climateLean(notes), candidates, styles, fitOf, point, age: ageLean(record) }
}

// Ce que la robe et les arômes disent de l'âge du vin (tous types) : { value: 'jeune' | 'evolue', reasons } ou null
export function ageLean(record) {
  const robe = record.perception?.robe?.[0]
  const sweet = SWEET.includes(record.structure?.data?.perceivedSweetness)
  const aged = (record.perception?.aromaFamilies ?? []).filter(a => AGED_AROMAS.includes(a) && !(sweet && a === 'Miel/Cire'))
  const young = []
  const old = []
  if (ROBE_AGE[robe] === 'jeune') young.push(`une robe ${robe.toLowerCase()}`)
  if (ROBE_AGE[robe] === 'evolue' && !(sweet && robe === 'Or')) old.push(`une robe ${robe.toLowerCase()}`)
  if (aged.length) old.push(`des arômes ${aged.join(', ').toLowerCase()}`)
  if (old.length > young.length) return { value: 'evolue', reasons: old }
  if (young.length > old.length) return { value: 'jeune', reasons: young }
  return null
}

// "A, B et C"
export function listInWords(items) {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`
}

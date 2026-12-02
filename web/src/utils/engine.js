// Moteur de pistes — raisonne comme un enquêteur (décision 2026-12-02-modele-de-connaissances-probabiliste).
// Pour chaque piste possible (cépage, région, appellation), il part de sa fréquence (une piste courante
// est plus probable qu'une rareté), puis la fait monter ou baisser selon chaque note du dégustateur,
// comparée à la signature de la piste dans la base (« tanins soyeux : souvent »). Il garde les
// meilleures, avec leurs raisons. Les choix du dégustateur (une région, un cépage) servent aussi
// d'indices : on enchaîne cépage ↔ région ↔ appellation.
// Anti-révélation : il ne lit que les notes et les choix du joueur, jamais la vraie bouteille.
// Tout ce qu'il dit est une tendance (règle 9).
import { KB, colorEntry, sharesOf, appellationNamed, grapeNamed, placeNamed } from '../data/knowledgeBase'
import { OBSERVABLES, FREQUENCIES, SHARES, COMMONNESS, optionOf, observableOf } from '../data/vocabulary'
import { nameKey } from './text'
import { grapeDistribution, density, POSITIONS } from './distribution'

// Réglages du moteur. Les valeurs par défaut sont celles de l'app ; l'outil de mesure (scripts/mesure-moteur.mjs)
// les fait varier, puis appelle resetEngine(). Ne pas les modifier ailleurs.
export const PARAMS = {
  base: 0.3,        // probabilité « neutre » d'une observation : au-dessus elle renforce, en dessous elle affaiblit
  clip: 0.01,       // plus petite probabilité retenue pour une observation (un écart n'élimine jamais une piste)
  temperature: 1,   // > 1 : pistes moins tranchées ; < 1 : plus tranchées (ne change pas l'ordre)
  wholeList: false, // true : les parts (« piste la plus probable ») se calculent sur toutes les pistes, pas seulement les premières
  // Comment la fiche d'un cépage (tanins, corps, acidité de 1 à 5) devient des probabilités par réponse :
  //   'crans'  : la réponse la plus proche « souvent », ses voisines « parfois » (comportement de l'app)
  //   'cloche' : une gaussienne centrée sur la fiche, d'écart-type `spread`
  //   'vagues' : la vague du cépage tirée de ses appellations (utils/distribution.js)
  kernel: 'crans',
  spread: 0.7,
  peak: 0.75,       // probabilité au sommet de la cloche ou de la vague
  decay: 0.45,      // une réponse voisine de celles qu'écrit une signature : × decay par cran d'écart
  decayPlace: 0.45, // le même, pour juger une région ou un pays (un mélange de nombreuses appellations)
  // Cépages et sucre : 'non' (le cépage ne dit rien du sucre) · 'gradue' (selon la part de vins doux parmi ses
  // appellations) · 'sucre' (tout ou rien : un cépage sans appellation de vins doux
  // l'est rarement) · 'complet' (en plus, un vin noté moelleux, liquoreux ou doux est comparé aux appellations
  // douces du cépage — Chenin du Layon, Sémillon de Sauternes — plutôt qu'à sa fiche, qui décrit le vin sec)
  sweetPlace: 'binaire', // le même pour une région ou un pays : 'binaire' (fait-elle des vins doux ?) ou 'gradue'
  sweet: 'gradue',   // mesuré : gain établi sur les vins doux et sur l'ensemble (décision 2026-12-04-cepages-doux)
}
const ABSENT_SHARE = 0.04        // cépage absent de la liste d'une région : pas impossible, mais peu probable
const KEYS = new Map()  // les mêmes noms reviennent sans cesse : on ne les normalise qu'une fois
const key = (s) => { const raw = s ?? ''; let k = KEYS.get(raw); if (k === undefined) { k = nameKey(raw); KEYS.set(raw, k) } return k }

// La base ne change pas pendant que l'app tourne : ce qui se calcule à partir d'elle (signatures
// compilées, sources d'avis…) est gardé la première fois, pour que les pistes suivent la frappe.
function memo(cache, object, sub, compute) {
  if (!object || typeof object !== 'object') return compute()
  let byObject = cache.get(object)
  if (!byObject) { byObject = new Map(); cache.set(object, byObject) }
  if (!byObject.has(sub)) byObject.set(sub, compute())
  return byObject.get(sub)
}
let COMPILED = new WeakMap(), ENTRIES = new WeakMap(), SOURCES = new WeakMap()
const APP_SOURCES = new Map()
// Oublie ce qui a été calculé (après un changement de PARAMS ou de la base, pour l'outil de mesure)
export function resetEngine() {
  COMPILED = new WeakMap(); ENTRIES = new WeakMap(); SOURCES = new WeakMap(); APP_SOURCES.clear(); grapeCache.clear(); SWEET_SOURCES.clear(); GRADED.clear()
}

// ─── Observations ──────────────────────────────────────────────────────────────

// Ce que le dégustateur a noté, dans le vocabulaire commun : [{ field, values: [valeur interne] }]
export function observe(record) {
  const color = record?.wineType
  const fields = OBSERVABLES[color]
  if (!fields) return { color: null, obs: [] }
  const structure = record.structure?.v === 2 ? (record.structure.data ?? {}) : {}
  const obs = []
  for (const field of fields) {
    const [where, k] = field.where
    const raw = where === 'perception' ? record.perception?.[k] : structure[k]
    const values = (Array.isArray(raw) ? raw : raw ? [raw] : [])
      .map(v => optionOf(field, v)?.value)
      .filter(Boolean)
    if (values.length) obs.push({ field, values })
  }
  return { color, obs }
}

// ─── Signatures ────────────────────────────────────────────────────────────────

// Signature écrite (YAML) → { [cle]: Map(valeur interne → probabilité) } pour une couleur donnée.
// « boise: souvent » sans valeur précise = toutes les valeurs sauf la première (« absent »).
export function compileSignature(color, written) {
  return memo(COMPILED, written, color, () => compileSignatureNow(color, written))
}
function compileSignatureNow(color, written) {
  const compiled = {}
  for (const [cle, spec] of Object.entries(written ?? {})) {
    const field = observableOf(color, cle)
    if (!field) continue
    const map = new Map()
    if (typeof spec === 'string') {
      const p = FREQUENCIES[spec]
      if (p == null) continue
      field.options.forEach((o, i) => map.set(o.value, field.ordered && i === 0 ? Math.max(0.03, 1 - p) * 0.5 : p))
    } else if (spec && typeof spec === 'object') {
      for (const [written, word] of Object.entries(spec)) {
        const option = optionOf(field, written)
        const p = typeof word === 'number' ? word : FREQUENCIES[word]   // un nombre : probabilité continue (noyaux 'cloche', 'vagues')
        if (option && p != null) map.set(option.value, p)
      }
    }
    if (map.size) compiled[cle] = map
  }
  return compiled
}

// Signature d'un cépage dans sa couleur : déduite de son profil (notes de 1 à 5, robe, arômes),
// puis complétée ou corrigée par ce que les œnologues ont écrit dans `signature`.
const levelOf = (n, size) => Math.max(0, Math.min(size - 1, Math.round(((n - 1) / 4) * (size - 1))))
function around(field, index) {
  const spec = {}
  field.options.forEach((o, i) => { if (i === index) spec[o.value] = 'souvent'; else if (Math.abs(i - index) === 1) spec[o.value] = 'parfois' })
  return spec
}
const ROBE_BY_DEPTH = {
  clair: { 'Rubis clair': 'souvent', 'Rubis': 'parfois' },
  moyen: { 'Rubis': 'souvent', 'Grenat': 'souvent' },
  profond: { 'Pourpre': 'souvent', 'Grenat': 'parfois' },
}
const grapeCache = new Map()
const HEAT_BY_BODY = {
  1: { Légère: 'souvent', Équilibrée: 'parfois' }, 2: { Légère: 'souvent', Équilibrée: 'souvent' },
  3: { Équilibrée: 'souvent', Légère: 'parfois', Chaleureuse: 'parfois' }, 4: { Équilibrée: 'souvent', Chaleureuse: 'souvent' },
  5: { Chaleureuse: 'souvent', Brûlante: 'parfois', Équilibrée: 'parfois' },
}
export function grapeSignature(grape, color) {
  const cacheKey = `${grape.nom}|${color}`
  if (grapeCache.has(cacheKey)) return grapeCache.get(cacheKey)
  let written = {}
  if (grape.couleur === color) {
    const derived = {}
    const fieldOf = (cle) => observableOf(color, cle)
    if (color === 'rouge') {
      if (grape.tanins) derived.tanins = around(fieldOf('tanins'), levelOf(grape.tanins, 5))
      if (grape.corps) derived.corps = around(fieldOf('corps'), levelOf(grape.corps, 3))
      // acidité d'un rouge (1 à 5) → Faible · Moyenne · Fraîche · Vive : « Vive » seulement pour les plus acides (Nebbiolo, Sangiovese)
      if (grape.acidite) derived.acidite = around(fieldOf('acidite'), [0, 0, 1, 1, 2, 3][grape.acidite] ?? 1)
      if (grape.robe) derived.robe = ROBE_BY_DEPTH[grape.robe]
    } else if (color === 'blanc') {
      if (grape.acidite) derived.acidite = around(fieldOf('acidite'), levelOf(grape.acidite, 5))
      if (grape.corps) derived.texture = around(fieldOf('texture'), levelOf(grape.corps, 4))
    }
    // un raisin qui donne du corps donne souvent de l'alcool (Grenache, Viognier) ; un raisin léger, peu (Pinot, Riesling)
    if ((color === 'rouge' || color === 'blanc') && grape.corps) derived.alcool = HEAT_BY_BODY[grape.corps]
    if (grape.familles?.length) derived.aromes = Object.fromEntries(grape.familles.map(f => [f, 'souvent']))
    if (grape.aromes?.length) derived.aromes_precis = Object.fromEntries(grape.aromes.map(a => [a, 'souvent']))
    if (PARAMS.kernel !== 'crans') Object.assign(derived, smoothProfile(grape, color))
    written = { ...derived, ...(grape.signature ?? {}) }
  } else {
    written = grape.signatures?.[color] ?? null
  }
  const compiled = written ? compileSignature(color, written) : null
  grapeCache.set(cacheKey, compiled)
  return compiled
}

// Les champs ordonnés du profil d'un cépage en probabilités continues ('cloche' ou 'vagues') :
// { cle: { libellé de réponse: probabilité } }
const AXIS_OF = { tanins: 'tannin', corps: 'body', texture: 'body', acidite: 'acidity' }
function smoothProfile(grape, color) {
  const positions = POSITIONS[color]
  if (!positions) return {}
  const fiche = { tannin: grape.tanins, body: grape.corps, acidity: grape.acidite }
  const wave = PARAMS.kernel === 'vagues' ? grapeDistribution(grape.nom) : null
  const out = {}
  for (const [axis, { cle, values }] of Object.entries(positions)) {
    if (fiche[axis] == null) continue
    const xs = Object.entries(values)
    const at = wave ? (x) => density(wave, axis, x) : (x) => Math.exp(-((x - fiche[axis]) ** 2) / (2 * PARAMS.spread ** 2))
    const top = Math.max(...Array.from({ length: 41 }, (_, i) => at(1 + i / 10))) || 1
    out[cle] = Object.fromEntries(xs.map(([label, x]) => [label, PARAMS.peak * at(x) / top]))
  }
  return out
}

// Probabilité d'une valeur observée selon une signature ; null = la signature ne dit rien de ce champ
function probability(field, map, value, decay = PARAMS.decay) {
  if (!map) return null
  if (map.has(value)) return map.get(value)
  if (field.ordered) {
    const index = field.options.findIndex(o => o.value === value)
    let best = 0
    for (const [v, p] of map) {
      const d = Math.abs(field.options.findIndex(o => o.value === v) - index)
      best = Math.max(best, p * Math.pow(decay, d))
    }
    return Math.max(field.unlisted * 0.6, best)
  }
  return field.unlisted
}

// Un « avis » sur une observation : la moyenne pondérée de plusieurs signatures (mélange de cépages)
function mixedProbability(field, sources, value, decay) {
  let total = 0
  let weight = 0
  for (const { signature, weight: w } of sources) {
    const p = probability(field, signature?.[field.cle], value, decay)
    if (p == null) continue
    total += w * p
    weight += w
  }
  return weight ? total / weight : null
}

// Phrase courte d'une observation : « tanins soyeux », « robe pourpre », « fruits noirs »
const FIELD_WORDS = {
  robe: 'robe', tanins: 'tanins', tanins_texture: 'tanins', maturite: '', corps: 'corps', acidite: 'acidité',
  longueur: 'longueur', texture: 'texture', mineralite: 'minéralité', mineralite_type: 'minéralité',
  boise: 'boisé', vivacite: 'vivacité', sucrosite: '', structure: 'structure', bulles: 'bulles',
  dosage: '', registre: '', texture_phenolique: 'texture', type_phenolique: '', amers: 'amers',
  type_amers: 'amers', oxydatif: 'oxydatif', acidite_residuelle: 'acidité', aromes: '', aromes_precis: '',
  effervescence: '', perlant: '',
}
// La chaleur se dit mieux en toutes lettres que « chaleur chaleureuse »
const HEAT_PHRASES = { legere: 'peu d\'alcool', equilibree: 'alcool équilibré', chaleureuse: 'finale chaleureuse', brulante: 'alcool brûlant' }
const phraseOf = (field, value) => {
  if (field.cle === 'alcool' && HEAT_PHRASES[value]) return HEAT_PHRASES[value]
  const label = field.options.find(o => o.value === value)?.label ?? value
  return `${FIELD_WORDS[field.cle] ?? ''} ${label.toLowerCase()}`.trim()
}
const WORD_OF = (p) => (p >= 0.85 ? 'toujours' : p >= 0.55 ? 'souvent' : p >= 0.3 ? 'parfois' : p >= 0.08 ? 'rarement' : 'jamais')

// Score des observations selon des sources (signatures pondérées) : { log, fits, gaps, evidence }
function judge(obs, sources, decay = PARAMS.decay) {
  let log = 0
  let evidence = 0
  const fits = []
  const gaps = []
  for (const { field, values } of obs) {
    for (const value of values) {
      const p = mixedProbability(field, sources, value, decay)
      if (p == null) continue
      evidence++
      log += Math.log(Math.max(p, PARAMS.clip) / PARAMS.base)
      if (p >= 0.5) fits.push({ text: phraseOf(field, value), word: WORD_OF(p), p })
      else if (p <= 0.15 && field.unlisted < 0.3) gaps.push({ text: phraseOf(field, value), word: WORD_OF(p), p })
    }
  }
  fits.sort((a, b) => b.p - a.p)
  gaps.sort((a, b) => a.p - b.p)
  return { log, fits, gaps, evidence }
}

// ─── Index de la base ──────────────────────────────────────────────────────────

const commonness = (word, fallback = 'courante') => COMMONNESS[word] ?? COMMONNESS[fallback]
// Une région française, ou un pays décrit dans pays.yaml (par_couleur) : le moteur les traite de la même façon
const regionNamed = placeNamed
const inPlace = (a, name) => key(a.region) === key(name) || (key(a.pays) === key(name) && key(name) !== key('France'))

// Les cépages d'une région ou d'une appellation pour une couleur : [{ name, share }]
// Rosé et clairet se font avec des raisins rouges ; si la couleur n'est pas décrite, on prend le rouge.
function colorEntryOf(holder, color, field) {
  return memo(ENTRIES, holder, field + '|' + color, () => colorEntryNow(holder, color, field))
}
function colorEntryNow(holder, color, field) {
  const byColor = holder?.[field]
  if (!byColor) return null
  const entry = colorEntry(byColor[color]) ?? ((color === 'rose' || color === 'clairet') ? colorEntry(byColor.rouge) : null)
  if (entry) entry.implied = impliedFor(holder, color, field)
  return entry
}

// ─── Ce que la base dit sans l'écrire (décision 2026-12-03-formulaire-sucre-chaleur-aromes) ───
// Le sucre d'une appellation se déduit de son drapeau « doux », la chaleur de l'alcool du climat de sa
// région ou de son pays. Une signature écrite par un œnologue l'emporte toujours sur ces déductions.
const SUGAR = {
  // doux : une appellation de vins doux · sec : une appellation de vins secs · mixte : une région qui fait les deux
  blanc: { doux: { Moelleux: 'souvent', Liquoreux: 'souvent', 'Demi-sec': 'parfois', Sec: 'rarement' }, sec: { Sec: 'souvent', 'Demi-sec': 'parfois', Moelleux: 'rarement', Liquoreux: 'rarement' },
    mixte: { Sec: 'souvent', 'Demi-sec': 'parfois', Moelleux: 'souvent', Liquoreux: 'souvent' } },
  rouge: { doux: { Doux: 'souvent', 'Légèrement sucré': 'parfois', Sec: 'rarement' }, sec: { Sec: 'toujours', 'Légèrement sucré': 'rarement', Doux: 'jamais' },
    mixte: { Sec: 'souvent', 'Légèrement sucré': 'parfois', Doux: 'souvent' } },
  rose: { doux: { 'Demi-sec': 'souvent', 'Légèrement sucré': 'souvent', Sec: 'rarement' }, sec: { Sec: 'souvent', 'Légèrement sucré': 'parfois' },
    mixte: { Sec: 'souvent', 'Légèrement sucré': 'parfois', 'Demi-sec': 'parfois' } },
}
const HEAT_BY_CLIMATE = {
  chaud: { Chaleureuse: 'souvent', Brûlante: 'parfois', Équilibrée: 'parfois', Légère: 'rarement' },
  tempere: { Équilibrée: 'souvent', Chaleureuse: 'parfois', Légère: 'parfois' },
  frais: { Légère: 'souvent', Équilibrée: 'souvent', Chaleureuse: 'rarement', Brûlante: 'rarement' },
}
const climateOfPlace = (holder, field) => {
  if (field === 'par_couleur') return holder.climat
  if (key(holder.pays) !== key('France')) return KB.pays.find(p => key(p.nom) === key(holder.pays))?.climat
  return KB.regions.find(r => key(r.nom) === key(holder.region))?.climat
}
function impliedFor(holder, color, field) {
  if (!['rouge', 'blanc', 'rose'].includes(color)) return null
  const implied = {}
  const heat = HEAT_BY_CLIMATE[climateOfPlace(holder, field)]
  if (heat) implied.alcool = heat
  if (field === 'couleurs') implied.sucrosite = SUGAR[color][holder.doux ? 'doux' : 'sec']
  // une région ou un pays : fait-il aussi des vins doux de cette couleur (Sauternes à Bordeaux, Banyuls en Roussillon) ?
  else if (PARAMS.sweetPlace === 'gradue' && (color === 'blanc' || color === 'rouge')) implied.sucrosite = placeSugar(holder.nom, color)
  else implied.sucrosite = SUGAR[color][KB.appellations.some(a => a.doux && a.couleurs?.[color] && inPlace(a, holder.nom)) ? 'mixte' : 'sec']
  return Object.keys(implied).length ? implied : null
}
// Sucre d'une région ou d'un pays, gradué par la part de vins doux parmi ses appellations de cette couleur
// (Sauternes et Monbazillac pèsent à Bordeaux et dans le Sud-Ouest ; le seul Macvin, peu dans le Jura)
function placeSugar(name, color) {
  let all = 0, sweet = 0
  for (const a of KB.appellations) {
    if (!a.couleurs?.[color] || !inPlace(a, name)) continue
    const w = commonness(colorEntry(a.couleurs[color])?.frequence ?? a.frequence, 'peu courante')
    all += w
    if (a.doux) sweet += w
  }
  const s = Math.min(1, 2 * (all ? sweet / all : 0))
  return color === 'blanc'
    ? { Sec: 0.7, 'Demi-sec': 0.4, Moelleux: 0.12 + 0.6 * s, Liquoreux: 0.12 + 0.6 * s }
    : { Sec: 0.9, 'Légèrement sucré': 0.12, Doux: 0.02 + 0.68 * s }
}
const IMPLIED_WEIGHT = 1.5      // autant qu'un cépage majoritaire et demi : la déduction compte, sans écraser les cépages
const shareWeight = (share) => SHARES[share] ?? SHARES['minoritaire']

// Sources d'avis pour une région ou une appellation : sa signature propre (si écrite) passe en premier ;
// pour les champs qu'elle ne décrit pas, le mélange de ses cépages, pondéré par leur part.
function sourcesFor(entry, color) {
  if (!entry) return []
  return memo(SOURCES, entry, color, () => sourcesNow(entry, color))
}
function sourcesNow(entry, color) {
  const own = entry.signature ? compileSignature(color, entry.signature) : null
  const fromGrapes = entry.grapes
    .map(g => ({ grape: grapeNamed(g.name), w: shareWeight(g.share) }))
    .filter(x => x.grape)
    .map(x => ({ signature: grapeSignature(x.grape, color), weight: x.w }))
    .filter(x => x.signature)
  // les déductions (sucre, chaleur) pour les champs que la signature propre ne décrit pas
  const implied = entry.implied ? compileSignature(color, entry.implied) : null
  const deduced = implied ? [{ signature: own ? Object.fromEntries(Object.entries(implied).filter(([cle]) => !own[cle])) : implied, weight: IMPLIED_WEIGHT }] : []
  if (!own) return [...fromGrapes, ...deduced]
  // la signature propre l'emporte sur les champs qu'elle décrit
  return [{ signature: own, weight: 100 }, ...fromGrapes.map(x => ({ weight: x.weight, signature: Object.fromEntries(Object.entries(x.signature).filter(([cle]) => !own[cle])) })), ...deduced]
}

// Part d'un cépage dans une entrée (null si l'entrée ne cite pas ce cépage)
function shareIn(entry, grapeName) {
  const g = entry?.grapes.find(x => key(x.name) === key(grapeName) || key(grapeNamed(x.name)?.nom ?? '') === key(grapeName))
  return g ? shareWeight(g.share) : null
}

// Probabilités relatives (pour dire « piste la plus probable » / « possible ») à partir des scores
function finish(items, max) {
  const sorted = items.sort((a, b) => b.score - a.score)
  const top = PARAMS.wholeList ? sorted : sorted.slice(0, Math.max(max, 1) * 3)
  const best = top[0]?.score ?? 0
  const T = PARAMS.temperature
  const sum = top.reduce((s, it) => s + Math.exp((it.score - best) / T), 0) || 1
  return top.slice(0, max).map(it => ({ ...it, share: Math.exp((it.score - best) / T) / sum }))
}

// ─── Pistes ────────────────────────────────────────────────────────────────────
// Chaque fonction renvoie [{ name, score, share (0..1, relatif aux autres pistes), fits, gaps, evidence }]
// fits / gaps : [{ text: « tanins soyeux », word: « souvent » }]

// ─── Cépages en vins doux ───────────────────────────────────────────────────────
const SWEET_VALUES = { blanc: ['moelleux', 'liquoreux'], rouge: ['doux'], rose: [] }
const isSweet = (obs, color) => obs.some(o => o.field.cle === 'sucrosite' && o.values.some(v => (SWEET_VALUES[color] ?? []).includes(v)))
// Les appellations de vins doux où ce cépage compte (majoritaire ou fréquent) : [{ signature, weight }]
const SWEET_SOURCES = new Map()
function sweetSources(grape, color) {
  const k = grape.nom + '|' + color
  if (!SWEET_SOURCES.has(k)) {
    SWEET_SOURCES.set(k, KB.appellations.filter(a => a.doux).flatMap(a => {
      const entry = colorEntryOf(a, color, 'couleurs')
      const share = entry?.grapes.find(g => key(grapeNamed(g.name)?.nom ?? g.name) === key(grape.nom))?.share
      if (!entry?.signature || !['majoritaire', 'fréquent'].includes(share)) return []
      return [{ signature: compileSignature(color, entry.signature), weight: shareWeight(share) * commonness(entry.frequence ?? a.frequence, 'peu courante') }]
    }))
  }
  return SWEET_SOURCES.get(k)
}
// La part de vins doux parmi les appellations où le cépage compte (pondérées) → un avis gradué sur le sucre :
// le Sémillon (Sauternes, Barsac, Loupiac…) est souvent doux, le Chardonnay (le seul Macvin) rarement
const GRADED = new Map()
function gradedSugar(g, color) {
  const k = g.nom + '|' + color
  if (!GRADED.has(k)) {
    let all = 0, sweet = 0
    for (const a of KB.appellations) {
      const entry = colorEntryOf(a, color, 'couleurs')
      const share = entry?.grapes.find(x => key(grapeNamed(x.name)?.nom ?? x.name) === key(g.nom))?.share
      if (!['majoritaire', 'fréquent'].includes(share)) continue
      const w = shareWeight(share) * commonness(entry.frequence ?? a.frequence, 'peu courante')
      all += w
      if (a.doux) sweet += w
    }
    const f = all ? sweet / all : 0
    const s = Math.min(1, 2 * f)
    GRADED.set(k, compileSignature(color, { sucrosite: color === 'blanc'
      ? { Sec: 0.7, 'Demi-sec': 0.4, Moelleux: 0.12 + 0.6 * s, Liquoreux: 0.12 + 0.6 * s }
      : { Sec: 0.9, 'Légèrement sucré': 0.12, Doux: 0.02 + 0.68 * s } }))
  }
  return GRADED.get(k)
}

// Les sources d'avis d'un cépage pour ces notes : sa signature, plus ce que la base sait de lui en vin doux
function grapeSources(g, color, obs) {
  const signature = grapeSignature(g, color)
  if (!signature || PARAMS.sweet === 'non' || !['blanc', 'rouge'].includes(color) || g.couleur !== color) return signature ? [{ signature, weight: 1 }] : []
  const sweet = sweetSources(g, color)
  const sugar = PARAMS.sweet === 'gradue' ? gradedSugar(g, color) : compileSignature(color, { sucrosite: SUGAR[color][sweet.length ? 'mixte' : 'sec'] })
  if (PARAMS.sweet === 'complet' && sweet.length && isSweet(obs, color)) {
    // les appellations douces décrivent les champs qu'elles écrivent ; la fiche, le reste
    const described = new Set(sweet.flatMap(x => Object.keys(x.signature)))
    const rest = Object.fromEntries(Object.entries(signature).filter(([cle]) => !described.has(cle)))
    return [...sweet, { signature: { ...rest, sucrosite: undefined }, weight: 1 }, { signature: sugar, weight: 1 }]
  }
  return [{ signature: { ...sugar, ...signature }, weight: 1 }]   // un sucre écrit dans la fiche l'emporte
}

// Cépages, d'après les notes ; `region` / `appellation` choisies resserrent sur leurs cépages.
export function rankGrapes(record, { region = '', appellation = '', max = 5, among = null } = {}) {
  const { color, obs } = observe(record)
  if (!color) return []
  const regionEntry = colorEntryOf(regionNamed(region), color, 'par_couleur')
  const appEntry = colorEntryOf(appellationNamed(appellation), color, 'couleurs')
  const context = appEntry ?? regionEntry
  const pool = among
    ? among.map(n => grapeNamed(n) ?? { nom: n })
    : KB.cepages.filter(g => g.couleur === color || g.signatures?.[color] || (context && shareIn(context, g.nom) != null))
  const items = pool.map(g => {
    const sources = g.couleur ? grapeSources(g, color, obs) : []
    const verdict = sources.length ? judge(obs, sources) : { log: 0, fits: [], gaps: [], evidence: 0 }
    const share = context ? (shareIn(context, g.nom) ?? ABSENT_SHARE) : 1
    return { name: g.nom, score: Math.log(commonness(g.frequence)) + Math.log(share) + verdict.log, ...verdict, inContext: context ? shareIn(context, g.nom) != null : null }
  })
  return finish(items, max)
}

// Ce que les appellations d'une région disent de cette couleur : leurs signatures, pondérées par leur
// fréquence. La connaissance écrite au niveau des appellations profite ainsi à toute la région.
function appellationSources(regionName, color) {
  const k = key(regionName) + '|' + color
  if (!APP_SOURCES.has(k)) APP_SOURCES.set(k, appellationSourcesNow(regionName, color))
  return APP_SOURCES.get(k)
}
function appellationSourcesNow(regionName, color) {
  return KB.appellations
    .filter(a => inPlace(a, regionName))
    .map(a => ({ a, entry: colorEntryOf(a, color, 'couleurs') }))
    // une appellation parle par sa signature ; une appellation de vins doux, aussi par son sucre
    .filter(x => x.entry?.signature || (x.a.doux && x.entry?.implied?.sucrosite))
    .map(x => ({ signature: compileSignature(color, { sucrosite: x.entry.implied?.sucrosite, ...(x.entry.signature ?? {}) }), weight: 2 * commonness(x.entry.frequence ?? x.a.frequence, 'peu courante') }))
}

// Régions françaises, d'après les notes ; un cépage choisi favorise les régions où il compte.
export function rankRegions(record, { grape = '', max = 3, among = null } = {}) {
  const { color, obs } = observe(record)
  if (!color) return []
  const pool = among ? among.map(regionNamed).filter(Boolean) : KB.regions
  const items = pool.map(r => {
    const entry = colorEntryOf(r, color, 'par_couleur')
    // Signature propre de la région d'abord ; sinon ce que disent ses appellations, puis ses cépages
    const sources = entry?.signature ? sourcesFor(entry, color) : [...appellationSources(r.nom, color), ...sourcesFor(entry, color)]
    const verdict = judge(obs, sources, PARAMS.decayPlace)
    const grapeShare = grape ? (shareIn(entry, grape) ?? ABSENT_SHARE) : 1
    const colorKnown = entry ? 1 : 0.15
    return { name: r.nom, score: Math.log(commonness(entry?.frequence ?? r.frequence)) + Math.log(grapeShare) + Math.log(colorKnown) + verdict.log, ...verdict }
  })
  return finish(items, max)
}

// Pays décrits (hors France), d'après les notes ; un cépage choisi favorise les pays où il compte.
export function rankCountries(record, { grape = '', max = 3, among = null } = {}) {
  return rankRegions(record, { grape, max, among: among ?? KB.pays.filter(p => p.par_couleur).map(p => p.nom) })
}

// Appellations, d'après les notes ; une région et un cépage choisis resserrent les pistes.
export function rankAppellations(record, { region = '', grape = '', max = 3 } = {}) {
  const { color, obs } = observe(record)
  if (!color) return []
  const regionData = regionNamed(region)
  const pool = KB.appellations.filter(a => (!region || inPlace(a, region)) && colorEntryOf(a, color, 'couleurs'))
  const items = pool.map(a => {
    const entry = colorEntryOf(a, color, 'couleurs')
    let sources = sourcesFor(entry, color)
    if (!sources.length) sources = sourcesFor(colorEntryOf(regionData, color, 'par_couleur'), color)
    const verdict = judge(obs, sources)
    const grapeShare = grape ? (shareIn(entry, grape) ?? ABSENT_SHARE) : 1
    const fallback = a.type === 'IGP' ? 'peu courante' : 'courante'
    return { name: a.nom, score: Math.log(commonness(entry.frequence ?? a.frequence, fallback)) + Math.log(grapeShare) + verdict.log, ...verdict }
  })
  return finish(items, max)
}

// Assemblages qui contiennent ce cépage, pour cette couleur : [{ nom, others, a_propos }]
export function blendsWith(grapeName, color) {
  return KB.assemblages
    .filter(b => (!color || b.couleur === color || ((color === 'rose' || color === 'clairet') && b.couleur === 'rouge')) && b.cepages.some(c => key(c) === key(grapeName)))
    .map(b => ({ nom: b.nom, others: b.cepages.filter(c => key(c) !== key(grapeName)), a_propos: b.a_propos ?? '' }))
}

// Combien de notes le moteur peut exploiter (pour ne rien proposer sur une fiche presque vide)
export function evidenceOf(record) {
  return observe(record).obs.reduce((n, o) => n + o.values.length, 0)
}

// Sols, millésimes et fiches d'appellation, pour « Pour comprendre » et la comparaison du sol
export const soilNamed = (cle) => KB.sols.find(s => s.cle === cle) ?? null
export const appellationInfo = (name) => appellationNamed(name)
export const vintageInfo = (region, year) => KB.millesimes.find(m => key(m.region) === key(region) && String(m.annee) === String(year)) ?? null
export { sharesOf }

// "Mon palais" — portrait calculé à l'affichage à partir du journal : rien n'est stocké.
// Ni score ni classement : on décrit ce que la personne boit, aime et reconnaît.
import { WINE_TYPES } from '../data/wineData'
import { findGrape, grapeKey } from '../data/vues'
import { MAP_REGIONS } from '../data/franceMap'
import { normalize } from './text'
import { buildProfile, PROFILE_AXES, FLAVOR_AXES } from './profile'
import { grapesOf, grapeSplat } from './distribution'
import { grapeNamed } from '../data/knowledgeBase'
import { grapeOfAppellation } from './pedagogy'
import { FEEL_OPTIONS } from '../data/wineData'

const TOP = 5                 // longueur des classements
const MIN_RATED = 2           // notes nécessaires pour parler d'un cépage ou d'une région "bien notés"
const MIN_LEANING = 3         // dégustations nécessaires pour parler d'un penchant
const LEANING_THRESHOLD = 0.5 // écart moyen (−1 moins que la plupart · 0 au cœur · 1 plus) à partir duquel on le signale

// Champs suivis à l'aveugle, dans l'ordre d'affichage
export const BLIND_FIELDS = [
  { key: 'type', label: 'Type' },
  { key: 'country', label: 'Pays' },
  { key: 'region', label: 'Région' },
  { key: 'grapes', label: 'Cépage' },
  { key: 'vintage', label: 'Millésime' },
]

const LEANING_WORDS = {
  tannin: ['les tanins plus discrets', 'les tanins plus marqués'],
  body: ['le corps plus léger', 'le corps plus ample'],
  acidity: ['l\'acidité plus faible', 'l\'acidité plus vive'],
}

// Compte des occurrences, en gardant le premier nom rencontré pour l'affichage
function tally() {
  const map = new Map()
  return {
    add(key, name, rating) {
      if (!key) return
      const entry = map.get(key) ?? { name, value: 0, ratings: [] }
      entry.value++
      if (rating) entry.ratings.push(rating)
      map.set(key, entry)
    },
    top: () => [...map.values()].sort((a, b) => b.value - a.value),
    // Les mieux notés, parmi ceux qui ont assez de notes
    liked: () => [...map.values()]
      .filter(e => e.ratings.length >= MIN_RATED)
      .map(e => ({ name: e.name, value: e.ratings.reduce((s, r) => s + r, 0) / e.ratings.length, count: e.ratings.length }))
      .sort((a, b) => b.value - a.value || b.count - a.count),
  }
}

const canonicalRegion = (name) => MAP_REGIONS.find(r => normalize(r.name) === normalize(name ?? ''))?.name ?? null

export function buildPalate(records) {
  const done = records.filter(r => r.status === 'done')
  const grapes = tally()
  const regions = tally()
  const countries = tally()
  const typeCounts = {}
  const blind = Object.fromEntries(BLIND_FIELDS.map(f => [f.key, { exact: 0, close: 0, miss: 0 }]))
  const gaps = Object.fromEntries(PROFILE_AXES.map(a => [a.key, []]))
  let blindCount = 0
  let favorites = 0

  for (const record of done) {
    const reality = record.reality ?? {}
    const rating = record.style?.rating ?? null
    if (record.style?.favorite) favorites++
    if (reality.type) typeCounts[reality.type] = (typeCounts[reality.type] ?? 0) + 1
    for (const name of reality.grapes ?? []) grapes.add(grapeKey(name), findGrape(name)?.name ?? name, rating)
    const region = canonicalRegion(reality.region)
    if (region) regions.add(region, region, rating)
    else if (reality.country && normalize(reality.country) !== 'france') countries.add(normalize(reality.country), reality.country, rating)

    if (record.mode !== 'blind') continue
    const matches = record.comparison?.matches ?? {}
    if (Object.keys(matches).length) blindCount++
    for (const field of BLIND_FIELDS) if (matches[field.key]) blind[field.key][matches[field.key]]++
    const profile = buildProfile(record)
    for (const axis of profile?.axes ?? []) if (axis.you !== null) gaps[axis.key].push(axis.gap)
  }

  const leanings = PROFILE_AXES
    .map(axis => {
      const values = gaps[axis.key]
      const mean = values.length ? values.reduce((s, v) => s + v, 0) / values.length : 0
      if (values.length < MIN_LEANING || Math.abs(mean) < LEANING_THRESHOLD) return null
      return { key: axis.key, count: values.length, text: LEANING_WORDS[axis.key][mean > 0 ? 1 : 0] }
    })
    .filter(Boolean)

  return {
    total: done.length,
    tastes: tastesOf(done),
    favorites,
    types: WINE_TYPES.map(t => ({ key: t.value, label: t.label, value: typeCounts[t.value] ?? 0, tone: t.value })),
    grapes: grapes.top().slice(0, TOP),
    regionCounts: Object.fromEntries(regions.top().map(r => [r.name, r.value])),
    countries: countries.top(),
    likedRegions: regions.liked().slice(0, 3),
    blindCount,
    blind: BLIND_FIELDS.map(f => ({ ...f, ...blind[f.key], total: blind[f.key].exact + blind[f.key].close + blind[f.key].miss })).filter(f => f.total > 0),
    leanings,
    profiled: Math.max(...PROFILE_AXES.map(a => gaps[a.key].length)),
  }
}

// ─── Ce que tu aimes (décision 2026-12-06-mon-palais-ce-que-tu-aimes) ──────────────────────────────────────────
// Chaque vin est placé là où son cépage se trouve sur la carte des saveurs de son type (pas là où le dégustateur l'a
// perçu) : la même bouteille est au même endroit en Aveugle et en Mémoire. Un vin aimé : 4 ou 5 étoiles, ou coup de cœur.
const MIN_LIKED = 3
const FLOOR = 0.45            // étendue minimale de la tache, comme celle d'un cépage
const LEAN = 0.3              // écart au centre de la carte à partir duquel on nomme un penchant
const TRY_RADIUS = 1.2        // « à essayer » : un cépage au cœur de la tache (en étendues)
const EDGE = [0.15, 1.1]      // « à essayer » au bord du brouillard : ni sur une bouteille bue, ni trop loin (unités de la carte)
const TASTE_TYPES = [
  { type: 'rouge', noun: 'rouges', fem: false },
  { type: 'blanc', noun: 'blancs', fem: false },
  { type: 'rose', noun: 'rosés', fem: false },
  { type: 'petillant', noun: 'bulles', fem: true },
]
const FEMININE = { léger: 'légère', vif: 'vive', vineux: 'vineuse', rond: 'ronde', plat: 'plate', puissant: 'puissante' }
const agree = (word, fem) => {
  const w = word.toLowerCase()
  const g = fem ? (FEMININE[w] ?? w) : w
  return g.endsWith('x') ? g : g + 's'
}
const average = (values) => values.reduce((s, v) => s + v, 0) / values.length
const spread = (values, m) => Math.max(Math.sqrt(average(values.map(v => (v - m) ** 2))), FLOOR)

// Le cépage qui place une bouteille sur la carte de son type, ou null
function placeOf(reality, onMap) {
  const named = (reality.grapes ?? []).map(n => grapeNamed(n)?.nom).find(n => n && onMap.has(n))
  if (named) return named
  const deduced = grapeNamed(grapeOfAppellation(reality) ?? '')?.nom
  return deduced && onMap.has(deduced) ? deduced : null
}

function tastesOf(done) {
  const tasted = new Set(done.flatMap(r => (r.reality?.grapes ?? []).map(n => grapeNamed(n)?.nom ?? n)))
  return TASTE_TYPES.map(({ type, noun, fem }) => {
    const grapes = grapesOf(type).map(d => ({ name: d.name, ...grapeSplat(d.name, type) })).filter(g => Number.isFinite(g.x))
    const onMap = new Set(grapes.map(g => g.name))
    const mine = []
    const feels = new Map()
    for (const record of done) {
      if (record.reality?.type !== type) continue
      const grape = placeOf(record.reality, onMap)
      if (!grape) continue
      const at = grapes.find(g => g.name === grape)
      const liked = (record.style?.rating ?? 0) >= 4 || !!record.style?.favorite
      mine.push({ x: at.x, y: at.y, liked, grape })
      if (liked) for (const f of record.style?.feel ?? []) feels.set(f, (feels.get(f) ?? 0) + 1)
    }
    const liked = mine.filter(p => p.liked)
    if (!liked.length && !mine.length) return null
    const explored = new Set(mine.map(p => p.grape)).size
    // Au bord du brouillard : les cépages jamais goûtés les plus proches de ceux qu'on a bus (décision lot 4)
    const edge = grapes
      .filter(g => !tasted.has(g.name))
      .map(g => ({ name: g.name, d: Math.min(...mine.map(p => Math.hypot(g.x - p.x, g.y - p.y))) }))
      .filter(g => g.d >= EDGE[0] && g.d <= EDGE[1])
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
      .map(g => g.name)
    const base = { type, noun, count: mine.length, liked: liked.length, mine, explored, onMap: grapes.length }
    if (liked.length < MIN_LIKED) return { ...base, missing: MIN_LIKED - liked.length, toTry: edge, edge: true }
    const x = average(liked.map(p => p.x)), y = average(liked.map(p => p.y))
    const zone = { x, y, sx: spread(liked.map(p => p.x), x), sy: spread(liked.map(p => p.y), y) }
    // les mots du penchant, par rapport au centre de la carte (la moyenne des cépages du type)
    const cx = average(grapes.map(g => g.x)), cy = average(grapes.map(g => g.y))
    const axes = FLAVOR_AXES[type]
    const words = [
      x < cx - LEAN ? axes.x[0] : x > cx + LEAN ? axes.x[1] : null,
      y > cy + LEAN ? axes.y[1] : y < cy - LEAN ? axes.y[0] : null,
    ].filter(Boolean).map(w => agree(w, fem))
    const sentence = `Tes ${noun} ${fem ? 'préférées' : 'préférés'} sont ${words.length ? `plutôt ${words.join(' et ')}` : `au centre de la carte : ${fem ? 'équilibrées' : 'équilibrés'}`}.`
    const toTry = grapes
      .filter(g => !tasted.has(g.name))
      .map(g => ({ name: g.name, d: Math.hypot((g.x - x) / zone.sx, (g.y - y) / zone.sy) }))
      .filter(g => g.d <= TRY_RADIUS)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
      .map(g => g.name)
    const counts = new Map()
    liked.forEach(p => counts.set(p.grape, (counts.get(p.grape) ?? 0) + 1))
    return {
      ...base, zone, sentence, toTry: toTry.length ? toTry : edge, edge: !toTry.length,
      likedGrapes: [...counts].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name]) => name),
      feels: [...feels].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([v]) => FEEL_OPTIONS.find(o => o.value === v)?.label ?? v),
    }
  }).filter(Boolean).sort((a, b) => b.liked - a.liked)
}

// ─── Tes mots (page du verre, lot 5) ─────────────────────────────────────────
// Les mots notés au fil des dégustations : familles d'arômes, notes précises, et ton propre mot s'il est court.
// Rangés dans l'ordre où tu les as trouvés la première fois (une page qui court), chacun compté une fois par vin.
// size : 1 à 4, selon qu'il revient peu ou souvent. Rien n'est stocké.
const OWN_MAX = 24  // un mot à toi plus long que ça est une phrase : il reste sur sa fiche
export function yourWords(records, max = 28) {
  const seen = new Map()
  const pages = [...records].filter(r => r.status === 'done')
    .sort((a, b) => (a.createdAt ?? '').localeCompare(b.createdAt ?? ''))
  for (const r of pages) {
    const p = r.perception ?? {}
    const own = p.notes?.trim()
    const words = [...(p.aromaFamilies ?? []), ...(p.aromaNotes ?? [])].map(w => w.toLowerCase())
    if (own && own.length <= OWN_MAX) words.push(`« ${own} »`)
    for (const w of new Set(words)) {
      const k = normalize(w)
      seen.set(k, seen.has(k) ? { ...seen.get(k), count: seen.get(k).count + 1 } : { word: w, count: 1, order: seen.size })
    }
  }
  const all = [...seen.values()]
  const kept = [...all].sort((a, b) => b.count - a.count || a.order - b.order).slice(0, max)
  const top = kept[0]?.count ?? 0
  const size = (n) => (top <= 1 ? 2 : 1 + Math.round(((n - 1) / (top - 1)) * 3))
  return {
    words: kept.sort((a, b) => a.order - b.order).map(w => ({ ...w, size: size(w.count) })),
    pages: pages.filter(r => (r.perception?.aromaFamilies?.length || r.perception?.aromaNotes?.length || r.perception?.notes)).length,
    top: kept.length && top > 1 ? [...kept].sort((a, b) => b.count - a.count)[0] : null,
  }
}

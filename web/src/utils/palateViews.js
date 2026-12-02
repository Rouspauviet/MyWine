// PROTOTYPES « Mon palais » (2026-12-02) — quatre façons de montrer ce qu'on aime avec beaucoup de bouteilles et de
// cépages. Calculs communs ; l'option retenue remplacera `tastesOf` dans utils/palate.js, les autres seront retirées.
import { grapesOf, grapeSplat } from './distribution'
import { grapeNamed } from '../data/knowledgeBase'
import { grapeOfAppellation } from './pedagogy'
import { FLAVOR_AXES } from './profile'

export const VIEW_TYPES = ['rouge', 'blanc', 'rose', 'petillant']
const avg = (v) => v.reduce((s, x) => s + x, 0) / v.length

// La carte d'un type : ses cépages et son centre
const MAPS = new Map()
export function mapOf(type) {
  if (!MAPS.has(type)) {
    const grapes = grapesOf(type).map(d => ({ name: d.name, ...grapeSplat(d.name, type) })).filter(g => Number.isFinite(g.x))
    MAPS.set(type, { grapes, by: new Map(grapes.map(g => [g.name, g])), cx: avg(grapes.map(g => g.x)), cy: avg(grapes.map(g => g.y)) })
  }
  return MAPS.get(type)
}

// Les bouteilles d'un type, placées sur sa carte. Un assemblage est placé au milieu de ses cépages connus de la carte
// (chacun compte pour sa part : 1/n bouteille). Sans cépage, celui d'une appellation à cépage unique.
export function bottlesOf(records, type) {
  const map = mapOf(type)
  const out = []
  for (const r of records) {
    if (r.status !== 'done' || r.reality?.type !== type) continue
    let grapes = (r.reality.grapes ?? []).map(n => grapeNamed(n)?.nom).filter(n => n && map.by.has(n))
    if (!grapes.length) { const g = grapeNamed(grapeOfAppellation(r.reality) ?? '')?.nom; if (g && map.by.has(g)) grapes = [g] }
    if (!grapes.length) continue
    const pts = grapes.map(g => map.by.get(g))
    const rating = r.style?.rating ?? null
    out.push({ id: r.id, grapes, x: avg(pts.map(p => p.x)), y: avg(pts.map(p => p.y)), rating, favorite: !!r.style?.favorite,
      liked: (rating ?? 0) >= 4 || !!r.style?.favorite, rated: !!rating || !!r.style?.favorite })
  }
  return out
}

// Note d'une bouteille pour les moyennes (coup de cœur sans note : 5)
const score = (b) => b.rating ?? (b.favorite ? 5 : null)

// Par cépage : nombre de bouteilles (parts d'assemblage comprises), note moyenne
export function perGrape(bottles, type) {
  const map = mapOf(type)
  const acc = new Map()
  for (const b of bottles) for (const g of b.grapes) {
    const e = acc.get(g) ?? { name: g, n: 0, scores: [] }
    e.n += 1 / b.grapes.length
    if (score(b) !== null) e.scores.push(score(b))
    acc.set(g, e)
  }
  return [...acc.values()].map(e => ({ ...e, x: map.by.get(e.name).x, y: map.by.get(e.name).y, mean: e.scores.length ? avg(e.scores) : null }))
    .sort((a, b) => b.n - a.n)
}

// Mots d'une position, par rapport au centre de la carte
const LEAN = 0.3
const plural = (w) => (w.endsWith('x') ? w : w + 's')
export function wordsAt(type, x, y, lean = LEAN) {
  const { cx, cy } = mapOf(type), axes = FLAVOR_AXES[type]
  const w = [x < cx - lean ? axes.x[0] : x > cx + lean ? axes.x[1] : null, y > cy + lean ? axes.y[1] : y < cy - lean ? axes.y[0] : null].filter(Boolean)
  return w.length ? w.map(v => plural(v.toLowerCase())).join(' et ') : 'équilibrés'
}

// Plusieurs styles aimés : les bouteilles aimées regroupées par proximité (cépages à moins de LINK l'un de l'autre),
// les groupes de 2 bouteilles aimées ou plus, les 3 plus grands
const LINK = 0.75
export function likedStyles(bottles, type) {
  const liked = bottles.filter(b => b.liked)
  const groups = []
  for (const b of liked) {
    const near = groups.filter(g => g.some(o => Math.hypot(o.x - b.x, o.y - b.y) <= LINK))
    const merged = [b, ...near.flat()]
    near.forEach(g => groups.splice(groups.indexOf(g), 1))
    groups.push(merged)
  }
  return groups.filter(g => g.length >= 2).sort((a, b) => b.length - a.length).slice(0, 3).map(g => {
    const x = avg(g.map(b => b.x)), y = avg(g.map(b => b.y))
    const sd = (k, m) => Math.max(Math.sqrt(avg(g.map(b => (b[k] - m) ** 2))), 0.35)
    const counts = new Map()
    g.forEach(b => b.grapes.forEach(n => counts.set(n, (counts.get(n) ?? 0) + 1)))   // bouteilles qui le contiennent
    const grapes = [...counts].sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n }))
    return { x, y, sx: sd('x', x), sy: sd('y', y), count: g.length, words: wordsAt(type, x, y, 0.15), grapes }
  })
}

// Quatre familles de style (les quarts de la carte)
export function families(bottles, type) {
  const { cx, cy } = mapOf(type), axes = FLAVOR_AXES[type]
  const cells = [[0, 1], [1, 1], [0, 0], [1, 0]].map(([hx, hy]) => ({ hx, hy, title: `${plural(axes.x[hx].toLowerCase())} et ${plural(axes.y[hy].toLowerCase())}`, bottles: [] }))
  for (const b of bottles) cells.find(c => c.hx === (b.x > cx ? 1 : 0) && c.hy === (b.y > cy ? 1 : 0)).bottles.push(b)
  return cells.map(c => {
    const scores = c.bottles.map(score).filter(v => v !== null)
    const counts = new Map()
    c.bottles.forEach(b => b.grapes.forEach(n => counts.set(n, (counts.get(n) ?? 0) + 1)))
    const grapes = [...counts].sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n }))
    return { ...c, n: c.bottles.length, mean: scores.length ? avg(scores) : null, liked: c.bottles.filter(b => b.liked).length, grapes }
  })
}

// Cépages de la carte dans une tache (distance normalisée ≤ 1), pas encore au journal : « à essayer »
export function toTryIn(zone, type, tasted, max = 3) {
  return mapOf(type).grapes
    .map(g => ({ name: g.name, d: Math.hypot((g.x - zone.x) / (zone.sx + 0.25), (g.y - zone.y) / (zone.sy + 0.25)) }))
    .filter(g => g.d <= 1 && !tasted.has(g.name)).sort((a, b) => a.d - b.d).slice(0, max).map(g => g.name)
}

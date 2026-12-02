// Répartitions continues (décision 2026-12-04-profil-continu) : un cépage ou une appellation n'est plus un
// point sur une échelle de 1 à 5, mais une « vague » — un mélange de gaussiennes tiré des signatures de la base.
//   - une composante par appellation où le cépage est majoritaire ou fréquent : centre = moyenne des réponses
//     de sa signature (pondérées par toujours / souvent / parfois), largeur = leur dispersion + un plancher ;
//   - poids = part du cépage × fréquence de l'appellation ;
//   - sans appellation décrite : la fiche du cépage, avec une largeur par défaut.
// Rien n'est ajouté à la base : tout est calculé ici, une fois par cépage ou appellation. Le moteur n'en dépend pas.
import { KB, colorEntry, grapeNamed, appellationNamed, sugarOf, signatureFor } from '../data/knowledgeBase'
import { SHARES, COMMONNESS, FREQUENCIES } from '../data/vocabulary'
import { TANNIN_INTENSITY, BODY_3, ACIDITY_RED, ACIDITY_5, TEXTURE_WHITE, VIVACITY } from '../data/wineData'

export const FLOOR = 0.5        // écart-type minimal : le flou de la perception (un cran d'écart reste « en bordure »)
const FICHE_SPREAD = 0.6 // écart-type d'une fiche cépage seule

// Les réponses du formulaire ramenées sur l'échelle de 1 à 5 — les mêmes positions que la perception (profile.js)
const at = (options, values) => Object.fromEntries(options.map((o, i) => [o.label, values[i]]))
export const POSITIONS = {
  rouge: {
    tannin: { cle: 'tanins', values: at(TANNIN_INTENSITY, [1, 2, 3, 4, 5]) },
    body: { cle: 'corps', values: at(BODY_3, [1.5, 3, 4.5]) },
    acidity: { cle: 'acidite', values: at(ACIDITY_RED, [1, 2.5, 4, 5]) },
  },
  blanc: {
    body: { cle: 'texture', values: at(TEXTURE_WHITE, [1.5, 3, 4, 5]) },
    acidity: { cle: 'acidite', values: at(ACIDITY_5, [1, 2, 3, 4, 5]) },
  },
  // rosés et bulles : la fraîcheur se dit « vivacité » dans leur formulaire (carte des saveurs v2)
  rose: {
    body: { cle: 'corps', values: at(BODY_3, [1.5, 3, 4.5]) },
    acidity: { cle: 'vivacite', values: at(VIVACITY, [1, 2.33, 3.67, 5]) },
  },
  petillant: {
    body: { cle: 'corps', values: at(BODY_3, [1.5, 3, 4.5]) },
    acidity: { cle: 'vivacite', values: at(VIVACITY, [1, 2.33, 3.67, 5]) },
  },
}
const AXES = { rouge: ['tannin', 'body', 'acidity'], blanc: ['body', 'acidity'], rose: ['body', 'acidity'], petillant: ['body', 'acidity'] }
// Ce qui décrit ce que le vin est (rarement / jamais disent ce qu'il n'est pas : ils n'entrent pas dans la vague)
const PRESENT = ['toujours', 'souvent', 'parfois']

// Une signature → { axe: { m, v } } pour les axes qu'elle renseigne
function fromSignature(signature, color) {
  const out = {}
  for (const axis of AXES[color]) {
    const { cle, values } = POSITIONS[color][axis]
    const answers = Object.entries(signature?.[cle] ?? {})
      .filter(([label, word]) => values[label] != null && PRESENT.includes(word))
      .map(([label, word]) => [values[label], FREQUENCIES[word]])
    const total = answers.reduce((s, [, w]) => s + w, 0)
    if (!total) continue
    const m = answers.reduce((s, [x, w]) => s + x * w, 0) / total
    const v = answers.reduce((s, [x, w]) => s + w * (x - m) ** 2, 0) / total
    out[axis] = { m, v: v + FLOOR ** 2 }
  }
  return out
}

// La fiche du cépage (notes de 1 à 5)
function fromFiche(grape) {
  const fiche = { tannin: grape.tanins, body: grape.corps, acidity: grape.acidite }
  return Object.fromEntries(AXES[grape.couleur].filter(a => fiche[a] != null).map(a => [a, { m: fiche[a], v: FICHE_SPREAD ** 2 }]))
}

// Moments d'un mélange sur un axe, et covariance entre deux axes (au sein d'une composante, les axes sont
// pris indépendants : la covariance vient de l'écart entre appellations — loi de la variance totale)
function summarize(comps, axes) {
  const W = comps.reduce((s, c) => s + c.w, 0)
  const moments = {}
  for (const a of axes) {
    const m = comps.reduce((s, c) => s + c.w * c[a].m, 0) / W
    moments[a] = { m, v: comps.reduce((s, c) => s + c.w * (c[a].v + (c[a].m - m) ** 2), 0) / W }
  }
  return moments
}

const build = (comps, color, source, name) => ({ name, color, source, comps, weight: comps.reduce((s, c) => s + c.w, 0), ...summarize(comps, AXES[color]), axes: AXES[color] })

// La vague d'un cépage dans un type de vin (par défaut, celui de sa peau) :
//   { name, color, source: 'appellations' | 'fiche', comps, weight, tannin?, body, acidity }
// Les appellations de vins doux n'y entrent pas : un liquoreux n'est pas un blanc sec ample (carte v2).
// Un raisin noir a une vague en rosé ou en bulles s'il compte dans des appellations de ces types.
const GRAPE_CACHE = new Map()
export function grapeDistribution(name, type = null) {
  const grape = grapeNamed(name)
  const color = type ?? grape?.couleur
  if (!grape || !AXES[color]) return null
  const cacheKey = grape.nom + '|' + color
  if (GRAPE_CACHE.has(cacheKey)) return GRAPE_CACHE.get(cacheKey)
  const fiche = color === grape.couleur ? fromFiche(grape) : {}
  const comps = []
  for (const app of KB.appellations) {
    if (sugarOf(app, color) === 'doux') continue   // un liquoreux n'est pas un blanc sec ample
    const entry = colorEntry(app.couleurs?.[color])
    const share = entry?.grapes.find(g => grapeNamed(g.name)?.nom === grape.nom)?.share
    if (!entry?.signature || !['majoritaire', 'fréquent'].includes(share)) continue
    const known = fromSignature(signatureFor(entry, grape.nom), color)
    if (!Object.keys(known).length) continue
    // un axe que la signature ne dit pas : la fiche le complète
    const comp = Object.fromEntries(AXES[color].map(a => [a, known[a] ?? fiche[a]]))
    if (AXES[color].some(a => !comp[a])) continue
    comps.push({ ...comp, w: SHARES[share] * (COMMONNESS[entry.frequence ?? app.frequence] ?? COMMONNESS['peu courante']), from: app.nom, share })
  }
  const complete = AXES[color].every(a => fiche[a])
  const result = comps.length ? build(comps, color, 'appellations', grape.nom)
    : complete ? build([{ ...fiche, w: COMMONNESS[grape.frequence] ?? COMMONNESS['peu courante'], from: grape.nom }], color, 'fiche', grape.nom) : null
  GRAPE_CACHE.set(cacheKey, result)
  return result
}

// Les cépages d'un type de vin qui ont une vague, du plus présent au moins présent : ceux qui comptent dans
// ses appellations (raisins blancs ou noirs), et pour un rouge ou un blanc, ceux de cette peau décrits par leur fiche
const TYPE_CACHE = new Map()
export function grapesOf(type) {
  if (!AXES[type]) return []
  if (!TYPE_CACHE.has(type)) {
    const names = new Set(KB.cepages.filter(g => g.couleur === type).map(g => g.nom))
    for (const app of KB.appellations) {
      for (const g of colorEntry(app.couleurs?.[type])?.grapes ?? []) {
        const known = grapeNamed(g.name)
        if (known && ['majoritaire', 'fréquent'].includes(g.share)) names.add(known.nom)
      }
    }
    TYPE_CACHE.set(type, [...names].map(n => grapeDistribution(n, type)).filter(Boolean).sort((a, b) => b.weight - a.weight))
  }
  return TYPE_CACHE.get(type)
}

// La vague d'une appellation pour une couleur (et pour un cépage, si l'appellation décrit ses vins de cépage),
// si sa signature renseigne tous les axes (sinon null)
const APP_CACHE = new Map()
function appellationDistribution(name, color, grapeName = null) {
  const app = appellationNamed(name)
  if (!app || !AXES[color]) return null
  const key = app.nom + '|' + color + '|' + (grapeName ?? '')
  if (APP_CACHE.has(key)) return APP_CACHE.get(key)
  const known = fromSignature(signatureFor(colorEntry(app.couleurs?.[color]), grapeName), color)
  const result = AXES[color].every(a => known[a]) ? build([{ ...known, w: 1, from: app.nom }], color, 'appellation', app.nom) : null
  APP_CACHE.set(key, result)
  return result
}

// La référence la plus précise pour une bouteille révélée : son appellation, sinon son cépage principal
export function referenceFor(reality, grapeName, color) {
  const app = reality?.appellation ? appellationDistribution(reality.appellation, color, grapeName) : null
  if (app) return app
  const grape = grapeName ? grapeIdentity(grapeName) : null
  return grape && grape.color === color ? grape : null
}

// Densité d'un axe en une valeur (mélange de gaussiennes)
export function density(dist, axis, x) {
  let s = 0, W = 0
  for (const c of dist.comps) {
    W += c.w
    s += c.w * Math.exp(-((x - c[axis].m) ** 2) / (2 * c[axis].v)) / Math.sqrt(2 * Math.PI * c[axis].v)
  }
  return s / W
}

// La courbe d'un axe, de `from` à `to` : [[x, densité relative de 0 à 1]]
export function curve(dist, axis, from = 1, to = 5, steps = 80) {
  const pts = Array.from({ length: steps + 1 }, (_, i) => from + ((to - from) * i) / steps).map(x => [x, density(dist, axis, x)])
  const max = Math.max(...pts.map(p => p[1])) || 1
  return pts.map(([x, d]) => [x, d / max])
}

// Où tombe une perception dans la vague : 'coeur' (au cœur), 'bord' (en bordure) ou 'rare' ;
// `side` dit de quel côté (+1 : plus que la plupart, -1 : moins). Jamais « faux » : des tendances.
export function placeIn(dist, axis, x) {
  const max = Math.max(...Array.from({ length: 101 }, (_, i) => density(dist, axis, 0.5 + i / 20)))
  const here = density(dist, axis, x) / max
  const side = Math.sign(x - dist[axis].m)
  return { zone: here >= 0.6 ? 'coeur' : here >= 0.1 ? 'bord' : 'rare', side }
}

// La tache d'une répartition sur la carte des saveurs : centre et covariance sur (matière, fraîcheur).
// Matière d'un rouge = moyenne des tanins et du corps, comme la perception (profile.js : flavorPoint).
export function splatOf(dist) {
  const matter = (c) => dist.color === 'rouge'
    ? { m: (c.tannin.m + c.body.m) / 2, v: (c.tannin.v + c.body.v) / 4 }
    : c.body
  const comps = dist.comps.map(c => ({ x: matter(c), y: c.acidity, w: c.w }))
  const W = comps.reduce((s, c) => s + c.w, 0)
  const mx = comps.reduce((s, c) => s + c.w * c.x.m, 0) / W
  const my = comps.reduce((s, c) => s + c.w * c.y.m, 0) / W
  const vx = comps.reduce((s, c) => s + c.w * (c.x.v + (c.x.m - mx) ** 2), 0) / W
  const vy = comps.reduce((s, c) => s + c.w * (c.y.v + (c.y.m - my) ** 2), 0) / W
  const cov = comps.reduce((s, c) => s + c.w * (c.x.m - mx) * (c.y.m - my), 0) / W
  // axes de l'ellipse (valeurs propres) et son angle
  const tr = vx + vy, det = vx * vy - cov * cov, r = Math.sqrt(Math.max(tr * tr / 4 - det, 0))
  const l1 = tr / 2 + r, l2 = Math.max(tr / 2 - r, 1e-4)
  const angle = Math.abs(cov) > 1e-9 ? Math.atan2(l1 - vx, cov) * 180 / Math.PI : (vx >= vy ? 0 : 90)
  return { x: mx, y: my, sx: Math.sqrt(l1), sy: Math.sqrt(l2), angle }
}

// ─── La tache d'un cépage sur la carte des saveurs (carte v3) ──────────────────────────────────────────
// Le centre vient de l'identité propre du cépage : sa fiche dans sa couleur (tanins, corps, acidité), ou sa
// signature écrite pour ce type de vin (`signatures.petillant`, `signatures.rose`). Les appellations ne servent
// qu'à dessiner sa forme : la dispersion entre celles où il domine (Syrah du nord fraîche, du sud plus ronde).
// Pourquoi : une appellation d'assemblage décrit le vin entier — Grenache, Syrah et Mourvèdre y deviennent un
// même point, alors que leurs fiches les distinguent nettement (sources œnologiques concordantes).
const MAP_FLOOR = 0.45   // largeur minimale d'une tache : le flou de la perception
const MAP_SHRINK = 0.5   // part de la dispersion entre appellations gardée (le reste tient aux assemblages)
const MAP_OWN = 0.7      // poids de l'identité propre (fiche ou signature) dans le centre ; le reste : ses appellations
const matterOf = (type, c) => (type === 'rouge' ? (c.tannin && c.body ? { m: (c.tannin.m + c.body.m) / 2 } : null) : c.body)
// L'identité d'un cépage dans un type de vin, axe par axe — la même partout : vague de sa fiche, profil comparé
// quand l'appellation n'est pas décrite, tache de la carte. Centre : sa fiche (ou sa signature pour ce type),
// nuancée par ses appellations ; largeur : la dispersion entre celles où il domine, réduite, plus un plancher.
const IDENTITY_CACHE = new Map()
export function grapeIdentity(name, type = null) {
  const grape = grapeNamed(name)
  const color = type ?? grape?.couleur
  const dist = grape ? grapeDistribution(name, color) : null
  if (!dist) return null
  const key = grape.nom + '|' + color
  if (IDENTITY_CACHE.has(key)) return IDENTITY_CACHE.get(key)
  const own = color === grape.couleur ? fromFiche(grape) : fromSignature(grape.signatures?.[color], color)
  const major = dist.comps.filter(c => c.share === 'majoritaire')
  const W = major.reduce((s, c) => s + c.w, 0)
  const axes = {}
  for (const a of dist.axes) {
    const apps = dist[a].m
    const m = own[a] == null ? apps : dist.source === 'appellations' ? MAP_OWN * own[a].m + (1 - MAP_OWN) * apps : own[a].m
    let between = 0
    if (W) { const mm = major.reduce((s, c) => s + c.w * c[a].m, 0) / W; between = major.reduce((s, c) => s + c.w * (c[a].m - mm) ** 2, 0) / W }
    axes[a] = { m, v: MAP_FLOOR ** 2 + MAP_SHRINK * between }
  }
  const source = dist.axes.every(a => own[a]) ? (color === grape.couleur ? 'fiche' : 'signature') : 'appellations'
  const result = { ...build([{ ...axes, w: 1, from: grape.nom }], color, source, grape.nom), major }
  IDENTITY_CACHE.set(key, result)
  return result
}

export function grapeSplat(name, type) {
  const id = grapeIdentity(name, type)
  if (!id) return null
  // centre : celui de l'identité ; forme : la dispersion entre ses appellations dominantes (penchée si matière
  // et fraîcheur varient ensemble)
  const x = matterOf(type, id).m, y = id.acidity.m
  const major = id.major.filter(c => matterOf(type, c) && c.acidity)
  const W = major.reduce((s, c) => s + c.w, 0)
  let vx = 0, vy = 0, cov = 0
  if (W) {
    const mx = major.reduce((s, c) => s + c.w * matterOf(type, c).m, 0) / W
    const my = major.reduce((s, c) => s + c.w * c.acidity.m, 0) / W
    vx = major.reduce((s, c) => s + c.w * (matterOf(type, c).m - mx) ** 2, 0) / W
    vy = major.reduce((s, c) => s + c.w * (c.acidity.m - my) ** 2, 0) / W
    cov = major.reduce((s, c) => s + c.w * (matterOf(type, c).m - mx) * (c.acidity.m - my), 0) / W
  }
  vx = MAP_FLOOR ** 2 + MAP_SHRINK * vx; vy = MAP_FLOOR ** 2 + MAP_SHRINK * vy; cov = MAP_SHRINK * cov
  const tr = vx + vy, det = vx * vy - cov * cov, r = Math.sqrt(Math.max(tr * tr / 4 - det, 0))
  const l1 = tr / 2 + r, l2 = Math.max(tr / 2 - r, 1e-4)
  const angle = Math.abs(cov) > 1e-9 ? Math.atan2(l1 - vx, cov) * 180 / Math.PI : (vx >= vy ? 0 : 90)
  return { x, y, sx: Math.sqrt(l1), sy: Math.sqrt(l2), angle, source: id.source }
}

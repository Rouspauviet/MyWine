// Profil comparé — ce que le dégustateur a perçu, face au profil typique du cépage révélé.
// Sert au profil comparé, à la carte des saveurs et aux penchants de "Mon palais".
// Tout est ramené sur une échelle de 1 à 5. Ce sont des tendances : un écart n'est jamais une faute.
import { findGrape } from '../data/vues'
import { grapeDistribution, referenceFor, placeIn } from './distribution'

export const SCALE_MAX = 5

export const PROFILE_AXES = [
  { key: 'tannin', label: 'Tanins', ends: ['Discrets', 'Marqués'] },
  { key: 'body', label: 'Corps', ends: ['Léger', 'Ample'] },
  { key: 'acidity', label: 'Acidité', ends: ['Faible', 'Vive'] },
]

// La saisie ramenée sur l'échelle de 1 à 5. Une saisie à trois niveaux se place à 1,5 · 3 · 4,5 :
// "ample" couvre ainsi les cépages notés 4 comme ceux notés 5. Mêmes positions que les signatures
// (utils/distribution.js : POSITIONS), pour que la perception se pose au bon endroit de la vague.
const TANNIN = { t1: 1, t2: 2, t3: 3, t4: 4, t5: 5 }
const THREE = { low: 1.5, mid: 3, high: 4.5 }
const BODY_RED = { leger: THREE.low, moyen: THREE.mid, ample: THREE.high }
const ACIDITY_RED = { faible: 1, moyenne: 2.5, fraiche: 4, vive: 5 }
const ACIDITY_WHITE = { plate: 1, souple: 2, fraiche: 3, vive: 4, tranchante: 5 }
const BODY_WHITE = { legere: 1.5, souple: 3, onctueuse: 4, grasse: 5 }
const VIVACITY = { plate: 1, souple: 2.33, fraiche: 3.67, vive: 5 }

// Ce que le dégustateur a noté : { tannin, body, acidity } de 1 à 5, null si non noté
export function perceivedOf(record) {
  const data = record.structure?.v === 2 ? (record.structure.data ?? {}) : {}
  if (record.wineType === 'rouge') {
    return { tannin: TANNIN[data.taninIntensity] ?? null, body: BODY_RED[data.body] ?? null, acidity: ACIDITY_RED[data.acidity] ?? null }
  }
  if (record.wineType === 'blanc') {
    return { tannin: null, body: BODY_WHITE[data.texture] ?? null, acidity: ACIDITY_WHITE[data.acidity] ?? null }
  }
  if (record.wineType === 'rose' || record.wineType === 'petillant') {
    return { tannin: null, body: BODY_RED[data.body] ?? null, acidity: VIVACITY[data.vivacity] ?? null }
  }
  return { tannin: null, body: null, acidity: null }
}

// Le cépage principal de la bouteille, s'il est dans la base et si son profil s'applique à ce vin.
// Les profils décrivent des vins tranquilles : on ne les applique ni à un pétillant ni à un rosé.
export function mainGrapeOf(record) {
  const reality = record.reality ?? {}
  const grape = (reality.grapes ?? []).map(findGrape).find(Boolean)
  if (!grape) return null
  const applies = (grape.color === 'rouge' && reality.type === 'rouge') || (grape.color === 'blanc' && reality.type === 'blanc')
  return applies ? grape : null
}

// Les axes d'une répartition : [{ key, label, ends, you, dist, place }]
//   dist  : la vague (utils/distribution.js) · you : la perception (null si non notée)
//   place : { zone: 'coeur' | 'bord' | 'rare', side } — où la perception tombe dans la vague
//   gap   : -1, 0 ou 1 — hors du cœur, plus ou moins que la plupart (les penchants de « Mon palais » en font la moyenne)
const axesOf = (dist, perceived = {}) => PROFILE_AXES.filter(axis => dist.axes.includes(axis.key)).map(axis => {
  const you = perceived[axis.key] ?? null
  const place = you === null ? null : placeIn(dist, axis.key, you)
  return { ...axis, you, dist, place, gap: !place || place.zone === 'coeur' ? 0 : place.side }
})

// Les axes d'un cépage seul (fiche cépage, entraînement)
export function typicalAxes(grape) {
  const dist = grape ? grapeDistribution(grape.name ?? grape) : null
  return dist ? axesOf(dist) : []
}

// Renvoie null si la comparaison n'a pas de sens (rien de connu sur ce vin, autre type, rien de noté).
// La référence est la plus précise connue : l'appellation de la bouteille si sa signature est décrite,
// sinon le cépage principal (décision 2026-12-04-profil-continu).
//   reference : { name, kind: 'appellation' | 'cepage' } · axes : voir axesOf
//   aromas : [{ name, found }] arômes typiques du cépage · extra : ce que le dégustateur a senti en plus
export function buildProfile(record) {
  if (record.mode !== 'blind' || !['rouge', 'blanc'].includes(record.wineType) || record.reality?.type !== record.wineType) return null
  const grape = mainGrapeOf(record)
  const dist = referenceFor(record.reality, grape?.name, record.wineType)
  if (!dist) return null
  const axes = axesOf(dist, perceivedOf(record))
  const smelled = record.perception?.aromaFamilies ?? []
  const aromas = grape ? grape.aromas.map(name => ({ name, found: smelled.includes(name) })) : []
  const extra = grape ? smelled.filter(name => !grape.aromas.includes(name)) : []
  const noted = axes.some(axis => axis.you !== null) || smelled.length > 0
  const reference = { name: dist.name, kind: dist.source === 'appellation' ? 'appellation' : 'cepage' }
  return noted ? { grape: grape?.name ?? null, reference, axes, aromas, extra } : null
}

// ─── Carte des saveurs ───────────────────────────────────────────────────────
// Deux axes de 1 à 5. Horizontal : la matière (tanins et corps pour un rouge, corps pour un blanc).
// Vertical : la fraîcheur (acidité).

export const FLAVOR_AXES = {
  rouge: { x: ['Léger', 'Puissant'], y: ['Rond', 'Vif'] },
  blanc: { x: ['Léger', 'Ample'], y: ['Rond', 'Vif'] },
  rose: { x: ['Léger', 'Ample'], y: ['Plat', 'Vif'] },
  petillant: { x: ['Léger', 'Vineux'], y: ['Souple', 'Vif'] },
}

const mean = (values) => {
  const known = values.filter(v => v !== null && v !== undefined)
  return known.length ? known.reduce((s, v) => s + v, 0) / known.length : null
}

// Position d'un profil { tannin, body, acidity } sur la carte, ou null s'il manque un des deux axes
export function flavorPoint(profile, color) {
  if (!profile) return null
  const x = color === 'rouge' ? mean([profile.tannin, profile.body]) : (profile.body ?? null)
  const y = profile.acidity ?? null
  return x === null || y === null ? null : { x, y }
}

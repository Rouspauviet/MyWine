// Profil comparé — ce que le dégustateur a perçu, face au profil typique du cépage révélé.
// Sert au profil comparé, à la carte des saveurs et aux penchants de "Mon palais".
// Tout est ramené sur une échelle de 1 à 5. Ce sont des tendances : un écart n'est jamais une faute.
import { findGrape } from '../data/vues'
import { grapeIdentity, referenceFor, placeIn } from './distribution'
import { AXES_BY_TYPE } from '../data/formulaire'

export const SCALE_MAX = 5

export const PROFILE_AXES = [
  { key: 'tannin', label: 'Tanins', ends: ['Discrets', 'Marqués'] },
  { key: 'body', label: 'Corps', ends: ['Léger', 'Ample'] },
  { key: 'acidity', label: 'Acidité', ends: ['Faible', 'Vive'] },
]

// La saisie ramenée sur l'échelle de 1 à 5 : positions écrites une seule fois, dans data/formulaire.js (AXES_BY_TYPE),
// les mêmes que celles des signatures (utils/distribution.js), pour que la perception se pose au bon endroit de la vague.
export function perceivedOf(record) {
  const data = record.structure?.v === 2 ? (record.structure.data ?? {}) : {}
  const axes = AXES_BY_TYPE[record.wineType] ?? {}
  const at = (axis) => (axes[axis] ? axes[axis].values[data[axes[axis].key]] ?? null : null)
  return { tannin: at('tannin'), body: at('body'), acidity: at('acidity') }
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
// Rosés et bulles : la fraîcheur se dit « vivacité », et le corps des bulles va jusqu'au « vineux »
const AXIS_WORDS = {
  rose: { acidity: { label: 'Vivacité', ends: ['Plate', 'Très vive'] } },
  petillant: { acidity: { label: 'Vivacité', ends: ['Souple', 'Très vive'] }, body: { label: 'Corps', ends: ['Léger', 'Vineux'] } },
}
const axesOf = (dist, perceived = {}) => PROFILE_AXES.filter(axis => dist.axes.includes(axis.key)).map(a => ({ ...a, ...(AXIS_WORDS[dist.color]?.[a.key] ?? {}) })).map(axis => {
  const you = perceived[axis.key] ?? null
  const place = you === null ? null : placeIn(dist, axis.key, you)
  return { ...axis, you, dist, place, gap: !place || place.zone === 'coeur' ? 0 : place.side }
})

// Les axes d'un cépage seul (fiche cépage, entraînement)
export function typicalAxes(grape) {
  const dist = grape ? grapeIdentity(grape.name ?? grape) : null
  return dist ? axesOf(dist) : []
}

// Renvoie null si la comparaison n'a pas de sens (rien de connu sur ce vin, autre type, rien de noté).
// La référence est la plus précise connue : l'appellation de la bouteille si sa signature est décrite,
// sinon le cépage principal (décision 2026-12-04-profil-continu).
//   reference : { name, kind: 'appellation' | 'cepage' } · axes : voir axesOf
//   aromas : [{ name, found }] arômes typiques du cépage · extra : ce que le dégustateur a senti en plus
// `perceived` : par défaut celle du dégustateur ; la table (utils/table.js) passe la moyenne de ses invités
export function buildProfile(record, perceived = perceivedOf(record)) {
  // rouges, blancs, et depuis la décision profil-roses-bulles, rosés et bulles (corps, vivacité)
  if (record.mode !== 'blind' || !['rouge', 'blanc', 'rose', 'petillant'].includes(record.wineType) || record.reality?.type !== record.wineType) return null
  const grape = mainGrapeOf(record)   // arômes typiques : seulement un rouge ou un blanc du cépage de sa couleur
  const first = (record.reality?.grapes ?? []).find(Boolean)
  const dist = referenceFor(record.reality, grape?.name ?? first, record.wineType)
  if (!dist) return null
  const axes = axesOf(dist, perceived)
  const smelled = record.perception?.aromaFamilies ?? []
  const aromas = grape ? grape.aromas.map(name => ({ name, found: smelled.includes(name) })) : []
  const extra = grape ? smelled.filter(name => !grape.aromas.includes(name)) : []
  const noted = axes.some(axis => axis.you !== null) || smelled.length > 0
  const kind = dist.source === 'appellation' ? 'appellation' : 'cepage'
  // un cépage décrit dans un autre type de vin : « des rosés de Grenache », « des bulles de Pinot Noir »
  const name = kind === 'cepage' ? ({ rose: 'rosés de ', petillant: 'bulles de ' }[record.wineType] ?? '') + dist.name : dist.name
  const reference = { name, kind }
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

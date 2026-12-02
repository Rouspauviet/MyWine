// La table (décision 2026-12-06-la-table) — sans serveur : après la révélation, chaque invité montre un QR code de
// son résultat, l'hôte le scanne. Les résultats restent sur le téléphone de l'hôte (record.table).
// Un résultat scanné est une donnée étrangère : tout est vérifié champ par champ, et seulement affiché comme du texte.
import { encodeToken, decodeToken } from './session'
import { buildProfile, perceivedOf } from './profile'
import { grapeNamed } from '../data/knowledgeBase'
import { LEVELS } from '../data/levels'
import { WINE_TYPES, AROMA_FAMILIES_BY_TYPE } from '../data/wineData'
import { normalize } from './text'

const PREFIX = '#/table/'
const NAME_MAX = 20
const TEXT_MAX = 40
const TOKEN_MAX = 2000
export const GUEST_NAME_KEY = 'mywine.guestName'

// ─── Chez l'invité ─────────────────────────────────────────────────────────────
export function resultOf(record, name) {
  const h = record.hypotheses ?? {}
  return {
    v: 1, s: record.session?.id, id: record.id, n: name.trim().slice(0, NAME_MAX), l: record.level, t: record.wineType,
    g: (h.grapes ?? []).filter(Boolean).slice(0, 3), o: h.region || h.country || '', y: h.vintage || h.vintageRange?.label || '',
    p: perceivedOf(record), f: (record.perception?.aromaFamilies ?? []).slice(0, 6), k: record.style?.rating ?? null,
  }
}
export async function resultLink(result) {
  return `${location.origin}${location.pathname}${PREFIX}${await encodeToken(result)}`
}

// ─── Chez l'hôte ───────────────────────────────────────────────────────────────
// Un texte court, sans caractère de contrôle ni chevron ; '' sinon
const clean = (value, max = TEXT_MAX) => typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f-\u009f<>]/g, '').trim().slice(0, max) : ''
const oneOf = (value, list) => (list.includes(value) ? value : null)
const axis = (value) => (typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 6 ? value : null)

// Lit un résultat scanné ou collé pour la dégustation `sessionId` : { result } ou { error }
export async function readResult(text, sessionId) {
  const value = String(text ?? '').trim()
  const at = value.indexOf(PREFIX)
  if (at < 0) return { error: 'Ce QR code n\'est pas un résultat MyWine.' }
  const token = value.slice(at + PREFIX.length).split(/[\s?&]/)[0]
  // un résultat tient dans un QR code : un jeton bien plus long n'en est pas un (et ne sera pas décompressé)
  if (token.length > TOKEN_MAX) return { error: 'Ce résultat est illisible.' }
  let data
  try { data = await decodeToken(token) } catch { data = null }
  if (!data || data.v !== 1 || typeof data !== 'object') return { error: 'Ce résultat est illisible.' }
  if (data.s !== sessionId) return { error: 'Ce résultat vient d\'une autre dégustation.' }
  const type = oneOf(data.t, WINE_TYPES.map(t => t.value))
  const families = AROMA_FAMILIES_BY_TYPE[type] ?? []
  const result = {
    id: clean(data.id, 40),
    n: clean(data.n, NAME_MAX) || 'Un invité',
    l: oneOf(data.l, LEVELS.map(l => l.value)),
    t: type,
    g: (Array.isArray(data.g) ? data.g : []).map(g => clean(g)).filter(Boolean).slice(0, 3),
    o: clean(data.o),
    y: clean(data.y, 20),
    p: { tannin: axis(data.p?.tannin), body: axis(data.p?.body), acidity: axis(data.p?.acidity) },
    f: (Array.isArray(data.f) ? data.f : []).filter(f => families.includes(f)).slice(0, 6),
    k: Number.isInteger(data.k) && data.k >= 1 && data.k <= 5 ? data.k : null,
  }
  if (!result.id) return { error: 'Ce résultat est illisible.' }
  return { result }
}

// Range un résultat dans la fiche de l'hôte (le même invité qui rescanne remplace son résultat)
export const withResult = (record, result) => ({ ...record, table: [...(record.table ?? []).filter(r => r.id !== result.id), result] })

// ─── Le récapitulatif ──────────────────────────────────────────────────────────
const AGREE = 1     // écart entre la plus petite et la plus grande perception sous lequel la table est d'accord

function tally(values, isRight) {
  const map = new Map()
  for (const { key, label } of values) {
    if (!key) continue
    const e = map.get(key) ?? { label, count: 0, right: isRight(key) }
    e.count++
    map.set(key, e)
  }
  return [...map.values()].sort((a, b) => b.right - a.right || b.count - a.count)
}

export function tableSummary(record) {
  const results = record.table ?? []
  if (!results.length) return null
  const reality = record.reality ?? {}
  const grapeKey = (g) => normalize(grapeNamed(g)?.nom ?? g)
  const realGrapes = new Set((reality.grapes ?? []).map(grapeKey))
  const realPlaces = new Set([reality.region, reality.country].filter(Boolean).map(normalize))
  const grapes = tally(results.flatMap(r => r.g.map(g => ({ key: grapeKey(g), label: grapeNamed(g)?.nom ?? g }))), k => realGrapes.has(k))
  const places = tally(results.map(r => ({ key: normalize(r.o), label: r.o })), k => realPlaces.has(k))
  const rated = results.filter(r => r.k)
  // La perception de la table : celle des invités qui ont dégusté le bon type de vin
  const same = results.filter(r => r.t === reality.type)
  const axes = ['tannin', 'body', 'acidity']
  const perceived = {}, spread = {}
  for (const a of axes) {
    const values = same.map(r => r.p[a]).filter(v => v !== null)
    perceived[a] = values.length ? values.reduce((s, v) => s + v, 0) / values.length : null
    spread[a] = values.length > 1 ? Math.max(...values) - Math.min(...values) : null
  }
  const families = new Map()
  same.forEach(r => r.f.forEach(f => families.set(f, (families.get(f) ?? 0) + 1)))
  const topFamilies = [...families].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([f]) => f)
  const pseudo = { mode: 'blind', wineType: reality.type, reality, perception: { aromaFamilies: topFamilies } }
  const profile = same.length ? buildProfile(pseudo, perceived) : null
  return {
    names: results.map(r => r.n),
    liked: rated.filter(r => r.k >= 4).length,
    rated: rated.length,
    grapes, places,
    profile,
    agreement: profile ? profile.axes.filter(a => spread[a.key] !== null).map(a => ({ key: a.key, label: a.label, agree: spread[a.key] <= AGREE })) : [],
    families: topFamilies,
  }
}

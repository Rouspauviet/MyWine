// Déductions d'origine — ce que l'app sait déduire seule, sans clé d'API ni réseau
// (décision 2026-12-01-moteur-de-connaissances) :
//   · d'une appellation : la région, le pays, la couleur et les cépages typiques ;
//   · d'une origine choisie (région ou pays) : le pays et le climat ; où pousse un cépage.
// Tout ce qui sort d'ici est une tendance à vérifier (règle 9) : l'app ne remplit que les champs vides.
// La lecture d'une étiquette est dans utils/etiquette.js.
import { APPELLATION_LIST, APPELLATION_PROFILES, REGION_GRAPES, REGIONS as KNOWN_REGIONS, COUNTRIES as KNOWN_COUNTRIES } from '../data/vues'
import { COUNTRIES as COUNTRY_LIST } from '../data/wineData'
import { KB, appellationNamed } from '../data/knowledgeBase'
import { nameKey } from './text'

// Forme de comparaison : sans accents ni casse, tirets et apostrophes changés en espaces
export const flat = nameKey

export const APPELLATIONS = APPELLATION_LIST.map(a => {
  const key = a.id.replace(/^[a-z]{2}-[a-z]+-/, '')
  return {
    id: key,
    name: a.name,
    kind: a.type,
    region: a.region,
    country: a.country,
    profile: APPELLATION_PROFILES[key] ?? null,
    keys: [a.name, ...(a.aliases ?? [])].map(flat).filter(Boolean),
  }
})

const APPELLATION_OF = new Map(APPELLATION_LIST.map((a, i) => [a.id, APPELLATIONS[i]]))

// L'appellation dont le nom (ou un alias) est exactement celui-ci, ou null
export function findAppellation(name) {
  const entry = appellationNamed(name)
  return entry ? APPELLATION_OF.get(entry.id) ?? null : null
}

// « Vin de France » : hors appellation, souvent par choix du vigneron (décision 2026-12-03-vin-de-france).
// Rien n'y est typique : ni couleur, ni cépages, ni région déduits ; seul le lieu saisi à la main compte.
export const isOutsideAppellation = (name) => findAppellation(name)?.kind === 'VSIG'

// Ce qu'une appellation implique, pour remplir une fiche.
// `wineType` : le type déjà choisi (ou null). Renvoie { appellation, region, country, type, grapes, sweet, types }
//   type   : proposé seulement si l'appellation n'en produit qu'un (Pauillac → rouge), sinon null
//   grapes : les cépages typiques pour ce type (ou pour le seul type possible), sinon []
export function inferFromAppellation(name, wineType = null) {
  const a = findAppellation(name)
  if (!a) return null
  const profile = a.profile
  const types = profile?.types ?? []
  const type = types.length === 1 ? types[0] : null
  const target = wineType && types.includes(wineType) ? wineType : type
  return {
    appellation: a.name,
    region: a.region ?? '',
    country: a.country ?? '',
    type,
    types,
    grapes: target ? [...(profile.grapes[target] ?? [])] : [],
    sweet: !!profile?.sweet,
  }
}

// Remplit les champs VIDES d'une fiche bouteille à partir de son appellation : région, pays, et le
// type quand l'appellation n'en produit qu'un. Ne remplace jamais ce que l'utilisateur a saisi.
// Les cépages ne sont NI remplis NI proposés : à la Révélation on note la réalité, pas une devinette,
// et une appellation en autorise plusieurs (un Bordeaux peut être 100 % Malbec). Seule l'étiquette fait foi.
// Renvoie { next, filled } — filled : la liste des champs ajoutés.
export function completeFromAppellation(reality) {
  const info = inferFromAppellation(reality.appellation, reality.type)
  if (!info) return { next: reality, filled: [] }
  const next = { ...reality }
  const filled = []
  if (!next.region && info.region) { next.region = info.region; filled.push('region') }
  if (!next.country && info.country) { next.country = info.country; filled.push('country') }
  if (!next.type && info.type) { next.type = info.type; filled.push('type') }
  return { next, filled }
}

// ─── Origine d'une hypothèse : région OU pays, et ce qu'on en déduit ──────────────────────
// (décision 2026-12-01-hypotheses-qui-raisonnent)

const FR_REGIONS = Object.keys(KNOWN_REGIONS)
const ABROAD = COUNTRY_LIST.filter(c => c !== 'Autre')

// Tout ce qu'on peut répondre à « D'où vient-il ? » : les régions françaises puis les pays
export const ORIGINS = [
  ...FR_REGIONS.map(name => ({ kind: 'region', name, country: 'France', climate: KNOWN_REGIONS[name].climate })),
  ...ABROAD.map(name => ({ kind: 'country', name, country: name, climate: KNOWN_COUNTRIES[name]?.climate ?? null })),
]

// L'origine connue qui porte exactement ce nom, ou null (« Rioja » n'est pas dans la base)
export function resolveOrigin(text) {
  const key = flat(text)
  if (!key) return null
  return ORIGINS.find(o => flat(o.name) === key) ?? null
}

export function searchOrigins(query, max = 6) {
  const q = flat(query)
  if (q.length < 1) return []
  // déjà saisie telle quelle : rien à proposer
  const starts = ORIGINS.filter(o => flat(o.name).startsWith(q) && flat(o.name) !== q)
  const contains = ORIGINS.filter(o => !flat(o.name).startsWith(q) && flat(o.name).includes(q))
  return [...starts, ...contains].slice(0, max)
}

// Hypothèses mises à jour quand le joueur choisit une origine : région ou pays, plus ce qui s'en
// déduit (pays d'une région, climat). Ce qui est déduit est listé dans `deduced`, pour l'afficher
// comme tel et le laisser corriger. Une origine inconnue est gardée comme région, sans déduction.
export function withOrigin(hypotheses, text) {
  const origin = resolveOrigin(text)
  const next = { ...hypotheses }
  const deduced = []
  if (!text) {
    next.region = ''
    // ce que l'app avait déduit disparaît avec l'origine ; ce que le joueur a saisi lui-même reste
    if (hypotheses.deduced?.includes('country')) next.country = ''
    if (hypotheses.deduced?.includes('climate')) next.climate = null
  } else if (!origin) {
    next.region = text
    if (hypotheses.deduced?.includes('country')) next.country = ''
    if (hypotheses.deduced?.includes('climate')) next.climate = null
  } else if (origin.kind === 'region') {
    next.region = origin.name
    next.country = origin.country
    deduced.push('country')
    if (origin.climate) { next.climate = origin.climate; deduced.push('climate') }
  } else {
    next.region = ''
    next.country = origin.name
    if (origin.climate) { next.climate = origin.climate; deduced.push('climate') }
  }
  next.deduced = deduced
  return next
}

// Le nom à afficher dans le champ « D'où vient-il ? » : la région, sinon le pays
export const originOf = (h) => h.region || h.country || ''

// Où pousse surtout ce cépage : régions françaises (regions.yaml) puis pays (cepages.yaml, champ etranger)
export function whereGrows(grape) {
  const key = flat(grape)
  if (!key) return null
  const regions = Object.entries(REGION_GRAPES)
    .filter(([, colors]) => Object.values(colors).some(e => e.grapes.slice(0, 2).some(g => flat(g) === key)))
    .map(([region]) => region)
  const entry = KB.cepages.find(g => flat(g.nom) === key)
  const abroadKey = entry?.nom
  const countries = entry?.etranger ?? []
  if (!regions.length && !countries.length) return null
  return { grape: abroadKey ?? grape, regions, countries }
}

// Appellations d'une région (pour proposer l'appellation après la région, sans tout lister)
export function appellationsOf(region) {
  const key = flat(region)
  return APPELLATIONS.filter(a => flat(a.region) === key).map(a => a.name)
}

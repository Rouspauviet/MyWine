// Vocabulaire commun entre le formulaire et la base de connaissances
// (décision 2026-12-02-modele-de-connaissances-probabiliste).
// Chaque « observable » est une réponse possible du formulaire de dégustation. Les signatures de la base
// (cépages, régions, appellations…) ne peuvent parler qu'avec ces mots : c'est ce qui permet à l'app
// de relier « robe pourpre, tanins soyeux » à des cépages, des régions, des appellations.
// Ce fichier est du code, pas du contenu : il est tiré du formulaire (data/formulaire.js) et il est lu
// par la vérification de la base pour refuser les mots inconnus.
import { ROBE_OPTIONS_BY_TYPE, AROMA_FAMILIES_BY_TYPE } from './wineData'
import { AROMA_DETAILS } from './grapeProfiles'
import { STRUCTURE } from './formulaire'

// Les types de vin qu'une signature peut décrire (les « couleurs » de la base)
export const WINE_COLORS = ['rouge', 'blanc', 'rose', 'petillant', 'orange', 'clairet']

const asOptions = (labels) => labels.map(l => ({ value: l, label: l }))

// Un observable : cle (nom dans la base) · where (où le lire dans une fiche) · options · ordered (échelle)
// · multi (plusieurs réponses possibles) · unlisted (probabilité d'une valeur que la signature ne cite pas)
function field(cle, where, options, { ordered = false, multi = false, unlisted = 0.12 } = {}) {
  return { cle, where, options, ordered, multi, unlisted }
}
// La robe est une échelle (du plus clair au plus sombre), sauf pour le pétillant qui mélange blancs, rosés et rouges
const robe = (type) => field('robe', ['perception', 'robe'], asOptions(ROBE_OPTIONS_BY_TYPE[type] ?? []), { ordered: type !== 'petillant' })
// Les listes d'arômes de la base sont forcément incomplètes : un arôme non cité ne pèse presque rien
const aromes = (type) => field('aromes', ['perception', 'aromaFamilies'], asOptions(AROMA_FAMILIES_BY_TYPE[type] ?? []), { multi: true, unlisted: 0.3 })
const preciseFor = (type) => asOptions([...new Set((AROMA_FAMILIES_BY_TYPE[type] ?? []).flatMap(f => AROMA_DETAILS[f] ?? []))])
const aromesPrecis = (type) => field('aromes_precis', ['perception', 'aromaNotes'], preciseFor(type), { multi: true, unlisted: 0.35 })
const s = (key) => ['structure', key]

// Tirés du formulaire (data/formulaire.js) : la robe, les arômes, puis chaque champ de la bouche
export const OBSERVABLES = Object.fromEntries(['rouge', 'blanc', 'rose', 'petillant', 'orange', 'clairet'].map(type => [type, [
  robe(type), aromes(type),
  ...(type === 'rouge' || type === 'blanc' ? [aromesPrecis(type)] : []),
  ...(STRUCTURE[type] ?? []).map(f => field(f.cle, s(f.key), f.options, { ordered: !!f.ordered, multi: !!f.multi })),
]]))

// Les mots de fréquence que les œnologues écrivent, et ce qu'ils valent pour le moteur
export const FREQUENCIES = { toujours: 0.95, souvent: 0.7, parfois: 0.4, rarement: 0.12, jamais: 0.02 }
// Part d'un cépage dans une région ou une appellation
export const SHARES = { majoritaire: 1, fréquent: 0.6, minoritaire: 0.25, rare: 0.08 }
// Fréquence d'une région, d'une appellation, d'un cépage (au restaurant, chez le caviste)
export const COMMONNESS = { 'très courante': 2, courante: 1, 'peu courante': 0.45, rare: 0.18 }

const norm = (v) => String(v ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

// Retrouve l'option d'un observable à partir de ce qu'a écrit l'œnologue (libellé ou valeur interne)
export function optionOf(field, written) {
  const key = norm(written)
  return field.options.find(o => norm(o.label) === key || norm(o.value) === key) ?? null
}

export function observableOf(color, cle) {
  return (OBSERVABLES[color] ?? []).find(f => f.cle === cle) ?? null
}

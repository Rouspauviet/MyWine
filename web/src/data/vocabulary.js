// Vocabulaire commun entre le formulaire et la base de connaissances
// (décision 2026-12-02-modele-de-connaissances-probabiliste).
// Chaque « observable » est une réponse possible du formulaire de dégustation. Les signatures de la base
// (cépages, régions, appellations…) ne peuvent parler qu'avec ces mots : c'est ce qui permet à l'app
// de relier « robe pourpre, tanins soyeux » à des cépages, des régions, des appellations.
// Ce fichier est du code, pas du contenu : il suit le formulaire (screens/Tasting.jsx) et il est lu
// par la vérification de la base pour refuser les mots inconnus.
import {
  ROBE_OPTIONS_BY_TYPE, AROMA_FAMILIES_BY_TYPE,
  TANNIN_INTENSITY, TANNIN_TEXTURE, FRUIT_MATURITY, ACIDITY_RED, BODY_3, FINISH_3,
  ACIDITY_5, TEXTURE_WHITE, MINERALITY, MINERALITY_TYPE, OAK,
  VIVACITY, PERCEIVED_SWEETNESS, LIGHT_STRUCTURE,
  BUBBLE_QUALITY, PERCEIVED_DOSAGE, SPARKLING_REGISTER,
  PHENOLIC_INTENSITY, PHENOLIC_TYPE, BITTERNESS, BITTERNESS_TYPE, OXIDATIVE_REGISTER, RESIDUAL_ACIDITY,
  SWEETNESS_WHITE, SWEETNESS_RED, HEAT, EFFERVESCENCE, PERLANT,
} from './wineData'
import { AROMA_DETAILS } from './grapeProfiles'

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

export const OBSERVABLES = {
  rouge: [
    robe('rouge'), aromes('rouge'), aromesPrecis('rouge'),
    field('tanins', s('taninIntensity'), TANNIN_INTENSITY, { ordered: true }),
    field('tanins_texture', s('taninTexture'), TANNIN_TEXTURE, { multi: true }),
    field('maturite', s('fruitMaturity'), FRUIT_MATURITY, { ordered: true }),
    field('corps', s('body'), BODY_3, { ordered: true }),
    field('acidite', s('acidity'), ACIDITY_RED, { ordered: true }),
    field('alcool', s('heat'), HEAT, { ordered: true }),
    field('longueur', s('finish'), FINISH_3, { ordered: true }),
    field('sucrosite', s('perceivedSweetness'), SWEETNESS_RED, { ordered: true }),
  ],
  blanc: [
    robe('blanc'), aromes('blanc'), aromesPrecis('blanc'),
    field('sucrosite', s('perceivedSweetness'), SWEETNESS_WHITE, { ordered: true }),
    field('acidite', s('acidity'), ACIDITY_5, { ordered: true }),
    field('texture', s('texture'), TEXTURE_WHITE, { ordered: true }),
    field('mineralite', s('minerality'), MINERALITY, { ordered: true }),
    field('mineralite_type', s('mineralityType'), MINERALITY_TYPE, { multi: true }),
    field('boise', s('boise'), OAK, { ordered: true }),
    field('alcool', s('heat'), HEAT, { ordered: true }),
    field('longueur', s('finish'), FINISH_3, { ordered: true }),
    field('perlant', s('perlant'), PERLANT),
  ],
  rose: [
    robe('rose'), aromes('rose'),
    field('vivacite', s('vivacity'), VIVACITY, { ordered: true }),
    field('corps', s('body'), BODY_3, { ordered: true }),
    field('sucrosite', s('perceivedSweetness'), PERCEIVED_SWEETNESS, { ordered: true }),
    field('structure', s('lightStructure'), LIGHT_STRUCTURE, { ordered: true }),
    field('alcool', s('heat'), HEAT, { ordered: true }),
    field('longueur', s('finish'), FINISH_3, { ordered: true }),
  ],
  petillant: [
    robe('petillant'), aromes('petillant'),
    field('effervescence', s('effervescence'), EFFERVESCENCE, { ordered: true }),
    field('bulles', s('bubbleQuality'), BUBBLE_QUALITY, { ordered: true }),
    field('dosage', s('perceivedDosage'), PERCEIVED_DOSAGE, { ordered: true }),
    field('registre', s('sparklingRegister'), SPARKLING_REGISTER),
    field('vivacite', s('vivacity'), VIVACITY, { ordered: true }),
    field('corps', s('body'), BODY_3, { ordered: true }),
  ],
  orange: [
    robe('orange'), aromes('orange'),
    field('texture_phenolique', s('phenolicIntensity'), PHENOLIC_INTENSITY, { ordered: true }),
    field('type_phenolique', s('phenolicType'), PHENOLIC_TYPE, { multi: true }),
    field('amers', s('bitterness'), BITTERNESS, { ordered: true }),
    field('type_amers', s('bitternessType'), BITTERNESS_TYPE, { multi: true }),
    field('oxydatif', s('oxidativeRegister'), OXIDATIVE_REGISTER, { ordered: true }),
    field('acidite_residuelle', s('residualAcidity'), RESIDUAL_ACIDITY, { ordered: true }),
    field('longueur', s('finish'), FINISH_3, { ordered: true }),
  ],
  clairet: [robe('clairet'), aromes('clairet')],
}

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

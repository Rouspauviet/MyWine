// Le formulaire de dégustation — un seul endroit pour décrire chaque champ de l'étape Structure, par type de vin
// (grammaires : docs/grammaires.md). L'écran (screens/Tasting.jsx), la fiche (screens/Entry.jsx),
// le moteur (data/vocabulary.js) et la vérification de la base en sont tous tirés : ajouter un champ ici suffit.
//
// Chaque champ, dans l'ordre de la bouche :
//   key       : clé enregistrée dans la fiche (structure.data.<key>) — ne jamais la renommer (règle 11)
//   cle       : le mot qu'emploient les signatures de la base (tanins, acidite, alcool…)
//   label     : libellé à l'écran · short : libellé court sur la fiche (sinon label)
//   options   : les réponses possibles (data/wineData.js)
//   scale     : saisie par une jauge (échelle) · ordered : les options vont du plus faible au plus fort (pour le moteur)
//   multi     : plusieurs réponses · optional · beginner : gardé au niveau Débutant · hint : aide · showIf(data)
import {
  TANNIN_INTENSITY, TANNIN_TEXTURE, FRUIT_MATURITY, ACIDITY_RED, BODY_3, FINISH_3,
  ACIDITY_5, TEXTURE_WHITE, MINERALITY, MINERALITY_TYPE, OAK,
  VIVACITY, PERCEIVED_SWEETNESS, LIGHT_STRUCTURE,
  BUBBLE_QUALITY, PERCEIVED_DOSAGE, SPARKLING_REGISTER,
  PHENOLIC_INTENSITY, PHENOLIC_TYPE, BITTERNESS, BITTERNESS_TYPE, OXIDATIVE_REGISTER, RESIDUAL_ACIDITY,
  SWEETNESS_WHITE, SWEETNESS_RED, HEAT as HEAT_LEVELS, EFFERVESCENCE, PERLANT,
} from './wineData'

const FINISH_HINT = 'Combien de temps le goût reste en bouche après avoir avalé.'
// Ordre de la bouche : le sucre se sent dès l'attaque, la chaleur de l'alcool en fin de bouche, avant la longueur
// (décision 2026-12-03-formulaire-sucre-chaleur-aromes)
const HEAT = { key: 'heat', cle: 'alcool', label: 'Chaleur (alcool)', short: 'Chaleur', options: HEAT_LEVELS, scale: true, ordered: true, optional: true,
  hint: "La chaleur de l'alcool en fin de bouche, dans la gorge. Chaleureux = souvent un climat chaud ou un raisin très mûr." }
// Position de chaque réponse sur l'échelle de 1 à 5 (profil comparé, vagues, carte des saveurs) — seul endroit.
// Trois niveaux : 1,5 · 3 · 4,5 (« ample » couvre les cépages notés 4 comme 5). Quatre niveaux réguliers : 1 à 5.
const THREE = [1.5, 3, 4.5]
const FOUR = [1, 2.33, 3.67, 5]
const FINISH = { key: 'finish', cle: 'longueur', label: 'Longueur', options: FINISH_3, scale: true, ordered: true, optional: true, hint: FINISH_HINT }

export const STRUCTURE = {
  rouge: [
    { key: 'taninIntensity', cle: 'tanins', label: 'Tanins', options: TANNIN_INTENSITY, positions: [1, 2, 3, 4, 5], scale: true, ordered: true, beginner: true, hint: 'Sensation de sécheresse / prise sur les gencives. Très marqués = bouche asséchée.' },
    { key: 'taninTexture', cle: 'tanins_texture', label: 'Texture des tanins', short: 'Texture', options: TANNIN_TEXTURE, multi: true, optional: true, showIf: d => d.taninIntensity && d.taninIntensity !== 't1' },
    { key: 'fruitMaturity', cle: 'maturite', label: 'Maturité du fruit', short: 'Fruit', options: FRUIT_MATURITY, ordered: true, optional: true },
    { key: 'body', cle: 'corps', label: 'Corps', options: BODY_3, positions: THREE, scale: true, ordered: true, beginner: true, hint: 'Corps ample = sensation de volume et de densité en bouche.' },
    { key: 'acidity', cle: 'acidite', label: 'Acidité', options: ACIDITY_RED, positions: [1, 2.5, 4, 5], scale: true, ordered: true, optional: true },
    { ...HEAT, beginner: true },
    { ...FINISH, beginner: true },
    { key: 'perceivedSweetness', cle: 'sucrosite', label: 'Sucrosité', options: SWEETNESS_RED, scale: true, ordered: true, optional: true, hint: 'Un rouge est presque toujours sec. Doux : un vin muté comme un Porto, un Banyuls, un Maury.' },
  ],
  blanc: [
    { key: 'perceivedSweetness', cle: 'sucrosite', label: 'Sucrosité', options: SWEETNESS_WHITE, scale: true, ordered: true, optional: true, beginner: true, hint: "Le sucre se sent dès l'attaque, sur le bout de la langue. Moelleux ou liquoreux : un vin doux (Sauternes, Coteaux du Layon, vendanges tardives)." },
    { key: 'acidity', cle: 'acidite', label: 'Acidité', options: ACIDITY_5, positions: [1, 2, 3, 4, 5], scale: true, ordered: true, beginner: true, hint: 'Tranchante = salivation nette, tension forte. Plate = impression molle, manque de fraîcheur.' },
    { key: 'texture', cle: 'texture', label: 'Texture / Gras', short: 'Texture', options: TEXTURE_WHITE, positions: [1.5, 3, 4, 5], scale: true, ordered: true, beginner: true, hint: "Onctueuse = richesse qui contrebalance l'acidité. Légère et sèche = vin tendu, nerveux." },
    { key: 'minerality', cle: 'mineralite', label: 'Minéralité', options: MINERALITY, scale: true, ordered: true, hint: "Craie, silex, iode — impression de minéral humide ou de pierre. Marqueur d'origine fort." },
    { key: 'mineralityType', cle: 'mineralite_type', label: 'Type de minéralité', options: MINERALITY_TYPE, multi: true, optional: true, showIf: d => d.minerality && d.minerality !== 'absente' },
    { key: 'boise', cle: 'boise', label: 'Boisé', options: OAK, scale: true, ordered: true, optional: true },
    { ...HEAT, beginner: true },
    { ...FINISH, beginner: true },
    { key: 'perlant', cle: 'perlant', label: 'Une pointe de gaz ?', short: 'Gaz', options: PERLANT, optional: true, hint: 'Quelques bulles fines qui piquent à peine la langue : Muscadet sur lie, Vinho Verde, Gaillac perlé.' },
  ],
  rose: [
    { key: 'vivacity', cle: 'vivacite', label: 'Vivacité / Fraîcheur', short: 'Vivacité', options: VIVACITY, positions: FOUR, scale: true, ordered: true, beginner: true, hint: 'Vif = le vin fait saliver et rafraîchit. Plat = il paraît mou.' },
    { key: 'body', cle: 'corps', label: 'Corps', options: BODY_3, positions: THREE, scale: true, ordered: true, optional: true },
    { key: 'perceivedSweetness', cle: 'sucrosite', label: 'Sucrosité perçue', short: 'Sucrosité', options: PERCEIVED_SWEETNESS, scale: true, ordered: true, beginner: true, hint: 'Sec = aucune impression de sucre.' },
    { key: 'lightStructure', cle: 'structure', label: 'Structure légère', short: 'Structure', options: LIGHT_STRUCTURE, scale: true, ordered: true, optional: true },
    HEAT,
    FINISH,
  ],
  petillant: [
    { key: 'effervescence', cle: 'effervescence', label: 'Effervescence', options: EFFERVESCENCE, scale: true, ordered: true, beginner: true, optional: true, hint: "Perlant = quelques bulles qui piquent à peine (Moscato d'Asti, pétillant naturel). Mousseux = une vraie mousse (Champagne, Crémant)." },
    { key: 'bubbleQuality', cle: 'bulles', label: 'Qualité des bulles', short: 'Bulles', options: BUBBLE_QUALITY, ordered: true, beginner: true, hint: 'Très fines et persistantes = signe de qualité (méthode traditionnelle). Grossières = méthode cuve.' },
    { key: 'perceivedDosage', cle: 'dosage', label: 'Dosage perçu', options: PERCEIVED_DOSAGE, scale: true, ordered: true, beginner: true, hint: "Difficile à deviner à l'aveugle, mais l'exercice est pertinent. Brut nature = très sec, minéral." },
    { key: 'sparklingRegister', cle: 'registre', label: 'Registre aromatique', short: 'Registre', options: SPARKLING_REGISTER, optional: true },
    { key: 'vivacity', cle: 'vivacite', label: 'Vivacité', options: VIVACITY, positions: FOUR, scale: true, ordered: true, optional: true },
    { key: 'body', cle: 'corps', label: 'Corps sous-jacent', short: 'Corps', options: BODY_3, positions: THREE, scale: true, ordered: true, optional: true },
  ],
  orange: [
    { key: 'phenolicIntensity', cle: 'texture_phenolique', label: 'Texture phénolique', options: PHENOLIC_INTENSITY, scale: true, ordered: true, beginner: true, hint: "Tanin de peau, différent d'un rouge. Grippage type peau d'orange ou thé — pas de sécheresse agressive." },
    { key: 'phenolicType', cle: 'type_phenolique', label: 'Type de texture', options: PHENOLIC_TYPE, multi: true, optional: true, showIf: d => d.phenolicIntensity && d.phenolicIntensity !== 'absente' },
    { key: 'bitterness', cle: 'amers', label: 'Amers', options: BITTERNESS, scale: true, ordered: true, beginner: true, hint: 'Amertume en fin de bouche, comme un zeste ou une amande.' },
    { key: 'bitternessType', cle: 'type_amers', label: "Type d'amers", options: BITTERNESS_TYPE, multi: true, optional: true, showIf: d => d.bitterness && d.bitterness !== 'absents' },
    { key: 'oxidativeRegister', cle: 'oxydatif', label: 'Registre oxydatif', options: OXIDATIVE_REGISTER, scale: true, ordered: true },
    { key: 'residualAcidity', cle: 'acidite_residuelle', label: 'Acidité résiduelle', options: RESIDUAL_ACIDITY, scale: true, ordered: true, optional: true },
    FINISH,
  ],
}

// Les trois axes du profil et de la carte (tanins, corps, acidité ou vivacité), par type de vin :
// { axe: { key, cle, values: { valeur: position }, labels: { libellé: position } } }
const AXIS_KEYS = { tannin: ['taninIntensity'], body: ['body', 'texture'], acidity: ['acidity', 'vivacity'] }
export const AXES_BY_TYPE = Object.fromEntries(Object.entries(STRUCTURE).map(([type, fields]) => [type, Object.fromEntries(
  Object.entries(AXIS_KEYS).map(([axis, keys]) => {
    const f = fields.find(x => keys.includes(x.key) && x.positions)
    return f && [axis, { key: f.key, cle: f.cle, values: Object.fromEntries(f.options.map((o, i) => [o.value, f.positions[i]])), labels: Object.fromEntries(f.options.map((o, i) => [o.label, f.positions[i]])) }]
  }).filter(Boolean))]))

// Ce que le Débutant remplit, par type : la robe et les arômes, plus les champs « beginner » de la bouche
export const BEGINNER_FIELDS = Object.fromEntries(['rouge', 'blanc', 'rose', 'petillant', 'orange', 'clairet'].map(type =>
  [type, ['robe', 'aromes', ...(STRUCTURE[type] ?? []).filter(f => f.beginner).map(f => f.cle)]]))

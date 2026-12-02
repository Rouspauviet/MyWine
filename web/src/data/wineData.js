// Données et constantes du domaine vin — MyWine
// Vocabulaire du formulaire (ce que l'on peut cocher). Le contenu vin (cépages, régions…) est dans web/knowledge/.
import { KB } from './knowledgeBase'

// === Étape 3 : Hypothèses ===

export const CLIMATE_OPTIONS = [
  { value: 'frais', label: 'Frais' },
  { value: 'tempere', label: 'Tempéré' },
  { value: 'chaud', label: 'Chaud' },
]

// Sols proposés : ceux de la base (sols.yaml), plus « Je ne sais pas »
export const SOIL_OPTIONS = [...KB.sols.map(x => ({ value: x.cle, label: x.nom })), { value: 'nsp', label: 'Je ne sais pas' }]

// Pays proposés : ceux de la base (pays.yaml), plus « Autre »
export const COUNTRIES = [...KB.pays.map(p => p.nom), 'Autre']

// === Étape 4 : Style ===

// Ressenti — le caractère du vin, tel que tu l'as perçu (plusieurs choix possibles). Pas de bonne réponse.
export const FEEL_OPTIONS = [
  { value: 'leger', label: 'Léger' },
  { value: 'frais', label: 'Frais' },
  { value: 'gourmand', label: 'Gourmand' },
  { value: 'puissant', label: 'Puissant' },
  { value: 'elegant', label: 'Élégant' },
  { value: 'complexe', label: 'Complexe' },
  { value: 'rustique', label: 'Rustique' },
  { value: 'surprenant', label: 'Surprenant' },
]

// Ancien champ « Style » (fiches d'avant le Ressenti) : n'est plus proposé, seulement affiché
export const STYLE_OPTIONS = [
  { value: 'plaisir', label: 'Plaisir immédiat' },
  { value: 'gastronomique', label: 'Gastronomique' },
  { value: 'garde', label: 'Vin de garde' },
  { value: 'auteur', label: "Vin d'auteur" },
]

export const PAIRING_SUGGESTIONS = [
  'Viandes rouges', 'Volaille', 'Poissons', 'Fruits de mer',
  'Fromages', 'Charcuterie', 'Végétarien', 'Desserts', 'Apéritif',
]


// ─── Types de vin ─────────────────────────────────────────────────────────────
// simplified:true → pas de grammaire dédiée : étape Structure en saisie libre

export const WINE_TYPES = [
  { value: 'rouge',     label: 'Rouge' },
  { value: 'blanc',     label: 'Blanc' },
  { value: 'rose',      label: 'Rosé' },
  { value: 'petillant', label: 'Pétillant' },
  { value: 'orange',    label: 'Orange' },
  { value: 'clairet',   label: 'Clairet',  simplified: true },
  { value: 'autre',     label: 'Autre',    simplified: true },
]

// ─── Robe par type ────────────────────────────────────────────────────────────

export const ROBE_OPTIONS_BY_TYPE = {
  rouge:     ['Rubis clair', 'Rubis', 'Grenat', 'Pourpre', 'Tuilé', 'Brun'],
  blanc:     ['Jaune pâle', 'Jaune citrin', 'Jaune doré', 'Or', 'Ambré'],
  rose:      ['Rose pâle', 'Rose saumon', 'Rose framboise', 'Rose foncé', 'Orangé'],
  petillant: ['Blanc cristallin', 'Jaune pâle', 'Rosé', 'Doré', 'Rosé soutenu', 'Rouge violacé'],
  orange:    ['Jaune ambré', 'Or cuivré', 'Tuilé orangé', 'Ocre', 'Brun orangé'],
  clairet:   ['Rose foncé', 'Rouge rosé', 'Grenat très pâle'],
}

// ─── Familles aromatiques par type ───────────────────────────────────────────

export const AROMA_FAMILIES_BY_TYPE = {
  rouge:     ['Fruits noirs', 'Fruits rouges', 'Floral', 'Épices', 'Terreux', 'Animal', 'Végétal', 'Boisé', 'Balsamique', 'Oxydatif'],
  blanc:     ['Agrumes', 'Fruits à chair blanche', 'Fruits tropicaux', 'Floral', 'Minéral', 'Végétal', 'Miel/Cire', 'Pâtisserie', 'Épices', 'Terreux', 'Boisé', 'Oxydatif'],
  rose:      ['Fruits rouges légers', 'Fruits blancs', 'Floral', 'Agrumes', 'Épices', 'Bonbon/Confiture'],
  petillant: ['Agrumes', 'Pomme/Poire', 'Ananas', 'Fraise', 'Floral', 'Brioche', 'Levure', 'Beurre', 'Noisette', 'Toast'],
  orange:    ['Abricot sec', 'Coing', 'Figue', 'Mandarine confite', 'Noix', 'Thé', 'Épices douces', 'Miso/Fermenté', 'Fleurs séchées'],
  clairet:   ['Cerise', 'Groseille', 'Framboise', 'Cassis léger', 'Floral rouge', 'Épices légères'],
}

// ─── Structure Rouge — TaninBlock ────────────────────────────────────────────

export const TANNIN_INTENSITY = [
  { value: 't1', label: 'Quasi absents' },
  { value: 't2', label: 'Discrets' },
  { value: 't3', label: 'Présents' },
  { value: 't4', label: 'Marqués' },
  { value: 't5', label: 'Très marqués' },
]

export const TANNIN_TEXTURE = [
  { value: 'veloutés',  label: 'Veloutés' },
  { value: 'soyeux',    label: 'Soyeux' },
  { value: 'granuleux', label: 'Granuleux' },
  { value: 'anguleux',  label: 'Anguleux' },
  { value: 'cacao',     label: 'Poudre de cacao' },
]

export const FRUIT_MATURITY = [
  { value: 'frais',     label: 'Fruit frais' },
  { value: 'mur',       label: 'Fruit mûr' },
  { value: 'cuit',      label: 'Fruit cuit/confit' },
  { value: 'tertiaire', label: 'Tertiaire dominant' },
]

// ─── Structure Blanc — TensionBlock ──────────────────────────────────────────

export const ACIDITY_5 = [
  { value: 'plate',      label: 'Plate' },
  { value: 'souple',     label: 'Souple' },
  { value: 'fraiche',    label: 'Fraîche' },
  { value: 'vive',       label: 'Vive' },
  { value: 'tranchante', label: 'Tranchante' },
]

export const TEXTURE_WHITE = [
  { value: 'legere',    label: 'Légère et sèche' },
  { value: 'souple',    label: 'Souple' },
  { value: 'onctueuse', label: 'Onctueuse' },
  { value: 'grasse',    label: 'Grasse et ronde' },
]

export const MINERALITY = [
  { value: 'absente',  label: 'Absente' },
  { value: 'discrete', label: 'Discrète' },
  { value: 'presente', label: 'Présente' },
  { value: 'marquee',  label: 'Marquée' },
]

export const MINERALITY_TYPE = [
  { value: 'craie',   label: 'Craie' },
  { value: 'silex',   label: 'Silex' },
  { value: 'iode',    label: 'Iode' },
  { value: 'fume',    label: 'Fumé' },
  { value: 'mouille', label: 'Pierre mouillée' },
]

// ─── Structure Rosé — FraicheurBlock ─────────────────────────────────────────

export const VIVACITY = [
  { value: 'plate',  label: 'Plate' },
  { value: 'souple', label: 'Souple' },
  { value: 'fraiche',label: 'Fraîche' },
  { value: 'vive',   label: 'Très vive' },
]

// Sucrosité d'un blanc : du sec au liquoreux (perçue dès l'attaque)
export const SWEETNESS_WHITE = [
  { value: 'sec',       label: 'Sec' },
  { value: 'demisec',   label: 'Demi-sec' },
  { value: 'moelleux',  label: 'Moelleux' },
  { value: 'liquoreux', label: 'Liquoreux' },
]

// Sucrosité d'un rouge : presque toujours sec ; doux pour les vins mutés (Porto, Banyuls, Maury…)
export const SWEETNESS_RED = [
  { value: 'sec',   label: 'Sec' },
  { value: 'leger', label: 'Légèrement sucré' },
  { value: 'doux',  label: 'Doux' },
]

// Chaleur de l'alcool, en fin de bouche : un des meilleurs indices du climat
export const HEAT = [
  { value: 'legere',      label: 'Légère' },
  { value: 'equilibree',  label: 'Équilibrée' },
  { value: 'chaleureuse', label: 'Chaleureuse' },
  { value: 'brulante',    label: 'Brûlante' },
]

// Intensité de la mousse d'un pétillant
export const EFFERVESCENCE = [
  { value: 'perlant',   label: 'Perlant' },
  { value: 'petillant', label: 'Pétillant' },
  { value: 'mousseux',  label: 'Mousseux' },
]

// Un blanc tranquille peut garder un léger gaz (Muscadet sur lie, Vinho Verde, Gaillac perlé)
export const PERLANT = [{ value: 'perlant', label: 'Petit perlant' }]

export const PERCEIVED_SWEETNESS = [
  { value: 'sec',     label: 'Sec' },
  { value: 'leger',   label: 'Légèrement sucré' },
  { value: 'demisec', label: 'Demi-sec' },
  { value: 'sucre',   label: 'Sucré' },
]

export const LIGHT_STRUCTURE = [
  { value: 'aucune',  label: 'Aucune' },
  { value: 'legere',  label: 'Légère présence' },
  { value: 'presente',label: 'Présente' },
  { value: 'nette',   label: 'Nette' },
]

// ─── Structure Pétillant — EffervescenceBlock ─────────────────────────────────

export const BUBBLE_QUALITY = [
  { value: 'tres_fines', label: 'Très fines et persistantes' },
  { value: 'fines',      label: 'Fines' },
  { value: 'moyennes',   label: 'Moyennes' },
  { value: 'vives',      label: 'Vives et piquantes' },
  { value: 'grossieres', label: 'Grossières' },
]

export const PERCEIVED_DOSAGE = [
  { value: 'brut_nature', label: 'Brut nature' },
  { value: 'brut',        label: 'Brut' },
  { value: 'leger',       label: 'Légèrement sucré' },
  { value: 'demisec',     label: 'Demi-sec' },
  { value: 'doux',        label: 'Doux' },
]

export const SPARKLING_REGISTER = [
  { value: 'frais',    label: 'Fruit frais dominant' },
  { value: 'levure',   label: 'Levure/Brioche' },
  { value: 'mur',      label: 'Fruité mûr' },
  { value: 'oxydatif', label: 'Oxydatif' },
]

// ─── Structure Orange — PhenolicBlock ────────────────────────────────────────

export const PHENOLIC_INTENSITY = [
  { value: 'absente',      label: 'Absente' },
  { value: 'discrete',     label: 'Discrète' },
  { value: 'presente',     label: 'Présente' },
  { value: 'marquee',      label: 'Marquée' },
  { value: 'tres_marquee', label: 'Très marquée' },
]

export const PHENOLIC_TYPE = [
  { value: 'orange', label: "Peau d'orange" },
  { value: 'the',    label: 'Thé noir' },
  { value: 'sec',    label: 'Tanin sec' },
  { value: 'enrob',  label: 'Enrobant' },
]

export const BITTERNESS = [
  { value: 'absents',  label: 'Absents' },
  { value: 'fins',     label: 'Fins' },
  { value: 'presents', label: 'Présents' },
  { value: 'intenses', label: 'Intenses' },
]

export const BITTERNESS_TYPE = [
  { value: 'noix',   label: 'Noix' },
  { value: 'zeste',  label: "Zeste d'agrume" },
  { value: 'the',    label: 'Thé' },
  { value: 'amande', label: 'Amande sèche' },
]

export const OXIDATIVE_REGISTER = [
  { value: 'absent',   label: 'Absent' },
  { value: 'discret',  label: 'Discret' },
  { value: 'present',  label: 'Présent' },
  { value: 'dominant', label: 'Dominant' },
]

export const RESIDUAL_ACIDITY = [
  { value: 'absente',     label: 'Absente' },
  { value: 'discrete',    label: 'Discrète' },
  { value: 'perceptible', label: 'Perceptible' },
  { value: 'vive',        label: 'Encore vive' },
]

// ─── Partagés tous types ──────────────────────────────────────────────────────

export const BODY_3 = [
  { value: 'leger', label: 'Léger' },
  { value: 'moyen', label: 'Moyen' },
  { value: 'ample', label: 'Ample' },
]

export const FINISH_3 = [
  { value: 'courte',  label: 'Courte' },
  { value: 'moyenne', label: 'Moyenne' },
  { value: 'longue',  label: 'Longue' },
]

// ─── Options spécifiques (rouge : acidité en 3 niveaux · blanc : boisé) ──────

export const ACIDITY_RED = [
  { value: 'faible',  label: 'Faible' },
  { value: 'moyenne', label: 'Moyenne' },
  { value: 'fraiche', label: 'Fraîche' },
  { value: 'vive',    label: 'Vive' },
]

export const OAK = [
  { value: 'absent',   label: 'Absent' },
  { value: 'discret',  label: 'Discret' },
  { value: 'present',  label: 'Présent' },
  { value: 'dominant', label: 'Dominant' },
]

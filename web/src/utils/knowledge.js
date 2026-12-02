// Moteur de connaissances — ce que l'app sait déduire seule, sans clé d'API ni réseau
// (décision 2026-12-01-moteur-de-connaissances).
//   · d'une appellation : la région, le pays, la couleur et les cépages typiques ;
//   · du texte d'une étiquette (scanné avec le « Texte en direct » de l'iPhone, ou collé) :
//     l'appellation, le millésime, le producteur, le degré, le type, les cépages écrits.
// Tout ce qui sort d'ici est une tendance à vérifier (règle 9) : l'app ne remplit que les champs vides.
import { APPELLATION_LIST } from '../data/appellationList'
import { APPELLATION_PROFILES } from '../data/appellationProfiles'
import { REGION_GRAPES } from '../data/regionGrapes'
import { GRAPES, REGIONS as KNOWN_REGIONS, COUNTRIES as KNOWN_COUNTRIES } from '../data/wineKnowledge'
import { COUNTRIES as COUNTRY_LIST } from '../data/wineData'
import { KB, appellationNamed } from '../data/knowledgeBase'
import { nameKey } from './text'

// Forme de comparaison : sans accents ni casse, tirets et apostrophes changés en espaces
export const flat = nameKey

const APPELLATIONS = APPELLATION_LIST.map(a => {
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

// ─── Lecture du texte d'une étiquette ───────────────────────────────────────────
// Le texte vient du « Texte en direct » de l'iPhone (bien meilleur qu'un OCR maison sur une
// étiquette courbe) ou d'un copier-coller. On n'y cherche que ce qu'on sait reconnaître.

// Toutes les clés d'appellation, de la plus longue à la plus courte : « Saint-Émilion Grand Cru »
// doit gagner sur « Saint-Émilion », « Côtes du Rhône Villages » sur « Côtes du Rhône ».
const APPELLATION_KEYS = APPELLATIONS
  .flatMap(a => a.keys.map(key => ({ key, a })))
  .filter(({ key }) => key.length >= 4)
  .sort((x, y) => y.key.length - x.key.length)

// Mots trop courants pour signer une appellation à eux seuls quand ils sont noyés dans le texte
// (« Bourgogne » dans une adresse, « Champagne » dans « méthode champagne »…) : ils ne comptent
// que s'ils sont sur une ligne courte ou après le mot « appellation ».
const WEAK_ALONE = new Set(['bordeaux', 'bourgogne', 'alsace', 'champagne', 'beaujolais', 'macon', 'beaune', 'loupiac', 'cassis'])

const contains = (haystack, needle) => (' ' + haystack + ' ').includes(' ' + needle + ' ')

// Lettres que la lecture d'une photo confond souvent : les substituer coûte moins qu'une vraie faute
const LOOKALIKE = new Set(['uv', 'vu', 'cg', 'gc', 'ce', 'ec', 'il', 'li', 'lt', 'tl', 'ao', 'oa', 'nh', 'hn', 'rn', 'nr', 'mn', 'nm', 'oc', 'co', 'ij', 'ji', 'sp', 'ps', 'bh', 'hb', 'ft', 'tf', 'eo', 'oe', 'oq', 'qo', 'kx', 'xk', 'vy', 'yv'])
const subCost = (x, y) => (x === y ? 0 : LOOKALIKE.has(x + y) ? 0.4 : 1)

// Distance d'édition pondérée (fautes de lecture dans la mention « Appellation … Contrôlée » ou sur une ligne)
function distance(a, b) {
  if (Math.abs(a.length - b.length) > 3) return 99
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + subCost(a[i - 1], b[j - 1]))
      prev = tmp
    }
  }
  return row[b.length]
}

// Mots qui ne signent rien à eux seuls : on cherche les mots propres à une appellation
const COMMON_WORDS = new Set(['cotes', 'coteaux', 'grand', 'grands', 'premier', 'villages', 'saint', 'sainte',
  'superieur', 'superieure', 'rouge', 'blanc', 'blancs', 'classe', 'classico', 'origine', 'vins', 'pays', 'haut', 'hautes',
  'loire', 'rhone', 'france', 'bordeaux', 'bourgogne', 'champagne', 'alsace', 'chateau', 'domaine', 'clos', 'vieilles', 'sables', 'francs',
  // mots de tous les jours, prénoms et cépages, qu'on lit dans les textes d'une contre-étiquette
  'entre', 'amour', 'beaute', 'canon', 'croix', 'maine', 'paradis', 'passe', 'petit', 'plant', 'quarts', 'terre',
  'terrasses', 'rosette', 'vallee', 'moulin', 'grains', 'salon', 'etoile', 'haute', 'landes', 'cassis', 'muscat',
  'gamay', 'aligote', 'clairette', 'roussette', 'nicolas', 'denis', 'georges', 'joseph', 'julien', 'desert',
  'orientales', 'atlantiques', 'catalanes', 'mediterranee'])
const SIGNATURE_WORDS = (() => {
  const index = new Map() // mot → appellations qui le portent
  for (const { key, a } of APPELLATION_KEYS) {
    for (const w of key.split(' ')) {
      if (w.length < 5 || COMMON_WORDS.has(w)) continue
      if (!index.has(w)) index.set(w, new Set())
      index.get(w).add(a)
    }
  }
  return index
})()

function appellationBySignature(all) {
  const words = [...new Set(all.replace(/[^a-z ]/g, ' ').split(/\s+/).filter(w => w.length >= 5))]
  const found = new Map() // appellation → mots propres reconnus
  for (const [sig, apps] of SIGNATURE_WORDS) {
    // écorché d'une lettre seulement pour un mot long : « classé » n'est pas « Clessé », « France » pas « Francs »
    const ok = words.some(w => w === sig || (sig.length >= 7 && Math.abs(w.length - sig.length) <= 1 && distance(w, sig) <= 1))
    if (!ok) continue
    for (const a of apps) found.set(a, [...(found.get(a) ?? []), sig])
  }
  if (!found.size) return null
  // Une seule appellation doit ressortir : soit tous ses mots propres sont là, soit un mot qui n'est qu'à elle
  const scored = [...found].map(([a, sigs]) => {
    const own = [...new Set(a.keys.flatMap(k => k.split(' ')).filter(w => SIGNATURE_WORDS.has(w)))]
    const unique = sigs.some(w => SIGNATURE_WORDS.get(w).size === 1)
    return { a, n: sigs.length, complete: sigs.length >= own.length, unique }
  }).filter(x => x.complete || x.unique)
    .sort((x, y) => y.n - x.n || Number(y.complete) - Number(x.complete))
  if (!scored.length) return null
  if (scored.length > 1 && scored[1].n === scored[0].n && scored[1].complete === scored[0].complete) return null
  return scored[0].a
}

function detectAppellation(lines) {
  const all = flat(lines.join(' '))
  // 1. La mention légale : « Appellation Pauillac Contrôlée », « Appellation d'Origine Protégée … »
  // (« appelation », « controlée »… : on tolère les fautes de lecture courantes)
  const legal = all.match(/appell?ation (?:d origine )?(.+?) (?:controll?ee|protegee)/)
  if (legal) {
    const words = legal[1].replace(/^(d origine|controlee|protegee) /, '').trim()
    const exact = APPELLATION_KEYS.find(({ key }) => contains(words, key))
    if (exact) return exact.a
    // petite faute de lecture : l'appellation la plus proche, si elle l'est vraiment
    let best = null
    for (const { key, a } of APPELLATION_KEYS) {
      const d = distance(words, key)
      if (d <= Math.max(1, Math.floor(key.length / 8)) && (!best || d < best.d)) best = { d, a }
    }
    if (best) return best.a
  }
  // 2. « de l'appellation Bordeaux », « AOC Pauillac », « AOP Sancerre », « Pauillac AOC » : ce qui suit
  //    (ou précède) la mention, même sans « contrôlée ». L'appellation la plus longue qui colle.
  for (const m of all.matchAll(/\b(?:appell?ation|aoc|aop|igp|igt|docg?|doca|dop|dac)\s+(.{3,60})/g)) {
    const after = m[1]
    const hit = APPELLATION_KEYS.find(({ key }) => after.startsWith(key + ' ') || after === key)
    if (hit) return hit.a
  }
  for (const m of all.matchAll(/(.{3,60})\s+(?:aoc|aop|igp|igt|docg?|doca|dop|dac)\b/g)) {
    const before = m[1]
    const hit = APPELLATION_KEYS.find(({ key }) => before.endsWith(' ' + key) || before === key)
    if (hit) return hit.a
  }
  // 3. Une ligne qui est le nom d'une appellation, éventuellement suivi de peu (« Mercurey 2019 »,
  //    « Bordeaux rouge ») : sur une étiquette, l'appellation a souvent sa propre ligne.
  //    D'abord deux lignes qui se suivent et forment ensemble un nom (« Vin de Corse » / « Coteaux du Cap Corse »).
  for (let i = 0; i + 1 < lines.length; i++) {
    const l = flat(lines[i] + ' ' + lines[i + 1])
    const hit = APPELLATION_KEYS.find(({ key }) => l === key || (l.startsWith(key + ' ') && l.length - key.length <= 9))
    if (hit && hit.key.length > flat(lines[i]).length + 1 && hit.key.length > flat(lines[i + 1]).length + 1) return hit.a
  }
  for (const line of lines) {
    const l = flat(line)
    const hit = APPELLATION_KEYS.find(({ key }) => l === key || (l.startsWith(key + ' ') && l.length - key.length <= 9))
    if (hit) return hit.a
  }
  // 4. Une ligne qui est, à quelques lettres près, un nom d'appellation : la lecture d'une photo
  //    écorche souvent les lettres (« SauiLLAG » pour PAUILLAC). Le vocabulaire est fermé (299 noms),
  //    donc on garde le nom le plus proche s'il l'est nettement plus que les autres.
  for (const line of lines) {
    // chiffres pris pour des lettres (« P0MER0L ») ; le reste qui n'est pas une lettre disparaît
    const l = flat(line).replace(/0/g, 'o').replace(/1/g, 'l').replace(/5/g, 's').replace(/8/g, 'b')
      .replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim()
    if (l.length < 5) continue
    let best = null
    let second = 99 // distance du plus proche nom d'une AUTRE appellation (alias et doublons ignorés)
    for (const { key, a } of APPELLATION_KEYS) {
      if (Math.abs(key.length - l.length) > 2) continue
      const d = distance(l, key)
      if (!best || d < best.d) {
        if (best && best.a !== a) second = Math.min(second, best.d)
        best = { d, a, key }
      } else if (a !== best.a) second = Math.min(second, d)
    }
    // Les mots de tête partagés (« Saint », « Côtes du ») ne prouvent rien : le taux de fautes se mesure
    // sur ce qui reste (« Saint Martin » n'est pas « Saint-Aubin »)
    let rest = l.length
    if (best) {
      const lw = l.split(' ')
      const kw = best.key.split(' ')
      let i = 0
      while (i < lw.length - 1 && lw[i] === kw[i]) i++
      rest = lw.slice(i).join(' ').length
    }
    // jusqu'à 25 % de fautes (les confusions typiques comptent moins), à condition que la 2ᵉ appellation
    // la plus proche soit nettement plus loin : dans le doute, on ne devine pas
    if (best && best.d <= rest * 0.25 && second - best.d >= 0.8) return best.a
  }
  // 5. Ailleurs dans le texte : l'appellation la plus longue citée
  for (const { key, a } of APPELLATION_KEYS) {
    if (!contains(all, key)) continue
    if (!WEAK_ALONE.has(key)) return a
    // nom très courant : seulement s'il occupe presque toute une ligne
    if (lines.some(line => { const l = flat(line); return contains(l, key) && l.length <= key.length + 12 })) return a
  }
  // 5 bis. Un mot qui n'appartient qu'à une appellation (« Guilhem », « Calvi », « Castillon »), lu même
  //    écorché ou coupé (« T GUILHEM LE DÉÉ ») : la lecture d'une photo rate souvent le début d'une ligne.
  const bySignature = appellationBySignature(all)
  if (bySignature) return bySignature
  // 6. En dernier recours, un nom très courant cité dans une phrase (« Grand vin de Bordeaux »)
  for (const { key, a } of APPELLATION_KEYS) {
    if (WEAK_ALONE.has(key) && key !== 'cassis' && contains(all, key)) return a // « notes de cassis » n'est pas une appellation
  }
  return null
}

function detectVintage(text) {
  const year = new Date().getFullYear()
  // (pas de « lookbehind » : il n'existe pas sur les iPhone un peu anciens)
  const candidates = [...text.matchAll(/(^|[^\d.,])(19[5-9]\d|20[0-4]\d)(?![\d.,]|\s?(?:ml|cl|l\b|€|%))/gi)]
    .map(m => ({ y: Number(m[2]), i: m.index + m[1].length }))
    .filter(c => c.y <= year)
  if (!candidates.length) return ''
  // Si « millésime » est écrit, l'année la plus proche de ce mot ; sinon la plus fréquente, puis la plus récente
  const label = text.search(/mill[ée]sime|vintage/i)
  if (label >= 0) return String(candidates.sort((a, b) => Math.abs(a.i - label) - Math.abs(b.i - label))[0].y)
  const counts = {}
  candidates.forEach(c => { counts[c.y] = (counts[c.y] ?? 0) + 1 })
  return String(Object.keys(counts).sort((a, b) => counts[b] - counts[a] || b - a)[0])
}

function detectAbv(text) {
  const m = text.match(/(\d{1,2}(?:[.,]\d{1,2})?)\s*%\s*(?:vol|alc|\b)/i)
  if (!m) return ''
  const value = Number(m[1].replace(',', '.'))
  return value >= 5 && value <= 23 ? m[1].replace('.', ',') : ''
}

const PRODUCER_WORDS = /^(ch[aâ]teau|domaine|dom\.|clos|maison|mas|cave|caves|cellier|vignobles|famille|bodega|weingut|tenuta|cantina|quinta)\b/i

// Producteurs connus de la base (producteurs.yaml) : reconnus même sans « Château » ou « Domaine »
const KNOWN_PRODUCERS = KB.producteurs
  // « Château Pontet-Canet » se reconnaît aussi à « Pontet-Canet » seul
  .flatMap(p => [p.nom, ...(p.alias ?? [])].flatMap(name => [name, name.replace(PRODUCER_WORDS, '').trim()]).map(name => ({ key: flat(name), p })))
  .filter(x => x.key.length >= 4)
  .sort((x, y) => y.key.length - x.key.length)
function knownProducer(all) {
  return KNOWN_PRODUCERS.find(({ key }) => contains(all, key))?.p ?? null
}

// Le producteur : parmi toutes les lignes candidates (une photo est souvent lue plusieurs fois, plus ou
// moins bien), la plus propre et la plus complète — « Château Pontet-Canet » plutôt que « Château Ntet-Can ».
function detectProducer(lines) {
  const candidates = []
  const clean = (text) => text.replace(/[^\p{L}' -]/gu, ' ').replace(/\s+/g, ' ').trim()
  for (const [index, raw] of lines.entries()) {
    // « Mis en bouteille au château / par X » donne souvent le nom exact (il faut un nom après « château »)
    const m = raw.match(/mis(?:e)? en bouteilles? (?:au|à la|a la|par|pour)\s+(.+)/i)
    if (m && PRODUCER_WORDS.test(m[1].trim()) && m[1].trim().split(/\s+/).length >= 2) candidates.push(clean(m[1]))
    if (!PRODUCER_WORDS.test(raw.trim()) || /\d/.test(raw) || raw.trim().split(/\s+/).length > 7) continue
    let line = clean(raw)
    // « Château » seul sur sa ligne : le nom est sur la ligne suivante (fréquent sur les étiquettes)
    if (line.split(' ').length === 1 && lines[index + 1] && !/\d/.test(lines[index + 1])) line = `${line} ${clean(lines[index + 1])}`
    candidates.push(line)
  }
  // Un vrai nom : le mot-titre suivi d'au moins un mot de 3 lettres, sans bruit de lecture
  const quality = (c) => {
    const words = c.split(' ').filter(w => /^\p{L}[\p{L}'-]*$/u.test(w))
    if (words.length < 2 || !words.slice(1).some(w => w.length >= 3)) return -1
    const noise = c.split(' ').length - words.length
    return words.join('').length - 5 * noise
  }
  const best = candidates.map(c => ({ c, q: quality(c) })).filter(x => x.q > 0).sort((a, b) => b.q - a.q)[0]
  return best ? tidy(best.c) : ''
}

// Nettoie une ligne d'étiquette : espaces, et casse lisible si tout est en majuscules
function tidy(line) {
  const clean = line.replace(/\s+/g, ' ').replace(/[,;:.]+$/, '').trim()
  if (clean !== clean.toUpperCase()) return clean
  return clean.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (_, sep, ch) => sep + ch.toUpperCase())
    .replace(/\b(De|Du|Des|La|Le|Les|Et|En|Sur|Au|Aux)\b/g, w => w.toLowerCase())
}

function detectType(all) {
  if (/\b(cremant|champagne|mousseux|petillant|methode traditionnelle|brut nature|extra brut|brut)\b/.test(all)) return 'petillant'
  if (/\brose\b/.test(all)) return 'rose'
  if (/\bclairet\b/.test(all)) return 'clairet'
  if (/\bblanc\b/.test(all) && !/\bsauvignon blanc\b|\bchenin blanc\b|\bblanc de\b/.test(all)) return 'blanc'
  if (/\brouge\b/.test(all)) return 'rouge'
  return null
}

// Cépages écrits sur l'étiquette (fréquent en Alsace, en IGP, à l'étranger)
const GRAPE_NAMES = [...new Set([
  ...GRAPES.map(g => g.name),
  ...Object.values(APPELLATION_PROFILES).flatMap(p => Object.values(p.grapes).flat()),
  ...Object.values(REGION_GRAPES).flatMap(r => Object.values(r).flatMap(e => e.grapes)),
])]
// Les autres noms d'un cépage (Vermentinu, Primitivo, Garnacha…) se lisent aussi sur l'étiquette, et la fiche
// garde le nom tel qu'il y est écrit : l'utilisateur retrouve sa bouteille ; le moteur, lui, sait que
// Primitivo et Zinfandel sont le même raisin. [clé, nom de la base, nom écrit]
const GRAPE_ALIASES = [
  ...KB.cepages.flatMap(g => (g.synonymes ?? []).map(s => [flat(s), g.nom, s])),
  ['shiraz', 'Syrah', 'Shiraz'], ['rolle', 'Vermentino', 'Rolle'], ['cot', 'Malbec', 'Côt'],
  ['sauvignon', 'Sauvignon Blanc', 'Sauvignon Blanc'], ['chenin', 'Chenin Blanc', 'Chenin Blanc'], ['meunier', 'Pinot Meunier', 'Pinot Meunier'],
  ['melon', 'Melon de Bourgogne', 'Melon de Bourgogne'], ['grenache noir', 'Grenache', 'Grenache'],
]
const GRAPE_KEYS = [
  ...GRAPE_NAMES.map(name => ({ key: flat(name), name, written: name })),
  ...GRAPE_ALIASES.map(([key, name, written]) => ({ key, name, written })),
].filter(({ key }) => key.length >= 4).sort((x, y) => y.key.length - x.key.length)

// [{ name : nom de la base, written : nom écrit sur l'étiquette }], un par cépage
function detectGrapes(all) {
  let rest = ' ' + all + ' '
  const found = []
  for (const { key, name, written } of GRAPE_KEYS) {
    if (!rest.includes(' ' + key + ' ')) continue
    rest = rest.replaceAll(' ' + key + ' ', ' ')
    if (!found.some(g => g.name === name)) found.push({ name, written })
  }
  return found
}

// Couleur d'un cépage : d'après la base de cépages, sinon d'après les appellations qui le citent
const GRAPE_COLOR = new Map()
Object.values(APPELLATION_PROFILES).forEach(p => {
  for (const color of ['rouge', 'blanc']) (p.grapes[color] ?? []).forEach(g => GRAPE_COLOR.set(g, color))
})
GRAPES.forEach(g => GRAPE_COLOR.set(g.name, g.color))

// Type déduit des cépages lus, quand ils sont tous de la même couleur (« Riesling » → blanc)
function typeFromGrapes(grapes) {
  const colors = new Set(grapes.map(g => GRAPE_COLOR.get(g)).filter(Boolean))
  return colors.size === 1 && grapes.every(g => GRAPE_COLOR.has(g)) ? [...colors][0] : null
}

// Lit le texte brut d'une étiquette. Renvoie les champs reconnus (seulement ceux-là).
export function parseLabelText(text) {
  const lines = String(text ?? '').split(/\r?\n/).map(l => l.trim()).filter(Boolean)
  if (!lines.length) return {}
  const all = flat(lines.join(' '))
  const found = {}
  // « Vin de France » écrit sur l'étiquette : la bouteille n'a pas d'appellation, et un nom de lieu
  // dans la cuvée (« Cornas », « Côte Rôtie ») n'en est pas une. Seule une vraie mention légale
  // (« Appellation … Contrôlée ») l'emporterait. Le producteur ne donne pas non plus son appellation.
  const outside = /\bvin de (?:france|table)\b/.test(all) && !/appell?ation (?:d origine )?.+? (?:controll?ee|protegee)/.test(all)
  const app = outside ? findAppellation('Vin de France') : detectAppellation(lines)
  if (app) found.appellation = app.name
  const vintage = detectVintage(lines.join(' '))
  if (vintage) found.vintage = vintage
  const abv = detectAbv(lines.join(' '))
  if (abv) found.abv = abv
  const known = knownProducer(all)
  const producer = known?.nom ?? detectProducer(lines)
  if (producer) found.producer = producer
  // Un producteur connu qui ne fait qu'une appellation la donne, si l'étiquette ne l'a pas laissé lire
  if (!found.appellation && !outside && known?.appellations?.length === 1) found.appellation = known.appellations[0]
  const type = detectType(all)
  if (type) found.type = type
  const grapes = detectGrapes(all)
  if (grapes.length) found.grapes = grapes.map(g => g.written)
  if (!found.type && grapes.length) {
    const fromGrapes = typeFromGrapes(grapes.map(g => g.name))
    if (fromGrapes) found.type = fromGrapes
  }
  return found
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

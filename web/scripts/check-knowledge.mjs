#!/usr/bin/env node
// Vérifie la base de connaissances (web/knowledge/*.yaml) avant qu'elle n'arrive dans l'app.
//   npm run check:knowledge
// Erreurs (✘) : l'app ne pourrait pas utiliser l'entrée → la construction est arrêtée.
// Avertissements (⚠) : à regarder, mais rien n'est bloqué (ex. un cépage local pas encore décrit).
// Les messages s'adressent aux œnologues qui écrivent la base : nom du fichier, de l'entrée, et quoi faire.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import YAML from 'yaml'
import { knowledgeFiles } from './knowledge-dir.mjs'
import { AROMA_FAMILIES_BY_TYPE, COUNTRIES as COUNTRY_CHOICES } from '../src/data/wineData.js'
// Le vocabulaire du formulaire et le moteur de pistes (lancé avec scripts/register-loader.mjs)
const { WINE_COLORS, FREQUENCIES, SHARES, COMMONNESS, observableOf, optionOf, OBSERVABLES } = await import('../src/data/vocabulary.js')

const DIR = fileURLToPath(new URL('../knowledge/', import.meta.url))
const errors = []
const warnings = []
const err = (file, entry, msg) => errors.push(`✘ ${file} › ${entry} : ${msg}`)
const warn = (file, entry, msg) => warnings.push(`⚠ ${file} › ${entry} : ${msg}`)
// Cépages cités (régions, appellations) mais pas encore décrits dans cepages.yaml : une liste de travail
const undescribed = new Map()
const cite = (grape, where) => {
  const list = undescribed.get(grape) ?? []
  list.push(where)
  undescribed.set(grape, list)
}

// ── Lecture ──
const base = {}
for (const file of readdirSync(DIR).filter(f => f.endsWith('.yaml'))) {
  try {
    const doc = YAML.parse(readFileSync(DIR + file, 'utf8'), { prettyErrors: true, uniqueKeys: true })
    // un fichier encore vide (seulement des commentaires) est permis
    if (doc != null && !Array.isArray(doc)) err(file, '(fichier)', 'le fichier doit être une liste d\'entrées commençant chacune par « - »')
    base[file.replace('.yaml', '')] = Array.isArray(doc) ? doc : []
  } catch (e) {
    err(file, '(syntaxe)', `${e.message.split('\n')[0]} — vérifie l'indentation (2 espaces). Un texte qui contient « : » doit s'écrire sur la ligne suivante, après « >- » (voir README)`)
    base[file.replace('.yaml', '')] = []
  }
}
// Les tests de la base : knowledge/tests/ (cas de dégustation, cas d'étiquettes ; references/ plus bas)
const TEST_DIR = DIR + 'tests/'
for (const file of ['cas.yaml', 'cas-etiquettes.yaml']) {
  try {
    const doc = YAML.parse(readFileSync(TEST_DIR + file, 'utf8'), { prettyErrors: true, uniqueKeys: true })
    base[file.replace('.yaml', '')] = Array.isArray(doc) ? doc : []
  } catch (e) { err('tests/' + file, '(syntaxe)', e.message.split('\n')[0]); base[file.replace('.yaml', '')] = [] }
}

// Les appellations : un fichier par région française et par pays (knowledge/appellations/)
const APP_FILE = new Map()  // entrée → son fichier, pour les messages
base.appellations = knowledgeFiles(DIR + 'appellations').flatMap(path => {
  const file = path.slice(DIR.length)
  try {
    const doc = YAML.parse(readFileSync(path, 'utf8'), { prettyErrors: true, uniqueKeys: true })
    if (doc != null && !Array.isArray(doc)) err(file, '(fichier)', 'le fichier doit être une liste d\'entrées commençant chacune par « - »')
    const list = Array.isArray(doc) ? doc : []
    list.forEach(a => APP_FILE.set(a, file))
    return list
  } catch (e) {
    err(file, '(syntaxe)', `${e.message.split('\n')[0]} — vérifie l'indentation (2 espaces). Un texte qui contient « : » doit s'écrire sur la ligne suivante, après « >- » (voir README)`)
    return []
  }
})
const { cepages = [], regions = [], pays = [], appellations = [], styles = [], aromes = [], climats = [],
  assemblages = [], sols = [], millesimes = [], producteurs = [], cas = [] } = base

// ── Outils ──
const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[-'’\s]+/g, ' ').trim()
const isText = (v) => typeof v === 'string' && v.trim().length > 0
const isList = (v) => Array.isArray(v) && v.every(isText)
const oneToFive = (v) => Number.isInteger(v) && v >= 1 && v <= 5
function unique(file, items, key, label) {
  const seen = new Map()
  for (const it of items) {
    const k = norm(it?.[key])
    if (!k) continue
    if (seen.has(k)) err(file, it[key], `${label} en double (déjà défini plus haut) : fusionne les deux entrées`)
    seen.set(k, it)
  }
  return seen
}
// statut : « à relire » (écrit par l'IA ou un contributeur, pas encore validé) ou « relu » (validé par un œnologue)
const STATUSES = ['à relire', 'relu']
function allowedKeys(file, entry, item, keys) {
  if (item?.statut != null && !STATUSES.includes(item.statut)) err(file, entry, `statut : « à relire » ou « relu »`)
  for (const k of Object.keys(item ?? {})) {
    if (k === 'statut') continue
    if (!keys.includes(k)) warn(file, entry, `champ « ${k} » inconnu, il sera ignoré (champs possibles : ${keys.join(', ')})`)
  }
}

// Fréquence d'une piste (très courante… rare), part d'un cépage (majoritaire… rare), signature
const COMMON_WORDS = Object.keys(COMMONNESS)
function checkCommonness(file, entry, value) {
  if (value != null && !COMMON_WORDS.includes(value)) err(file, entry, `frequence doit être : ${COMMON_WORDS.join(', ')}`)
}
// Signature : { champ: fréquence } ou { champ: { valeur: fréquence } }, avec les mots du formulaire
function checkSignature(file, entry, color, signature) {
  if (signature == null) return
  if (typeof signature !== 'object' || Array.isArray(signature)) return err(file, entry, 'signature : une liste « champ: { valeur: fréquence } »')
  const fields = (OBSERVABLES[color] ?? []).map(f => f.cle)
  for (const [cle, spec] of Object.entries(signature)) {
    const field = observableOf(color, cle)
    if (!field) { err(file, entry, `signature (${color}) : champ « ${cle} » inconnu pour ce type de vin (possibles : ${fields.join(', ')})`); continue }
    if (typeof spec === 'string') {
      if (!FREQUENCIES[spec]) err(file, entry, `signature › ${cle} : « ${spec} » n'est pas une fréquence (${Object.keys(FREQUENCIES).join(', ')})`)
      continue
    }
    for (const [value, word] of Object.entries(spec ?? {})) {
      if (!optionOf(field, value)) err(file, entry, `signature › ${cle} : « ${value} » n'existe pas dans le formulaire (possibles : ${field.options.map(o => o.label).join(', ')})`)
      if (FREQUENCIES[word] == null) err(file, entry, `signature › ${cle} › ${value} : « ${word} » n'est pas une fréquence (${Object.keys(FREQUENCIES).join(', ')})`)
    }
  }
}
// Entrée par couleur : liste, { cépage: part } ou { cepages, signature, frequence, petit_cours }
function checkColorEntry(file, entry, color, e, onGrape) {
  if (!WINE_COLORS.includes(color)) return err(file, entry, `couleur « ${color} » : possibles ${WINE_COLORS.join(', ')}`)
  const wrapped = e && !Array.isArray(e) && typeof e === 'object' && ('cepages' in e || 'signature' in e || 'petit_cours' in e || 'frequence' in e)
  const raw = wrapped ? e.cepages : e
  const names = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? Object.keys(raw) : []
  if (!names.length) err(file, `${entry} › ${color}`, 'aucun cépage : la liste des cépages typiques, ex. [Merlot, Cabernet Franc] ou { Merlot: majoritaire }')
  if (raw && !Array.isArray(raw) && typeof raw === 'object') {
    for (const [g, share] of Object.entries(raw)) if (SHARES[share] == null) err(file, `${entry} › ${color}`, `part de « ${g} » : ${Object.keys(SHARES).join(', ')}`)
  }
  names.forEach(g => onGrape?.(g))
  if (wrapped) {
    checkSignature(file, `${entry} › ${color}`, color, e.signature)
    checkCommonness(file, `${entry} › ${color}`, e.frequence)
    // sucre de cette couleur, d'après les produits officiels (INAO) : sec, doux, ou les deux
    if (e.sucre != null && !['sec', 'doux', 'sec_et_doux'].includes(e.sucre)) err(file, `${entry} › ${color}`, 'sucre : sec, doux ou sec_et_doux')
    // vins de cépage : une signature par cépage, pour des cépages de cette couleur
    for (const [g, sig] of Object.entries(e.par_cepage ?? {})) {
      if (!names.some(n => norm(n) === norm(g))) err(file, `${entry} › ${color}`, `par_cepage : « ${g} » n'est pas dans les cépages de cette couleur`)
      checkSignature(file, `${entry} › ${color} › ${g}`, color, sig)
    }
  }
  return wrapped ? e : null
}

// ── Référentiels ──
const CLIMATES = climats.map(c => c.cle)
const STYLE_KEYS = styles.map(s => s.cle)
const regionNames = unique('regions.yaml', regions, 'nom', 'région')
const countryNames = unique('pays.yaml', pays, 'nom', 'pays')
const grapeNames = unique('cepages.yaml', cepages, 'nom', 'cépage')
for (const c of cepages) for (const s of c?.synonymes ?? []) grapeNames.set(norm(s), c)
const KNOWN_COUNTRIES = new Set([...countryNames.keys(), ...COUNTRY_CHOICES.map(norm)])

// ── climats.yaml ──
for (const c of climats) {
  if (!['frais', 'tempere', 'chaud'].includes(c?.cle)) err('climats.yaml', c?.cle ?? '?', 'cle doit être frais, tempere ou chaud')
  if (!isText(c?.indice)) err('climats.yaml', c?.cle ?? '?', 'indice manquant (la phrase lue par les invités)')
}

// ── styles.yaml ──
unique('styles.yaml', styles, 'cle', 'style')
for (const s of styles) {
  const name = s?.cle ?? '?'
  if (!/^(rouge|blanc)-[a-z]+$/.test(s?.cle ?? '')) err('styles.yaml', name, 'cle doit commencer par « rouge- » ou « blanc- » (ex. rouge-leger)')
  if (!isText(s?.nom)) err('styles.yaml', name, 'nom manquant (ex. « Léger et fruité »)')
  if (!isText(s?.indice)) err('styles.yaml', name, 'indice manquant (ex. « un cépage qui donne des rouges… »)')
}

// ── aromes.yaml ──
const FAMILIES = new Set([...AROMA_FAMILIES_BY_TYPE.rouge, ...AROMA_FAMILIES_BY_TYPE.blanc])
unique('aromes.yaml', aromes, 'famille', 'famille')
for (const a of aromes) {
  if (!FAMILIES.has(a?.famille)) err('aromes.yaml', a?.famille ?? '?', `famille inconnue de la roue des arômes (possibles : ${[...FAMILIES].join(', ')})`)
  if (!isList(a?.precis) || !a.precis.length) err('aromes.yaml', a?.famille ?? '?', 'precis doit être une liste d\'arômes, ex. [Cassis, Mûre]')
  for (const k of ['seulement_rouge', 'seulement_blanc']) for (const p of a?.[k] ?? []) if (!(a?.precis ?? []).includes(p)) err('aromes.yaml', a?.famille ?? '?', `${k} : « ${p} » n'est pas dans precis`)
}

// Arômes précis qu'on peut cocher dans le formulaire (aromes.yaml) : une fiche cépage ne cite que ceux-là,
// sinon le moteur ne pourrait jamais les rapprocher d'une dégustation
const PRECISE = new Set(aromes.flatMap(a => a?.precis ?? []))

// ── cepages.yaml ──
const GRAPE_KEYS = ['nom', 'synonymes', 'couleur', 'style', 'robe', 'tanins', 'corps', 'acidite', 'familles', 'aromes', 'confusions', 'regions', 'etranger', 'a_propos', 'frequence', 'signature', 'signatures', 'ecart_assume', 'doute', 'sources']
for (const c of cepages) {
  const name = c?.nom ?? '?'
  const f = 'cepages.yaml'
  allowedKeys(f, name, c, GRAPE_KEYS)
  if (!isText(c?.nom)) err(f, name, 'nom manquant')
  if (!['rouge', 'blanc'].includes(c?.couleur)) err(f, name, 'couleur doit être rouge ou blanc')
  if (!STYLE_KEYS.includes(c?.style)) err(f, name, `style inconnu (possibles : ${STYLE_KEYS.join(', ')})`)
  else if (c.couleur && !c.style.startsWith(c.couleur)) err(f, name, `le style « ${c.style} » ne correspond pas à la couleur ${c.couleur}`)
  if (c?.couleur === 'rouge') {
    if (!oneToFive(c.tanins)) err(f, name, 'tanins : une note de 1 (très discrets) à 5 (très marqués)')
    if (!['clair', 'moyen', 'profond'].includes(c.robe)) warn(f, name, 'robe : clair, moyen ou profond — utile pour guider à partir de la couleur du vin')
  } else if (c?.tanins != null) warn(f, name, 'tanins : sans objet pour un blanc, champ ignoré')
  if (!oneToFive(c?.corps)) err(f, name, 'corps : une note de 1 (très léger) à 5 (très ample)')
  if (!oneToFive(c?.acidite)) err(f, name, 'acidite : une note de 1 (très faible) à 5 (très vive)')
  const families = AROMA_FAMILIES_BY_TYPE[c?.couleur] ?? []
  for (const fam of c?.familles ?? []) if (!families.includes(fam)) err(f, name, `famille « ${fam} » absente de la roue des ${c.couleur}s (possibles : ${families.join(', ')})`)
  if (!c?.familles?.length) warn(f, name, 'aucune famille d\'arômes : le raisonnement ne pourra pas s\'appuyer sur le nez')
  if (!isList(c?.aromes ?? [])) err(f, name, 'aromes doit être une liste, ex. [Cassis, Cèdre]')
  for (const other of c?.confusions ?? []) if (!grapeNames.has(norm(other))) err(f, name, `confusion « ${other} » : ce cépage n'est pas décrit dans cepages.yaml (ajoute-le ou retire-le)`)
  for (const a of c?.aromes ?? []) if (!PRECISE.has(a)) err(f, name, `arôme « ${a} » : il n'est pas dans aromes.yaml, le dégustateur ne peut pas le cocher (ajoute-le à sa famille ou choisis un arôme de la liste)`)
  for (const r of c?.regions ?? []) if (!regionNames.has(norm(r))) err(f, name, `région « ${r} » inconnue de regions.yaml`)
  for (const p of c?.etranger ?? []) if (!KNOWN_COUNTRIES.has(norm(p))) warn(f, name, `pays « ${p} » inconnu de pays.yaml : il ne sera pas proposé comme origine`)
  if (!isText(c?.a_propos)) err(f, name, 'a_propos manquant (2 ou 3 phrases pour la fiche cépage)')
  checkCommonness(f, name, c?.frequence)
  checkSignature(f, name, c?.couleur, c?.signature)
  for (const [color, sig] of Object.entries(c?.signatures ?? {})) checkSignature(f, name, color, sig)
}

// ── regions.yaml ──
const REGION_COLORS = ['rouge', 'blanc', 'rose', 'petillant']
for (const r of regions) {
  const name = r?.nom ?? '?'
  const f = 'regions.yaml'
  allowedKeys(f, name, r, ['nom', 'climat', 'voisines', 'a_propos', 'par_couleur', 'frequence', 'doute', 'sources'])
  if (!CLIMATES.includes(r?.climat)) err(f, name, `climat doit être ${CLIMATES.join(', ')}`)
  for (const v of r?.voisines ?? []) if (!regionNames.has(norm(v))) err(f, name, `voisine « ${v} » inconnue de regions.yaml`)
  if (!isText(r?.a_propos)) warn(f, name, 'a_propos manquant (une phrase sur la région)')
  checkCommonness(f, name, r?.frequence)
  for (const [color, e] of Object.entries(r?.par_couleur ?? {})) {
    const wrapped = checkColorEntry(f, name, color, e, g => { if (!grapeNames.has(norm(g))) cite(g, name) })
    if (!isText(wrapped?.petit_cours)) err(f, `${name} › ${color}`, 'petit_cours manquant (2 ou 3 phrases pour le Débutant)')
  }
}

// ── pays.yaml ──
for (const p of pays) {
  const name = p?.nom ?? '?'
  if (!CLIMATES.includes(p?.climat)) err('pays.yaml', name, `climat doit être ${CLIMATES.join(', ')}`)
  for (const v of p?.voisins ?? []) if (!countryNames.has(norm(v))) warn('pays.yaml', name, `voisin « ${v} » inconnu de pays.yaml`)
  checkCommonness('pays.yaml', name, p?.frequence)
  allowedKeys('pays.yaml', name, p, Object.keys(p ?? {}).filter(k => k !== 'doute' && k !== 'sources').concat(['doute', 'sources']))
  for (const [color, e] of Object.entries(p?.par_couleur ?? {})) checkColorEntry('pays.yaml', name, color, e, g => { if (!grapeNames.has(norm(g))) cite(g, name) })
}

// ── appellations/ (un fichier par région et par pays) ──
const APP_KEYS = ['id', 'nom', 'type', 'region', 'pays', 'alias', 'alias_faibles', 'couleurs', 'doux', 'frequence', 'sols', 'a_propos', 'climat', 'doute', 'sources', 'inao', 'volume_hl']
// Mentions officielles : France (AOC, AOP, IGP), Italie (DOCG, DOC, IGT), Espagne (DOCa, DOQ, DO), Portugal (DOC),
// Allemagne et Autriche (Qualitätswein, DAC), États-Unis (AVA), Afrique du Sud (WO), Australie et autres (GI)
const APP_TYPES = ['AOC', 'AOP', 'IGP', 'DOCG', 'DOC', 'IGT', 'DOCa', 'DOQ', 'DO', 'Qualitätswein', 'DAC', 'AVA', 'WO', 'GI', 'VSIG']
const SOIL_KEYS = sols.map(x => x.cle)
const APP_COLORS = ['rouge', 'blanc', 'rose', 'petillant']
unique('appellations/', appellations, 'id', 'identifiant')
unique('appellations/', appellations, 'nom', 'nom d\'appellation')
for (const a of appellations) {
  const name = a?.nom ?? a?.id ?? '?'
  const f = APP_FILE.get(a) ?? 'appellations/'
  // Chaque appellation vit dans le fichier de sa région (France) ou de son pays : on la retrouve là où on la cherche
  const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  const home = norm(a?.pays) === norm('France') ? `appellations/france/${a?.region ? slug(a.region) : 'vin-de-france'}.yaml` : `appellations/etranger/${slug(a?.pays)}.yaml`
  if (APP_FILE.has(a) && f !== home) err(f, name, `à ranger dans ${home} (le fichier de sa ${norm(a?.pays) === norm('France') ? 'région' : 'pays'})`)
  allowedKeys(f, name, a, APP_KEYS)
  if (!/^[a-z]{2}-[a-z]+-[a-z0-9-]+$/.test(a?.id ?? '')) err(f, name, 'id au format pays-type-nom en minuscules, ex. fr-aoc-pauillac, it-docg-barolo (sans accents ni espaces)')
  if (!isText(a?.nom)) err(f, name, 'nom manquant')
  if (!APP_TYPES.includes(a?.type)) err(f, name, `type doit être l'un de : ${APP_TYPES.join(', ')}`)
  // Vin de France (VSIG) : hors appellation, il n'a pas de région à lui
  if (a?.type === 'VSIG') { if (a?.couleurs) err(f, name, 'un Vin de France n\'a pas de couleurs ni de signature : rien n\'y est typique') }
  else if (!isText(a?.region)) err(f, name, 'region manquante')
  else if (norm(a?.pays) === norm('France') && !regionNames.has(norm(a.region))) warn(f, name, `région « ${a.region} » absente de regions.yaml : pas de climat ni de petit cours pour elle`)
  if (a?.pays && !countryNames.has(norm(a.pays))) err(f, name, `pays « ${a.pays} » inconnu de pays.yaml`)
  if (!isList(a?.alias ?? [])) err(f, name, 'alias doit être une liste, ex. [Haut Medoc]')
  for (const [color, e] of Object.entries(a?.couleurs ?? {})) {
    checkColorEntry(f, name, color, e, g => { if (!grapeNames.has(norm(g))) cite(g, name) })
  }
  checkCommonness(f, name, a?.frequence)
  for (const soil of a?.sols ?? []) if (!SOIL_KEYS.includes(soil)) err(f, name, `sol « ${soil} » inconnu de sols.yaml (possibles : ${SOIL_KEYS.join(', ')})`)
  if (a?.a_propos != null && !isText(a.a_propos)) err(f, name, 'a_propos : un texte')
  if (a?.type !== 'IGP' && a?.type !== 'VSIG' && !a?.couleurs) warn(f, name, 'couleurs manquantes : l\'app ne pourra pas déduire la couleur de cette appellation')
  if (a?.doux != null && typeof a.doux !== 'boolean') err(f, name, 'doux : true ou false')
  // climat propre, quand il diffère de celui de la région (Rhône nord continental…)
  if (a?.climat != null && !CLIMATES.includes(a.climat)) err(f, name, `climat doit être ${CLIMATES.join(', ')}`)
  if (a?.doute != null && !isText(a.doute) && !isList(a.doute)) err(f, name, 'doute : une phrase, ou une liste de phrases')
}

// ── autres-cepages.yaml : de simples noms ──
for (const n of base['autres-cepages'] ?? []) if (!isText(n)) err('autres-cepages.yaml', String(n), 'un nom de cépage par ligne, ex. « - Barbera »')

// ── sols.yaml ──
unique('sols.yaml', sols, 'cle', 'sol')
for (const x of sols) {
  if (!/^[a-z_]+$/.test(x?.cle ?? '')) err('sols.yaml', x?.cle ?? '?', 'cle en minuscules sans accents, ex. graves')
  if (!isText(x?.nom)) err('sols.yaml', x?.cle ?? '?', 'nom manquant (affiché au dégustateur)')
}

// ── assemblages.yaml ──
for (const b of assemblages) {
  const name = b?.nom ?? '?'
  if (!WINE_COLORS.includes(b?.couleur)) err('assemblages.yaml', name, `couleur : ${WINE_COLORS.join(', ')}`)
  if (!isList(b?.cepages) || b.cepages.length < 2) err('assemblages.yaml', name, 'cepages : au moins deux cépages')
  for (const g of b?.cepages ?? []) if (!grapeNames.has(norm(g))) cite(g, name)
  for (const r of b?.ou ?? []) if (!regionNames.has(norm(r))) warn('assemblages.yaml', name, `région « ${r} » inconnue de regions.yaml`)
  checkCommonness('assemblages.yaml', name, b?.frequence)
}

// ── millesimes.yaml ──
for (const m of millesimes) {
  const name = `${m?.region ?? '?'} ${m?.annee ?? '?'}`
  if (!regionNames.has(norm(m?.region))) err('millesimes.yaml', name, 'région inconnue de regions.yaml')
  if (!Number.isInteger(m?.annee) || m.annee < 1900 || m.annee > 2100) err('millesimes.yaml', name, 'annee : une année, ex. 2018')
  if (!['solaire', 'frais', 'equilibre', 'difficile'].includes(m?.caractere)) err('millesimes.yaml', name, 'caractere : solaire, frais, equilibre ou difficile')
}

// ── producteurs.yaml ──
unique('producteurs.yaml', producteurs, 'nom', 'producteur')
const appNames = new Set(appellations.flatMap(a => [a?.nom, ...(a?.alias ?? [])]).map(norm))
for (const p of producteurs) {
  const name = p?.nom ?? '?'
  if (!isText(p?.nom)) err('producteurs.yaml', name, 'nom manquant')
  if (p?.region && !regionNames.has(norm(p.region))) err('producteurs.yaml', name, `région « ${p.region} » inconnue`)
  for (const a of p?.appellations ?? []) if (!appNames.has(norm(a))) err('producteurs.yaml', name, `appellation « ${a} » inconnue de la base (knowledge/appellations/)`)
}

// ── cas.yaml : rejeu des dégustations types par le moteur ──
const caseResults = []
if (cas.length && !errors.length) {
  const engine = await import('../src/utils/engine.js')
  for (const c of cas) {
    const name = c?.nom ?? '?'
    const color = c?.notes?.type
    if (!WINE_COLORS.includes(color)) { err('tests/cas.yaml', name, `notes › type : ${WINE_COLORS.join(', ')}`); continue }
    // Les notes du cas → une fiche de dégustation, comme si le joueur avait rempli le formulaire
    const record = { wineType: color, perception: {}, structure: { v: 2, data: {} } }
    let ok = true
    for (const [cle, written] of Object.entries(c.notes)) {
      if (cle === 'type') continue
      const field = observableOf(color, cle)
      if (!field) { err('tests/cas.yaml', name, `notes › « ${cle} » n'est pas un champ du formulaire pour un ${color}`); ok = false; continue }
      const values = (Array.isArray(written) ? written : [written]).map(v => optionOf(field, v))
      if (values.some(v => !v)) { err('tests/cas.yaml', name, `notes › ${cle} : valeur inconnue (possibles : ${field.options.map(o => o.label).join(', ')})`); ok = false; continue }
      const stored = field.multi ? values.map(v => field.where[0] === 'perception' ? v.label : v.value) : (field.where[0] === 'perception' ? [values[0].label] : values[0].value)
      if (field.where[0] === 'perception') record.perception[field.where[1]] = stored
      else record.structure.data[field.where[1]] = stored
    }
    if (!ok) continue
    const chosen = c.choisi ?? {}
    const expect = c.attendu ?? {}
    const top = expect.dans_les ?? 3
    const checks = []
    if (expect.cepage) checks.push(['cépage', expect.cepage, engine.rankGrapes(record, { region: chosen.region ?? chosen.pays, appellation: chosen.appellation, max: top })])
    if (expect.region) checks.push(['région', expect.region, engine.rankRegions(record, { grape: chosen.cepage, max: top })])
    if (expect.pays) checks.push(['pays', expect.pays, engine.rankCountries(record, { grape: chosen.cepage, max: top })])
    if (expect.appellation) checks.push(['appellation', expect.appellation, engine.rankAppellations(record, { region: chosen.region ?? chosen.pays ?? expect.region ?? expect.pays, grape: chosen.cepage, max: top })])
    for (const [kind, wanted, ranked] of checks) {
      const names = ranked.map(r => r.name)
      const pass = names.some(n => norm(n) === norm(wanted))
      caseResults.push({ name, kind, wanted, pass, got: names })
    }
  }
}

// ── cas-etiquettes.yaml : la lecture d'étiquette rejouée sur des textes connus ──
const labelResults = []
const labelCases = base['cas-etiquettes'] ?? []
if (labelCases.length && !errors.length) {
  const { parseLabelText } = await import('../src/utils/etiquette.js')
  const FIELDS = { appellation: 'appellation', millesime: 'vintage', producteur: 'producer', cepages: 'grapes', type: 'type' }
  for (const c of labelCases) {
    const name = c?.nom ?? '?'
    if (!isText(c?.texte)) { err('tests/cas-etiquettes.yaml', name, 'texte manquant (après « texte: | », une ligne par ligne de l\'étiquette)'); continue }
    const got = parseLabelText(c.texte)
    for (const [field, wanted] of Object.entries(c.attendu ?? {})) {
      const key = FIELDS[field]
      if (!key) { err('tests/cas-etiquettes.yaml', name, `attendu › « ${field} » : ${Object.keys(FIELDS).join(', ')}`); continue }
      const value = got[key]
      const pass = field === 'cepages'
        ? [...(value ?? [])].map(norm).sort().join('|') === [...wanted].map(norm).sort().join('|')
        : wanted === 'aucune' ? value == null : norm(value) === norm(String(wanted))
      labelResults.push({ name, field, wanted, pass, got: Array.isArray(value) ? value.join(', ') : value })
    }
  }
}

// ── references/ : la base de vins de référence (mode projet, jamais chargée dans l'app) ──
// Des vins typiques réels, décrits comme un dégustateur confirmé remplirait le formulaire. Ils mesurent deux
// choses : la couverture (chaque option du formulaire sert-elle ?) et la justesse du moteur, niveau par niveau.
// Écrits indépendamment des signatures de la base, pour que le moteur ne se teste pas contre lui-même.
const REF_DIR = TEST_DIR + 'references/'
const references = []
for (const file of (() => { try { return readdirSync(REF_DIR).filter(f => f.endsWith('.yaml')).sort() } catch { return [] } })()) {
  try {
    const doc = YAML.parse(readFileSync(REF_DIR + file, 'utf8'), { prettyErrors: true, uniqueKeys: true })
    for (const v of Array.isArray(doc) ? doc : []) references.push({ ...v, file: 'tests/references/' + file })
  } catch (e) { err('tests/references/' + file, '(syntaxe)', e.message.split('\n')[0]) }
}
// Ce que le Débutant remplit : tiré du formulaire (data/formulaire.js)
const { BEGINNER_FIELDS: BEGINNER } = await import('../src/data/formulaire.js')
// Les notes d'un vin → une fiche de dégustation, comme si le joueur avait rempli le formulaire (null si un mot est inconnu)
function recordOf(file, name, notes, keep = null) {
  const color = notes?.type
  if (!WINE_COLORS.includes(color)) { err(file, name, `notes › type : ${WINE_COLORS.join(', ')}`); return null }
  const record = { wineType: color, perception: {}, structure: { v: 2, data: {} } }
  for (const [cle, written] of Object.entries(notes)) {
    if (cle === 'type' || (keep && !keep.includes(cle))) continue
    const field = observableOf(color, cle)
    if (!field) { err(file, name, `notes › « ${cle} » n'est pas un champ du formulaire pour un ${color}`); return null }
    const values = (Array.isArray(written) ? written : [written]).map(v => optionOf(field, v))
    if (values.some(v => !v)) { err(file, name, `notes › ${cle} « ${written} » : valeur inconnue (possibles : ${field.options.map(o => o.label).join(', ')})`); return null }
    if (!field.multi && values.length > 1) { err(file, name, `notes › ${cle} : une seule valeur`); return null }
    const stored = field.multi ? values.map(v => field.where[0] === 'perception' ? v.label : v.value) : (field.where[0] === 'perception' ? [values[0].label] : values[0].value)
    if (field.where[0] === 'perception') record.perception[field.where[1]] = stored
    else record.structure.data[field.where[1]] = stored
  }
  return record
}
// Répartitions continues (décision 2026-12-04-profil-continu) : chaque cépage rouge ou blanc décrit a une vague,
// centrée entre 1 et 5 ; une fiche cépage qui s'écarte nettement de ses propres appellations est signalée
if (!errors.length) {
  const { grapeDistribution, FLOOR } = await import('../src/utils/distribution.js')
  // carte des saveurs v2 : chaque cépage d'une carte a une position finie (les vins doux n'y entrent pas)
  const { grapesOf, grapeSplat } = await import('../src/utils/distribution.js')
  for (const type of ['rouge', 'blanc', 'rose', 'petillant']) {
    for (const d of grapesOf(type)) {
      const s = grapeSplat(d.name, type)
      if (![s.x, s.y, s.sx, s.sy].every(Number.isFinite)) err('carte des saveurs', `${d.name} (${type})`, 'position incalculable')
    }
  }
  for (const c of cepages) {
    if (!['rouge', 'blanc'].includes(c?.couleur) || c.corps == null || c.acidite == null) continue
    const d = grapeDistribution(c.nom)
    if (!d) { err('cepages.yaml', c.nom, 'aucune répartition calculable (profil ou appellations)'); continue }
    for (const a of d.axes) {
      if (!(d[a].m >= 1 && d[a].m <= 5)) err('cepages.yaml', c.nom, `répartition ${a} : centre ${d[a].m} hors de 1 à 5`)
      if (d[a].v < FLOOR ** 2 - 1e-9) err('cepages.yaml', c.nom, `répartition ${a} : plus étroite que le plancher`)
    }
    // Comparaison avec les seules appellations où il domine (majoritaire, au plus deux cépages qui comptent) :
    // une appellation d'assemblage ou générique décrit le vin entier, pas ce cépage (décision coherence-de-la-base)
    if (d.source !== 'appellations' || c.ecart_assume) continue
    const dominant = d.comps.filter(k => {
      if (k.share !== 'majoritaire') return false
      const a = appellations.find(x => x?.nom === k.from)
      const e = a?.couleurs?.[c.couleur]
      const parts = e && typeof e === 'object' && !Array.isArray(e) ? (e.cepages ?? e) : {}
      return Object.values(parts).filter(v => v === 'majoritaire' || v === 'fréquent').length <= 2
    })
    if (!dominant.length) continue
    const W = dominant.reduce((t, k) => t + k.w, 0)
    const fiche = { tannin: c.tanins, body: c.corps, acidity: c.acidite }
    const gaps = d.axes.filter(a => fiche[a] != null).map(a => ({ a, m: dominant.reduce((t, k) => t + k.w * k[a].m, 0) / W }))
      // une fiche à l'extrême (1 ou 5) tolère une signature un cran en dessous
      .filter(({ a, m }) => Math.abs(fiche[a] - m) > 0.75 && !((fiche[a] === 5 || fiche[a] === 1) && Math.abs(fiche[a] - m) <= 1))
      .map(({ a, m }) => `${{ tannin: 'tanins', body: 'corps', acidity: 'acidité' }[a]} ${fiche[a]} sur la fiche, ${m.toFixed(1)} là où il domine (${dominant.slice(0, 3).map(k => k.from).join(', ')})`)
    if (gaps.length) warn('cepages.yaml', c.nom, `fiche et appellations divergent (${gaps.join(' ; ')}) — à trancher`)
  }
}

const refStats = { total: references.length, usage: {}, levels: {} }
if (references.length && !errors.length) {
  const engine = await import('../src/utils/engine.js')
  const { appellationNamed, grapeNamed } = await import('../src/data/knowledgeBase.js')
  const hit = (level, ok) => { const l = (refStats.levels[level] ??= { n: 0, ok: 0, misses: [] }); l.n++; if (ok) l.ok++; return ok }
  const inTop = (ranked, names) => ranked.some(r => names.some(n => norm(n) === norm(r.name)))
  const seenNames = new Set()
  for (const v of references) {
    const name = v?.vin ?? '?'
    if (seenNames.has(norm(name))) warn(v.file, name, 'même nom qu\'un autre vin : précise-le (millésime, style)')
    seenNames.add(norm(name))
    const app = appellationNamed(v?.appellation)
    if (!app) { err(v.file, name, `appellation « ${v?.appellation} » inconnue de la base`); continue }
    for (const g of v?.cepages ?? []) if (!grapeNamed(g) && !undescribed.has(g)) warn(v.file, name, `cépage « ${g} » inconnu de la base`)
    const full = recordOf(v.file, name, v.notes)
    if (!full) continue
    const color = full.wineType
    // couverture : chaque réponse de chaque champ
    for (const [cle, written] of Object.entries(v.notes)) {
      if (cle === 'type') continue
      for (const w of Array.isArray(written) ? written : [written]) {
        const label = optionOf(observableOf(color, cle), w)?.label
        const k = `${color} › ${cle} › ${label}`
        refStats.usage[k] = (refStats.usage[k] ?? 0) + 1
      }
    }
    const foreign = norm(app.pays) !== norm('France')
    const place = foreign ? app.pays : app.region
    if (!place) continue
    const placeRank = (r) => foreign ? engine.rankCountries(r, { max: 3 }) : engine.rankRegions(r, { max: 3 })
    const miss = (level, got) => refStats.levels[level].misses.push(`${name} (${place}) → ${got.map(x => x.name).join(', ')}`)
    // Débutant : ses seuls champs, sans rien choisir → l'origine dans les 3 premières pistes
    const beginner = recordOf(v.file, name, v.notes, BEGINNER[color])
    let got = placeRank(beginner)
    if (!hit('Débutant · origine (ses champs)', inTop(got, [place]))) miss('Débutant · origine (ses champs)', got)
    // Confirmé sans aide : toutes ses notes, sans rien choisir → l'origine
    got = placeRank(full)
    if (!hit('Toutes les notes · origine', inTop(got, [place]))) miss('Toutes les notes · origine', got)
    // Amateur : l'origine choisie → le cépage principal parmi les 3 premiers (rouge et blanc)
    if ((color === 'rouge' || color === 'blanc') && v.cepages?.length) {
      got = engine.rankGrapes(full, { region: place, max: 3 })
      const main = grapeNamed(v.cepages[0])?.nom ?? v.cepages[0]
      if (!hit('Origine choisie · cépage principal', inTop(got, [main]))) miss('Origine choisie · cépage principal', got)
    }
    // Confirmé : l'origine choisie → l'appellation parmi les 3 premières
    got = engine.rankAppellations(full, { region: place, max: 3 })
    if (!hit('Origine choisie · appellation', inTop(got, [app.nom]))) miss('Origine choisie · appellation', got)
  }
}

// ── Couverture : ce que le moteur sait déjà, région par région ──
const coverage = regions.map(r => {
  const apps = appellations.filter(a => norm(a?.region) === norm(r?.nom) && a?.type !== 'IGP')
  const withSig = apps.filter(a => Object.values(a?.couleurs ?? {}).some(e => e && !Array.isArray(e) && e.signature))
  return { region: r?.nom, apps: apps.length, signatures: withSig.length, frequence: apps.filter(a => a?.frequence).length,
    sols: apps.filter(a => a?.sols?.length).length, textes: apps.filter(a => isText(a?.a_propos)).length,
    relues: apps.filter(a => a?.statut === 'relu').length }
})

// ── Liste de travail : cépages à décrire, du plus cité au moins cité ──
const todo = [...undescribed.entries()].sort((x, y) => y[1].length - x[1].length)
if (todo.length) {
  warnings.push(`⚠ cepages.yaml : ${todo.length} cépages cités mais pas encore décrits (ils sont proposés sans fiche ni profil) :\n` +
    todo.map(([g, where]) => `    · ${g} — cité ${where.length} fois (${[...new Set(where)].slice(0, 3).join(', ')}${new Set(where).size > 3 ? '…' : ''})`).join('\n'))
}

// ── Sommaire (knowledge/INDEX.md) ──
// Régénéré à chaque vérification : une carte de la base pour un œnologue ou un agent, qui évite de tout lire.
// Rien n'est à écrire à la main dans ce fichier.
{
  const L = []
  const colorsOf = (e) => Object.keys(e?.couleurs ?? e?.par_couleur ?? {}).map(c => c === 'rose' ? 'rosé' : c === 'petillant' ? 'pétillant' : c).join(', ')
  const reviewed = (list) => list.filter(x => x?.statut === 'relu').length
  L.push('# Sommaire de la base de connaissances', '',
    '> Généré par `npm run check:knowledge` — ne pas modifier à la main. Format et règles : [README.md](README.md) · doutes : [A_RELIRE.md](A_RELIRE.md).', '',
    `**${appellations.length} appellations · ${cepages.length} cépages · ${regions.length} régions · ${pays.length} pays · ${cas.length} cas de test** — relus par un œnologue : ${reviewed(appellations)} appellations, ${reviewed(cepages)} cépages, ${reviewed(regions)} régions.`, '',
    '| Fichier | Contenu |', '|---|---|',
    '| `appellations/france/<région>.yaml` · `appellations/etranger/<pays>.yaml` | les appellations, un fichier par région française et par pays (liste ci-dessous) |',
    `| \`regions.yaml\` | les ${regions.length} régions françaises : cépages par couleur, petit cours |`,
    `| \`pays.yaml\` | les ${pays.length} pays (climat, voisins) ; ${pays.filter(p => p?.par_couleur).length} décrits comme des régions |`,
    `| \`cepages.yaml\` | ${cepages.length} fiches cépage ; \`autres-cepages.yaml\` : cépages seulement nommés |`,
    '| `tests/cas.yaml` | les cas de dégustation rejoués à chaque vérification (sections ci-dessous) |',
    `| \`tests/cas-etiquettes.yaml\` | ${labelCases.length} textes d'étiquette et ce que la lecture doit en tirer |`,
    `| \`tests/references/*.yaml\` | ${references.length} vins de référence (mode projet) : couverture du formulaire, justesse du moteur par niveau |`,
    '| `aromes.yaml`, `styles.yaml`, `climats.yaml`, `sols.yaml`, `assemblages.yaml`, `millesimes.yaml`, `producteurs.yaml` | vocabulaire et repères partagés |',
    '| `outils/propositions/` | propositions chiffrées tirées de notes de dégustation publiques (contrôle, pas vérité) |', '')
  L.push('## Appellations, par fichier', '')
  const byFile = new Map()
  for (const a of appellations) { const f = APP_FILE.get(a); if (!byFile.has(f)) byFile.set(f, []); byFile.get(f).push(a) }
  for (const [file, list] of byFile) {
    L.push(`### ${file.replace('appellations/', '')} (${list.length})`, '')
    L.push(list.map(a => `${a.nom} *(${a.type}${colorsOf(a) ? ', ' + colorsOf(a) : ''}${a.statut === 'relu' ? ', relu' : ''})*`).join(' · '), '')
  }
  L.push('## Régions et pays décrits', '')
  L.push(regions.map(r => `${r.nom} *(${colorsOf(r)})*`).join(' · '), '')
  L.push(pays.filter(p => p?.par_couleur).map(p => `${p.nom} *(${colorsOf(p)})*`).join(' · '), '')
  L.push('## Cépages', '')
  for (const color of ['rouge', 'blanc']) {
    L.push(`**${color === 'rouge' ? 'Rouges' : 'Blancs'}** : ` + cepages.filter(g => g?.couleur === color).map(g => g.nom).sort((x, y) => x.localeCompare(y, 'fr')).join(', '), '')
  }
  const sections = [...readFileSync(TEST_DIR + 'cas.yaml', 'utf8').split(/^# ── /m).slice(1)].map(s => [s.split(' ──')[0], (s.match(/^- nom:/gm) ?? []).length])
  L.push('## Cas de test, par section', '', sections.map(([n, k]) => `${n} (${k})`).join(' · '), '')
  writeFileSync(DIR + 'INDEX.md', L.join('\n'))
}

// ── Journal des doutes (knowledge/A_RELIRE.md) ──
// Régénéré à chaque vérification, à partir des champs `doute` posés sur les entrées et de ce que la vérification
// relève elle-même : il ne peut plus dériver (décision 2026-12-05-coherence-de-la-base). Ne pas l'écrire à la main.
{
  const L = []
  const doubts = (v) => (Array.isArray(v) ? v : v ? [v] : [])
  L.push('# À relire — ce qui attend un regard d\'œnologue', '',
    '> Généré par `npm run check:knowledge` — ne pas modifier à la main. Pour noter un doute : un champ `doute:` dans',
    '> l\'entrée concernée (YAML). Pour lever un doute : corriger l\'entrée, retirer le doute, passer l\'entrée en `statut: relu`.', '')
  const relus = (list) => `${list.filter(x => x?.statut === 'relu').length}/${list.length}`
  L.push(`**Relu par un œnologue** : ${relus(appellations)} appellations · ${relus(cepages)} cépages · ${relus(regions)} régions · ${relus(pays)} pays.`, '')
  const section = (title, rows) => { if (rows.length) L.push(`## ${title}`, '', ...rows, '') }
  section('Régions', regions.flatMap(r => doubts(r?.doute).map(t => `- **${r.nom}** — ${t}`)))
  section('Pays', pays.flatMap(p => doubts(p?.doute).map(t => `- **${p.nom}** — ${t}`)))
  const byFile = new Map()
  for (const a of appellations) for (const t of doubts(a?.doute)) {
    const f = APP_FILE.get(a) ?? 'appellations/'
    if (!byFile.has(f)) byFile.set(f, [])
    byFile.get(f).push(`- **${a.nom}** — ${t}`)
  }
  for (const [f, rows] of [...byFile.entries()].sort()) section(`Appellations · ${f.replace('appellations/', '')}`, rows)
  section('Cépages', cepages.flatMap(c => doubts(c?.doute).map(t => `- **${c.nom}** — ${t}`)))
  section('Fiches cépage et appellations en désaccord (relevé par la vérification)',
    warnings.filter(w => w.includes('divergent')).map(w => '- ' + w.replace(/^⚠\s*cepages\.yaml\s*›\s*/, '')))
  section('Écarts assumés (deux visages d\'un cépage)', cepages.filter(c => c?.ecart_assume).map(c => `- **${c.nom}** — ${String(c.ecart_assume).trim()}`))
  if (todo.length) section('Cépages cités sans fiche', [todo.map(([g, where]) => `${g} (${where.length})`).join(', ')])
  writeFileSync(DIR + 'A_RELIRE.md', L.join('\n'))
}

// ── Bilan ──
const counts = `${cepages.length} cépages · ${regions.length} régions · ${pays.length} pays · ${appellations.length} appellations · ${styles.length} styles · ${aromes.length} familles d'arômes`
const showWarnings = process.argv.includes('--avertissements') || process.argv.includes('-a')
const showCoverage = process.argv.includes('--couverture') || process.argv.includes('-c')
if (caseResults.length) {
  const failed = caseResults.filter(r => !r.pass)
  console.log(`Cas de dégustation : ${caseResults.length - failed.length}/${caseResults.length} réussis`)
  for (const r of failed) console.log(`  ✗ ${r.name} — ${r.kind} attendu « ${r.wanted} », pistes : ${r.got.join(', ') || 'aucune'}`)
  if (failed.length) warnings.push(`⚠ tests/cas.yaml : ${failed.length} cas échoué(s), voir ci-dessus`)
}
if (labelResults.length) {
  const failed = labelResults.filter(r => !r.pass)
  console.log(`Lecture d'étiquette : ${labelResults.length - failed.length}/${labelResults.length} réussis`)
  for (const r of failed) console.log(`  ✗ ${r.name} — ${r.field} attendu « ${Array.isArray(r.wanted) ? r.wanted.join(', ') : r.wanted} », lu : ${r.got ?? 'rien'}`)
  if (failed.length) warnings.push(`⚠ tests/cas-etiquettes.yaml : ${failed.length} lecture(s) ratée(s), voir ci-dessus`)
}
if (refStats.total) {
  const pct = (l) => `${Math.round(100 * l.ok / Math.max(1, l.n))} %`
  console.log(`Vins de référence : ${refStats.total} vins — ` + Object.entries(refStats.levels).map(([k, l]) => `${k} : ${pct(l)}`).join(' · '))
  if (process.argv.includes('--references') || process.argv.includes('-r')) {
    // options du formulaire qu'aucun vin n'utilise : inutiles, mal nommées, ou vins à ajouter
    const unused = []
    for (const [color, fields] of Object.entries(OBSERVABLES)) {
      for (const f of fields) {
        if (f.cle === 'aromes_precis') continue
        for (const o of f.options) if (!refStats.usage[`${color} › ${f.cle} › ${o.label}`]) unused.push(`${color} › ${f.cle} › ${o.label}`)
      }
    }
    console.log(`\nOptions du formulaire qu'aucun vin n'utilise (${unused.length}) :\n  ` + (unused.join('\n  ') || 'aucune'))
    for (const [k, l] of Object.entries(refStats.levels)) {
      console.log(`\n${k} — ${l.ok}/${l.n} ; ratés (${l.misses.length}) :`)
      l.misses.slice(0, 25).forEach(m => console.log('  · ' + m))
    }
  }
}
if (showCoverage) {
  console.log('\nCouverture des appellations (AOC/AOP) : signature · fréquence · sols · texte · relues par un œnologue')
  for (const c of coverage.filter(c => c.apps)) console.log(`  ${c.region.padEnd(12)} ${String(c.apps).padStart(3)} appellations — ${c.signatures} · ${c.frequence} · ${c.sols} · ${c.textes} · ${c.relues}`)
  console.log(`  Cépages avec une signature écrite : ${cepages.filter(c => c?.signature).length}/${cepages.length} · relus : ${cepages.filter(c => c?.statut === 'relu').length}/${cepages.length}`)
  console.log(`  Régions relues : ${regions.filter(r => r?.statut === 'relu').length}/${regions.length}`)
}
if (showWarnings) warnings.forEach(w => console.log(w))
errors.forEach(e => console.log(e))
console.log(`\nBase de connaissances : ${counts}`)
console.log(`${errors.length} erreur(s), ${warnings.length} avertissement(s)${warnings.length && !showWarnings ? ' — détail : npm run check:knowledge -- --avertissements' : ''}${showCoverage ? '' : ' · couverture : -- --couverture'}`)
if (errors.length) {
  console.log('\nCorrige les erreurs ci-dessus : l\'app ne sera pas publiée tant qu\'il en reste.')
  process.exit(1)
}

#!/usr/bin/env node
// Vérifie la base de connaissances (web/knowledge/*.yaml) avant qu'elle n'arrive dans l'app.
//   npm run check:knowledge
// Erreurs (✘) : l'app ne pourrait pas utiliser l'entrée → la construction est arrêtée.
// Avertissements (⚠) : à regarder, mais rien n'est bloqué (ex. un cépage local pas encore décrit).
// Les messages s'adressent aux œnologues qui écrivent la base : nom du fichier, de l'entrée, et quoi faire.
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import YAML from 'yaml'
import { AROMA_FAMILIES_BY_TYPE, COUNTRIES as COUNTRY_CHOICES } from '../src/data/wineData.js'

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
    if (!Array.isArray(doc)) err(file, '(fichier)', 'le fichier doit être une liste d\'entrées commençant chacune par « - »')
    base[file.replace('.yaml', '')] = Array.isArray(doc) ? doc : []
  } catch (e) {
    err(file, '(syntaxe)', `${e.message.split('\n')[0]} — vérifie l'indentation (2 espaces) et les deux-points`)
    base[file.replace('.yaml', '')] = []
  }
}
const { cepages = [], regions = [], pays = [], appellations = [], styles = [], aromes = [], climats = [] } = base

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
function allowedKeys(file, entry, item, keys) {
  for (const k of Object.keys(item ?? {})) {
    if (!keys.includes(k)) warn(file, entry, `champ « ${k} » inconnu, il sera ignoré (champs possibles : ${keys.join(', ')})`)
  }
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
}

// ── cepages.yaml ──
const GRAPE_KEYS = ['nom', 'synonymes', 'couleur', 'style', 'robe', 'tanins', 'corps', 'acidite', 'familles', 'aromes', 'confusions', 'regions', 'etranger', 'a_propos']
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
  for (const r of c?.regions ?? []) if (!regionNames.has(norm(r))) err(f, name, `région « ${r} » inconnue de regions.yaml`)
  for (const p of c?.etranger ?? []) if (!KNOWN_COUNTRIES.has(norm(p))) warn(f, name, `pays « ${p} » inconnu de pays.yaml : il ne sera pas proposé comme origine`)
  if (!isText(c?.a_propos)) err(f, name, 'a_propos manquant (2 ou 3 phrases pour la fiche cépage)')
}

// ── regions.yaml ──
const REGION_COLORS = ['rouge', 'blanc', 'rose', 'petillant']
for (const r of regions) {
  const name = r?.nom ?? '?'
  const f = 'regions.yaml'
  allowedKeys(f, name, r, ['nom', 'climat', 'voisines', 'a_propos', 'par_couleur'])
  if (!CLIMATES.includes(r?.climat)) err(f, name, `climat doit être ${CLIMATES.join(', ')}`)
  for (const v of r?.voisines ?? []) if (!regionNames.has(norm(v))) err(f, name, `voisine « ${v} » inconnue de regions.yaml`)
  if (!isText(r?.a_propos)) warn(f, name, 'a_propos manquant (une phrase sur la région)')
  for (const [color, e] of Object.entries(r?.par_couleur ?? {})) {
    if (!REGION_COLORS.includes(color)) err(f, name, `par_couleur : « ${color} » doit être ${REGION_COLORS.join(', ')}`)
    if (!isList(e?.cepages) || !e.cepages.length) err(f, `${name} › ${color}`, 'cepages : la liste des cépages typiques, du plus courant au moins courant')
    if (!isText(e?.petit_cours)) err(f, `${name} › ${color}`, 'petit_cours manquant (2 ou 3 phrases pour le Débutant)')
    for (const g of e?.cepages ?? []) if (!grapeNames.has(norm(g))) cite(g, name)
  }
}

// ── pays.yaml ──
for (const p of pays) {
  const name = p?.nom ?? '?'
  if (!CLIMATES.includes(p?.climat)) err('pays.yaml', name, `climat doit être ${CLIMATES.join(', ')}`)
  for (const v of p?.voisins ?? []) if (!countryNames.has(norm(v))) warn('pays.yaml', name, `voisin « ${v} » inconnu de pays.yaml`)
}

// ── appellations.yaml ──
const APP_KEYS = ['id', 'nom', 'type', 'region', 'pays', 'alias', 'alias_faibles', 'couleurs', 'doux']
const APP_COLORS = ['rouge', 'blanc', 'rose', 'petillant']
unique('appellations.yaml', appellations, 'id', 'identifiant')
unique('appellations.yaml', appellations, 'nom', 'nom d\'appellation')
for (const a of appellations) {
  const name = a?.nom ?? a?.id ?? '?'
  const f = 'appellations.yaml'
  allowedKeys(f, name, a, APP_KEYS)
  if (!/^fr-(aoc|aop|igp)-[a-z0-9-]+$/.test(a?.id ?? '')) err(f, name, 'id au format fr-aoc-nom-en-minuscules (sans accents ni espaces)')
  if (!isText(a?.nom)) err(f, name, 'nom manquant')
  if (!['AOC', 'AOP', 'IGP'].includes(a?.type)) err(f, name, 'type doit être AOC, AOP ou IGP')
  if (!isText(a?.region)) err(f, name, 'region manquante')
  else if (!regionNames.has(norm(a.region))) warn(f, name, `région « ${a.region} » absente de regions.yaml : pas de climat ni de petit cours pour elle`)
  if (!isList(a?.alias ?? [])) err(f, name, 'alias doit être une liste, ex. [Haut Medoc]')
  for (const [color, grapes] of Object.entries(a?.couleurs ?? {})) {
    if (!APP_COLORS.includes(color)) err(f, name, `couleurs : « ${color} » doit être ${APP_COLORS.join(', ')}`)
    if (!isList(grapes) || !grapes.length) err(f, `${name} › ${color}`, 'la liste des cépages typiques, ex. [Merlot, Cabernet Franc]')
    for (const g of grapes ?? []) if (!grapeNames.has(norm(g))) cite(g, name)
  }
  if (a?.type !== 'IGP' && !a?.couleurs) warn(f, name, 'couleurs manquantes : l\'app ne pourra pas déduire la couleur de cette appellation')
  if (a?.doux != null && typeof a.doux !== 'boolean') err(f, name, 'doux : true ou false')
}

// ── Liste de travail : cépages à décrire, du plus cité au moins cité ──
const todo = [...undescribed.entries()].sort((x, y) => y[1].length - x[1].length)
if (todo.length) {
  warnings.push(`⚠ cepages.yaml : ${todo.length} cépages cités mais pas encore décrits (ils sont proposés sans fiche ni profil) :\n` +
    todo.map(([g, where]) => `    · ${g} — cité ${where.length} fois (${[...new Set(where)].slice(0, 3).join(', ')}${new Set(where).size > 3 ? '…' : ''})`).join('\n'))
}

// ── Bilan ──
const counts = `${cepages.length} cépages · ${regions.length} régions · ${pays.length} pays · ${appellations.length} appellations · ${styles.length} styles · ${aromes.length} familles d'arômes`
const showWarnings = process.argv.includes('--avertissements') || process.argv.includes('-a')
if (showWarnings) warnings.forEach(w => console.log(w))
errors.forEach(e => console.log(e))
console.log(`\nBase de connaissances : ${counts}`)
console.log(`${errors.length} erreur(s), ${warnings.length} avertissement(s)${warnings.length && !showWarnings ? ' — détail : npm run check:knowledge -- --avertissements' : ''}`)
if (errors.length) {
  console.log('\nCorrige les erreurs ci-dessus : l\'app ne sera pas publiée tant qu\'il en reste.')
  process.exit(1)
}

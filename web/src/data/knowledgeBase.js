// Point d'entrée unique de la base de connaissances : les fichiers YAML de `web/knowledge/`,
// écrits et relus par des œnologues (guide : web/knowledge/README.md).
// Les autres modules de `data/` en tirent les formes dont l'app a besoin ; aucun contenu vin n'est
// écrit en dur dans le code.
import cepages from '../../knowledge/cepages.yaml'
import regions from '../../knowledge/regions.yaml'
import pays from '../../knowledge/pays.yaml'
// un fichier par région française et par pays, lus comme une seule liste (scripts/knowledge-dir.mjs)
import appellations from '../../knowledge/appellations/*.yaml'
import styles from '../../knowledge/styles.yaml'
import aromes from '../../knowledge/aromes.yaml'
import climats from '../../knowledge/climats.yaml'
import assemblages from '../../knowledge/assemblages.yaml'
import sols from '../../knowledge/sols.yaml'
import millesimes from '../../knowledge/millesimes.yaml'
import producteurs from '../../knowledge/producteurs.yaml'
import autresCepages from '../../knowledge/autres-cepages.yaml'

import { nameKey } from '../utils/text'

const list = (v) => (Array.isArray(v) ? v : [])

export const KB = {
  cepages, regions, pays, appellations, styles, aromes, climats,
  assemblages: list(assemblages), sols: list(sols), millesimes: list(millesimes), producteurs: list(producteurs),
  autresCepages: list(autresCepages),
}

// Échelles de 1 à 5 → les trois niveaux utilisés par le raisonnement et les indices
export const toLevel = {
  tannin: (v) => (v == null ? undefined : v <= 2 ? 'faible' : v === 3 ? 'moyen' : 'fort'),
  body: (v) => (v == null ? undefined : v <= 2 ? 'leger' : v === 3 ? 'moyen' : 'ample'),
  acidity: (v) => (v == null ? undefined : v <= 2 ? 'faible' : v === 3 ? 'moyenne' : 'haute'),
}

// Une entrée « par couleur » (région ou appellation) peut s'écrire de trois façons :
//   [Merlot, Cabernet Franc]                       → liste, du plus courant au moins courant
//   { Merlot: majoritaire, Malbec: rare }          → parts explicites
//   { cepages: …l'une des deux…, signature: {…} }   → avec une signature
export function colorEntry(entry) {
  if (!entry) return null
  const isWrapped = !Array.isArray(entry) && typeof entry === 'object' && ['cepages', 'signature', 'petit_cours', 'frequence', 'sucre', 'par_cepage'].some(k => k in entry)
  const raw = isWrapped ? entry.cepages : entry
  return {
    grapes: sharesOf(raw),
    signature: isWrapped ? (entry.signature ?? null) : null,
    note: isWrapped ? (entry.petit_cours ?? '') : '',
    // fréquence de cette couleur ici (l'Alsace en rouge : rare), sinon celle de la région ou de l'appellation
    frequence: isWrapped ? (entry.frequence ?? null) : null,
    // sucre de cette couleur, d'après l'INAO : sec · doux · sec_et_doux (décision coherence-de-la-base)
    sucre: isWrapped ? (entry.sucre ?? null) : null,
    // vins de cépage (Alsace…) : la signature propre à chaque cépage dans cette appellation
    parCepage: isWrapped ? (entry.par_cepage ?? null) : null,
  }
}

// Le sucre d'une appellation pour une couleur : 'sec' · 'doux' · 'sec_et_doux'. Le sucre écrit pour la couleur
// (fondé sur les produits officiels de l'INAO) l'emporte ; sinon l'ancien drapeau `doux` de l'appellation.
export function sugarOf(app, color) {
  const written = colorEntry(app?.couleurs?.[color])?.sucre
  if (written) return written
  return app?.couleurs?.[color] && app?.doux ? 'doux' : 'sec'
}
// La signature d'une entrée par couleur pour un cépage : celle écrite pour ce cépage (vins de cépage, ex.
// Alsace Riesling) l'emporte, champ par champ, sur la signature générale de l'appellation
export function signatureFor(entry, grapeName) {
  if (!entry) return null
  const target = grapeName ? (grapeNamed(grapeName)?.nom ?? grapeName) : null
  const own = target && entry.parCepage ? Object.entries(entry.parCepage).find(([g]) => (grapeNamed(g)?.nom ?? g) === target)?.[1] : null
  return own ? { ...(entry.signature ?? {}), ...own } : entry.signature
}

// Part de vins doux d'une appellation pour une couleur : 1 doux, 0,25 « sec et doux » (le doux y est minoritaire), 0 sec
export const sweetShare = (app, color) => ({ doux: 1, sec_et_doux: 0.25, sec: 0 })[sugarOf(app, color)] ?? 0   // « sec et doux » : surtout sec

// Parts des cépages : [{ name, share }] — une liste devient majoritaire, fréquent, puis minoritaire
const ORDER_SHARES = ['majoritaire', 'fréquent', 'minoritaire']
export function sharesOf(raw) {
  if (Array.isArray(raw)) return raw.map((name, i) => ({ name, share: ORDER_SHARES[Math.min(i, 2)] }))
  if (raw && typeof raw === 'object') return Object.entries(raw).map(([name, share]) => ({ name, share }))
  return []
}

// ─── Retrouver une entrée par son nom ─────────────────────────────────────────────
// Un seul index par sorte d'entrée, construit une fois : le nom et ses autres écritures (alias,
// synonymes), comparés avec nameKey. À nom égal, le nom officiel passe avant l'alias d'une autre entrée.
function indexBy(entries, names, aliases) {
  const index = new Map()
  for (const e of entries) for (const n of names(e)) { const k = nameKey(n); if (k && !index.has(k)) index.set(k, e) }
  for (const e of entries) for (const n of aliases(e) ?? []) { const k = nameKey(n); if (k && !index.has(k)) index.set(k, e) }
  return index
}
const APPELLATIONS_BY_NAME = indexBy(KB.appellations, a => [a.nom], a => a.alias)
const GRAPES_BY_NAME = indexBy(KB.cepages, g => [g.nom], g => g.synonymes)
// une région française, ou un pays décrit comme une région (par_couleur) : le moteur les traite pareil
const PLACES_BY_NAME = indexBy([...KB.regions, ...KB.pays.filter(p => p.par_couleur)], r => [r.nom], () => [])

export const appellationNamed = (name) => APPELLATIONS_BY_NAME.get(nameKey(name)) ?? null
export const grapeNamed = (name) => GRAPES_BY_NAME.get(nameKey(name)) ?? null
export const placeNamed = (name) => PLACES_BY_NAME.get(nameKey(name)) ?? null

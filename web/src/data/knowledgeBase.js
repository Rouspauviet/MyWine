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
  const isWrapped = !Array.isArray(entry) && typeof entry === 'object' && ('cepages' in entry || 'signature' in entry || 'petit_cours' in entry || 'frequence' in entry)
  const raw = isWrapped ? entry.cepages : entry
  return {
    grapes: sharesOf(raw),
    signature: isWrapped ? (entry.signature ?? null) : null,
    note: isWrapped ? (entry.petit_cours ?? '') : '',
    // fréquence de cette couleur ici (l'Alsace en rouge : rare), sinon celle de la région ou de l'appellation
    frequence: isWrapped ? (entry.frequence ?? null) : null,
  }
}

// Parts des cépages : [{ name, share }] — une liste devient majoritaire, fréquent, puis minoritaire
const ORDER_SHARES = ['majoritaire', 'fréquent', 'minoritaire']
export function sharesOf(raw) {
  if (Array.isArray(raw)) return raw.map((name, i) => ({ name, share: ORDER_SHARES[Math.min(i, 2)] }))
  if (raw && typeof raw === 'object') return Object.entries(raw).map(([name, share]) => ({ name, share }))
  return []
}

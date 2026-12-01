// Exporte en JSON ce dont les scripts d'analyse ont besoin : appellations (noms, alias, région,
// couleurs et signatures) et cépages. Usage : node --import ./scripts/register-loader.mjs scripts/exporter-base.mjs
import { KB } from '../src/data/knowledgeBase.js'

const apps = KB.appellations.map(a => ({
  nom: a.nom,
  alias: a.alias ?? [],
  region: a.region,
  pays: a.pays,
  sig: Object.fromEntries(Object.entries(a.couleurs ?? {}).map(([couleur, v]) => [couleur, v?.signature ?? null])),
}))
const grapes = KB.cepages.map(g => ({ nom: g.nom, couleur: g.couleur, synonymes: g.synonymes ?? [] }))
console.log(JSON.stringify({ apps, grapes }))

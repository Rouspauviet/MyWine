// Noms de cépages proposés à la saisie (autocomplétion) : tous ceux que la base connaît —
// décrits (cepages.yaml, avec synonymes), cités par les régions, appellations et assemblages,
// ou simplement listés (autres-cepages.yaml).
import { KB, colorEntry } from './knowledgeBase'

const cited = [
  ...KB.regions.flatMap(r => Object.values(r.par_couleur ?? {}).flatMap(e => colorEntry(e).grapes.map(g => g.name))),
  ...KB.appellations.flatMap(a => Object.values(a.couleurs ?? {}).flatMap(e => colorEntry(e).grapes.map(g => g.name))),
  ...KB.assemblages.flatMap(b => b.cepages ?? []),
]

export const GRAPE_VARIETIES_SORTED = [...new Set([
  ...KB.cepages.flatMap(c => [c.nom, ...(c.synonymes ?? [])]),
  ...cited,
  ...KB.autresCepages,
])].sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' }))

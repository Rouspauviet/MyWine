// Ce qu'implique une appellation : ses couleurs et ses cépages typiques — vue de
// web/knowledge/appellations.yaml (champs couleurs et doux). La première couleur écrite est la plus
// fréquente. Ce sont des tendances (règle 12) ; les IGP n'ont en général pas de couleurs décrites.
import { KB, colorEntry } from './knowledgeBase'

// { [id sans préfixe]: { types: ['rouge', 'blanc'…], grapes: { rouge: [...], … }, sweet } }
export const APPELLATION_PROFILES = Object.fromEntries(KB.appellations.filter(a => a.couleurs).map(a => [
  a.id.replace(/^fr-(aoc|aop|igp)-/, ''),
  {
    types: Object.keys(a.couleurs),
    grapes: Object.fromEntries(Object.entries(a.couleurs).map(([color, e]) => [color, colorEntry(e).grapes.map(g => g.name)])),
    sweet: !!a.doux,
  },
]))

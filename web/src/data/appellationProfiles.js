// Ce qu'implique une appellation : ses couleurs et ses cépages typiques — vue de
// web/knowledge/appellations.yaml (champs couleurs et doux). La première couleur écrite est la plus
// fréquente. Ce sont des tendances (règle 12) ; les IGP n'ont en général pas de couleurs décrites.
import { KB } from './knowledgeBase'

// { [id sans préfixe]: { types: ['rouge', 'blanc'…], grapes: { rouge: [...], … }, sweet } }
export const APPELLATION_PROFILES = Object.fromEntries(KB.appellations.filter(a => a.couleurs).map(a => [
  a.id.replace(/^fr-(aoc|aop|igp)-/, ''),
  { types: Object.keys(a.couleurs), grapes: a.couleurs, sweet: !!a.doux },
]))

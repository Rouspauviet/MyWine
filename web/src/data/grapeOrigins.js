// Où pousse chaque cépage hors de France — vue de web/knowledge/cepages.yaml (champ etranger).
import { KB } from './knowledgeBase'

export const GRAPE_ABROAD = Object.fromEntries(KB.cepages.map(c => [c.nom, c.etranger ?? []]))

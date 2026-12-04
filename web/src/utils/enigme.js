// L'énigme de la révélation (décision 2026-12-10-la-page-du-verre) : des indices du plus vague au plus précis,
// composés à partir de la bouteille et de la base de connaissances (aucun texte vin écrit ici, règle 10).
// Chaque indice dit une chose ; sous lui, ce que tu pensais (juste, proche, à revoir). Le nom vient en dernier.
// N'est appelée qu'à la révélation : avant, rien de réel n'est calculé pour l'écran (règle 5).
import { grapeNamed } from '../data/knowledgeBase'
import { normalize } from './text'

// « de France », « d'Italie », « du Portugal », « des États-Unis »
const MASCULINS = ['portugal', 'chili', 'liban', 'maroc', 'canada', 'japon', 'bresil', 'mexique', 'luxembourg', 'uruguay', 'perou', 'danemark', 'royaume-uni']
export function deCountry(pays) {
  const k = normalize(pays)
  if (/^etats-unis|^pays-bas/.test(k)) return `des ${pays}`
  if (MASCULINS.includes(k)) return `du ${pays}`
  if (/^[aeiouyh]/.test(k)) return `d'${pays}`
  return `de ${pays}`
}

// Le raisin décrit sans être nommé : sa couleur et ce qu'on y sent souvent, d'après la base
function grapeHint(names) {
  if (names.length !== 1) return null
  const g = grapeNamed(names[0])
  if (!g) return null
  const color = g.couleur === 'blanc' ? 'blanc' : g.couleur === 'rouge' ? 'noir' : null
  const aromas = (g.aromes ?? []).slice(0, 3).map(a => a.toLowerCase())
  if (!color && !aromas.length) return null
  const parts = []
  if (color) parts.push(`Mon raisin est ${color}.`)
  if (aromas.length) parts.push(`On y sent souvent : ${aromas.join(', ')}.`)
  return parts.join(' ')
}

// fields : les champs comparés (Comparison), pour la réponse et l'hypothèse de chacun
// name : le nom de la bouteille, qui clôt l'énigme
export function cluesFor(record, fields, name) {
  const field = (key) => fields.find(f => f.key === key)
  const reality = record.reality ?? {}
  const matches = record.comparison?.matches ?? {}
  const clue = (key, text) => {
    const f = field(key)
    return { key, text, hypo: f?.hypo(record) || null, match: matches[key] ?? null }
  }
  const grapes = reality.grapes ?? []
  const out = []
  if (reality.country) out.push(clue('country', `Je viens ${deCountry(reality.country)}.`))
  if (reality.region) out.push(clue('region', `Ma région : ${reality.region}.`))
  const hint = grapeHint(grapes)
  if (hint) out.push({ key: 'grape-hint', text: hint, hypo: null, match: null })
  if (grapes.length) out.push(clue('grapes', `${grapes.length > 1 ? 'Mes cépages' : 'Mon cépage'} : ${grapes.join(', ')}.`))
  if (reality.vintage) out.push(clue('vintage', `On m'a vendangé en ${reality.vintage}.`))
  if (reality.appellation && normalize(reality.appellation) !== normalize(name)) out.push(clue('appellation', `Mon appellation : ${reality.appellation}.`))
  if (reality.producer && !normalize(name).includes(normalize(reality.producer))) out.push(clue('producer', `On me doit à ${reality.producer}.`))
  // Le nom, en dernier ; l'appellation qui est aussi le nom garde sa comparaison
  const asName = normalize(reality.appellation ?? '') === normalize(name) ? 'appellation' : null
  out.push({ key: 'name', text: name, hypo: asName ? field('appellation')?.hypo(record) || null : null, match: asName ? matches.appellation ?? null : null, isName: true })
  return out
}

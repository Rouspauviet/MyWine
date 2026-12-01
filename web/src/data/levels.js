// Niveaux de dégustateur — le niveau adapte le formulaire, il ne juge pas.
import { KB, colorEntry } from './knowledgeBase'

export const LEVELS = [
  { value: 'debutant', label: 'Débutant', description: 'Des mots simples. Tu cherches la région, et un petit cours t\'aide à deviner le cépage, en bonus.' },
  { value: 'amateur',  label: 'Amateur',  description: 'La région, puis le cépage pas à pas avec l\'aide de l\'app. En bonus : le pays.' },
  { value: 'confirme', label: 'Confirmé', description: 'La grille complète, sans guidage. En bonus : le sol, le terroir, l\'appellation.' },
  { value: 'expert',   label: 'Expert',   description: 'Tout est ouvert, aucune aide : appellation, producteur, millésime, climat, sol.' },
]

export const DEFAULT_LEVEL = 'amateur'

const LEVEL_KEY = 'mywine.level'
const NAME_KEY = 'mywine.name'

function read(key) {
  try { return localStorage.getItem(key) } catch { return null }
}
function write(key, value) {
  try { localStorage.setItem(key, value) } catch { /* stockage indisponible : on fait sans */ }
}

// Dernier niveau choisi sur cet appareil, proposé par défaut la fois suivante
export function getPreferredLevel() {
  const stored = read(LEVEL_KEY)
  return LEVELS.some(l => l.value === stored) ? stored : DEFAULT_LEVEL
}
export function setPreferredLevel(level) { write(LEVEL_KEY, level) }

// Prénom de l'hôte, mémorisé pour les prochaines dégustations à plusieurs
export function getPreferredName() { return read(NAME_KEY) ?? '' }
export function setPreferredName(name) { write(NAME_KEY, name) }

// Cépages courants par couleur — choix du niveau Débutant sans région, et leurres des choix multiples.
// Tirés de la base (cepages.yaml : couleur et fréquence ; regions.yaml : cépages des effervescents).
const COMMON_ORDER = { 'très courante': 0, courante: 1, 'peu courante': 2, rare: 3 }
const commonOf = (color) => KB.cepages
  .filter(c => c.couleur === color && (c.frequence ?? 'courante') !== 'rare')
  .sort((a, b) => (COMMON_ORDER[a.frequence] ?? 1) - (COMMON_ORDER[b.frequence] ?? 1))
  .slice(0, 10)
  .map(c => c.nom)
const sparkling = () => {
  const count = new Map()
  KB.regions.forEach(r => colorEntry(r.par_couleur?.petillant)?.grapes.forEach(g => count.set(g.name, (count.get(g.name) ?? 0) + 1)))
  return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name]) => name)
}
export const COMMON_GRAPES = { rouge: commonOf('rouge'), blanc: commonOf('blanc'), petillant: sparkling() }

// Rosé et clairet viennent de cépages rouges ; les vins orange de cépages blancs
export function commonGrapesFor(wineType) {
  if (wineType === 'blanc' || wineType === 'orange') return COMMON_GRAPES.blanc
  if (wineType === 'petillant') return COMMON_GRAPES.petillant
  if (wineType === 'rouge' || wineType === 'rose' || wineType === 'clairet') return COMMON_GRAPES.rouge
  return [...COMMON_GRAPES.rouge.slice(0, 6), ...COMMON_GRAPES.blanc.slice(0, 6)]
}

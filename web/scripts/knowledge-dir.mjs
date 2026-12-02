// Un dossier de la base (ex. knowledge/appellations/) s'importe comme une seule liste :
//   import appellations from '../../knowledge/appellations/*.yaml'
// Les fichiers (un par région française, un par pays) sont lus dans un ordre stable : la France d'abord,
// puis l'étranger, chacun par ordre alphabétique. Utilisé par Vite, par Node et par la vérification.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import YAML from 'yaml'

export const isKnowledgeDir = (path) => path.endsWith('/*.yaml')

// Les fichiers YAML d'un dossier, sous-dossiers compris, dans l'ordre de lecture
export function knowledgeFiles(dir) {
  const walk = (d) => readdirSync(d).sort().flatMap(n => {
    const p = join(d, n)
    return statSync(p).isDirectory() ? walk(p) : n.endsWith('.yaml') ? [p] : []
  })
  const rank = (p) => (relative(dir, p).startsWith('france') ? 0 : 1)
  return walk(dir).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
}

// Toutes les entrées du dossier, mises bout à bout ; `parse` permet d'imposer des options YAML
export function readKnowledgeDir(dir, parse = (text) => YAML.parse(text)) {
  return knowledgeFiles(dir).flatMap(file => {
    const doc = parse(readFileSync(file, 'utf8'), file)
    return Array.isArray(doc) ? doc : []
  })
}

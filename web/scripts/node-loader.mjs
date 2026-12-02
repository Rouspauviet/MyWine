// Permet à Node (vérification de la base, rejeu des cas) d'importer le code de l'app comme le fait
// Vite : fichiers .yaml, et imports sans extension (« ../utils/text »).
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import YAML from 'yaml'
import { isKnowledgeDir, readKnowledgeDir } from './knowledge-dir.mjs'

export async function resolve(specifier, context, next) {
  if (isKnowledgeDir(specifier)) return { url: new URL(specifier, context.parentURL).href, shortCircuit: true }
  if ((specifier.startsWith('.') || specifier.startsWith('/')) && !/\.[a-z]+$/i.test(specifier)) {
    for (const ext of ['.js', '.jsx']) {
      const url = new URL(specifier + ext, context.parentURL)
      if (existsSync(fileURLToPath(url))) return { url: url.href, shortCircuit: true }
    }
  }
  return next(specifier, context)
}

export async function load(url, context, next) {
  if (isKnowledgeDir(url)) {
    const dir = fileURLToPath(url.slice(0, -'*.yaml'.length))
    return { format: 'module', shortCircuit: true, source: `export default ${JSON.stringify(readKnowledgeDir(dir))}` }
  }
  if (url.endsWith('.yaml')) {
    const data = YAML.parse(readFileSync(fileURLToPath(url), 'utf8'))
    return { format: 'module', shortCircuit: true, source: `export default ${JSON.stringify(data)}` }
  }
  if (url.endsWith('.json')) {
    return { format: 'module', shortCircuit: true, source: `export default ${readFileSync(fileURLToPath(url), 'utf8')}` }
  }
  return next(url, context)
}

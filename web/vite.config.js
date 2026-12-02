import { createHash } from 'node:crypto'
import path from 'node:path'
import fs from 'node:fs'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import YAML from 'yaml'
import { isKnowledgeDir, knowledgeFiles as filesOf } from './scripts/knowledge-dir.mjs'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url)))

// Lecture d'étiquette sur l'appareil (décision 2026-12-01-lecture-photo-sur-l-appareil) :
// le moteur de lecture et le modèle français sont servis par l'app elle-même, dans `ocr/`,
// pour ne dépendre d'aucun site tiers et rester utilisables hors ligne une fois chargés.
// Ils ne sont téléchargés qu'à la première photo d'étiquette (environ 4,5 Mo).
const OCR_FILES = {
  'ocr/worker.min.js': 'node_modules/tesseract.js/dist/worker.min.js',
  'ocr/tesseract-core-lstm.wasm.js': 'node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js',
  'ocr/tesseract-core-simd-lstm.wasm.js': 'node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm.js',
  // modèle compact (entiers) : 0,7 Mo au lieu de 6 Mo, suffisant puisque le moteur corrige les mots écorchés
  'ocr/lang/fra.traineddata.gz': 'node_modules/@tesseract.js-data/fra/4.0.0_best_int/fra.traineddata.gz',
}
const fromRoot = (path) => new URL(`./${path}`, import.meta.url)

function ocrFiles() {
  return {
    name: 'mywine-ocr-files',
    // En développement : servis directement depuis node_modules
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = Object.keys(OCR_FILES).find(p => req.url?.split('?')[0].endsWith('/' + p))
        if (!path) return next()
        const type = path.endsWith('.js') ? 'text/javascript' : 'application/octet-stream'
        res.setHeader('Content-Type', type)
        res.end(readFileSync(fromRoot(OCR_FILES[path])))
      })
    },
    // À la construction : copiés dans le dossier publié
    generateBundle() {
      for (const [fileName, source] of Object.entries(OCR_FILES)) {
        if (!existsSync(fromRoot(source))) this.error(`Fichier de lecture d'étiquette introuvable : ${source}`)
        this.emitFile({ type: 'asset', fileName, source: readFileSync(fromRoot(source)) })
      }
    },
  }
}

// Base de connaissances (décision 2026-12-01-base-de-connaissances-editable) : les fichiers
// `knowledge/*.yaml`, écrits par des œnologues, deviennent des modules JavaScript à la construction.
// Une erreur de syntaxe YAML arrête la construction avec le nom du fichier et la ligne.
function knowledgeFiles() {
  return {
    name: 'mywine-knowledge',
    // Un dossier de la base (« …/appellations/*.yaml ») devient un module : toutes ses entrées, bout à bout
    resolveId(source, importer) {
      if (!isKnowledgeDir(source) || !importer) return null
      return '\0knowledge-dir:' + fileURLToPath(new URL(source.slice(0, -'*.yaml'.length), pathToFileURL(importer)))
    },
    load(id) {
      if (!id.startsWith('\0knowledge-dir:')) return null
      const dir = id.slice('\0knowledge-dir:'.length)
      const all = filesOf(dir).flatMap(file => {
        this.addWatchFile(file)
        try { return YAML.parse(readFileSync(file, 'utf8')) ?? [] } catch (err) {
          this.error(`Base de connaissances : ${file.split('/knowledge/')[1] ?? file} illisible — ${err.message}`)
        }
      })
      return { code: `export default ${JSON.stringify(all)}`, map: null }
    },
    transform(code, id) {
      if (!id.endsWith('.yaml')) return null
      try {
        return { code: `export default ${JSON.stringify(YAML.parse(code))}`, map: null }
      } catch (err) {
        this.error(`Base de connaissances : ${id.split('/knowledge/')[1] ?? id} illisible — ${err.message}`)
      }
    },
  }
}

// Liste des fichiers de cette version (`precache.json`) : le service worker les met tous en cache — les écrans
// chargés à la demande marchent donc hors ligne — et efface ceux des versions précédentes.
function precacheList() {
  return {
    name: 'mywine-precache',
    generateBundle(_, bundle) {
      const files = Object.keys(bundle).filter(f => f.startsWith('assets/')).sort()
      this.emitFile({ type: 'asset', fileName: 'precache.json', source: JSON.stringify({ files }) })
      this.__files = files
    },
    // Le navigateur ne réinstalle le service worker que si sw.js change : on y inscrit l'empreinte de la version
    // (la liste des fichiers produits). Sans cela, « Une nouvelle version est prête » n'apparaît jamais.
    // Même nom, même portée (règle 11) : seul le contenu change.
    writeBundle(options) {
      const out = options.dir ?? 'dist'
      const sw = path.join(out, 'sw.js')
      if (!fs.existsSync(sw)) return
      const stamp = createHash('sha256').update(pkg.version + '\n' + (this.__files ?? []).join('\n')).digest('hex').slice(0, 12)
      fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/\n\/\/ version : .*\n?$/, '\n') + `// version : ${pkg.version} · ${stamp}\n`)
    },
  }
}

// base relative : l'app fonctionne quel que soit le sous-dossier d'hébergement (GitHub Pages, Netlify…)
export default defineConfig({
  base: './',
  plugins: [react(), ocrFiles(), knowledgeFiles(), precacheList()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  // La base de connaissances dans un fichier à part : une correction de code ne la fait pas retélécharger,
  // une correction de la base ne fait pas retélécharger le code (le nom du fichier suit son contenu)
  build: {
    rolldownOptions: {
      output: {
        advancedChunks: { groups: [{ name: 'base', test: (id) => id.includes('/knowledge/') || id.startsWith('\0knowledge-dir:') }] },
      },
    },
  },
  server: { port: 5173, host: true },
})

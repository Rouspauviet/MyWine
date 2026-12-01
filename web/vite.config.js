import { readFileSync, existsSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import YAML from 'yaml'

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

// base relative : l'app fonctionne quel que soit le sous-dossier d'hébergement (GitHub Pages, Netlify…)
export default defineConfig({
  base: './',
  plugins: [react(), ocrFiles(), knowledgeFiles()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  server: { port: 5173, host: true },
})

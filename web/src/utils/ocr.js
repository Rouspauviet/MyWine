// Lecture d'une photo d'étiquette SUR L'APPAREIL, sans clé ni réseau une fois le moteur chargé
// (décision 2026-12-01-lecture-photo-sur-l-appareil).
// Le moteur (Tesseract) lit les lettres, même approximativement ; c'est le moteur de connaissances
// (utils/knowledge.js) qui comprend le texte et corrige les mots écorchés, parce qu'il ne cherche
// qu'un vocabulaire fermé : les appellations connues, un millésime, un producteur…
// La photo ne quitte jamais le téléphone.

let workerPromise = null
let progressListener = null

// Le moteur n'est chargé qu'à la première lecture (environ 4,5 Mo, gardés ensuite par le navigateur)
function getWorker() {
  if (!workerPromise) {
    workerPromise = (async () => {
      const { createWorker } = await import('tesseract.js')
      const base = new URL('ocr/', document.baseURI).href
      return createWorker('fra', 1, {
        workerPath: base + 'worker.min.js',
        corePath: base,
        langPath: base + 'lang',
        gzip: true,
        logger: (m) => progressListener?.(m),
      })
    })().catch(err => { workerPromise = null; throw err })
  }
  return workerPromise
}

// Prépare la photo : bonne taille pour lire les petites mentions, niveaux de gris, contraste étiré.
// (Pas de seuil noir/blanc : sur une photo bruitée, il détruit le texte.)
async function prepare(blob) {
  const bitmap = await createImageBitmap(blob)
  const TARGET = 2000
  const scale = TARGET / Math.max(bitmap.width, bitmap.height)
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close?.()
  const img = ctx.getImageData(0, 0, w, h)
  const px = img.data
  let min = 255
  let max = 0
  for (let i = 0; i < px.length; i += 4) {
    const y = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]
    px[i] = y
    if (y < min) min = y
    if (y > max) max = y
  }
  const range = Math.max(1, max - min)
  for (let i = 0; i < px.length; i += 4) {
    const v = ((px[i] - min) / range) * 255
    px[i] = px[i + 1] = px[i + 2] = v
  }
  ctx.putImageData(img, 0, 0)
  return canvas
}

// Texte lu sur une photo (chaîne brute, lignes séparées par des retours à la ligne).
// onProgress({ stage: 'loading' | 'reading', progress: 0..1 })
export async function readPhotoText(blob, onProgress) {
  progressListener = (m) => {
    if (!onProgress) return
    const loading = /load|initializ/i.test(m.status ?? '')
    onProgress({ stage: loading ? 'loading' : 'reading', progress: m.progress ?? 0 })
  }
  try {
    const worker = await getWorker()
    const canvas = await prepare(blob)
    const { data } = await worker.recognize(canvas)
    return data.text ?? ''
  } finally {
    progressListener = null
  }
}

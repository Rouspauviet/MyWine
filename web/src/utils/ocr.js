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

// ─── Préparation de la photo ───────────────────────────────────────────────────
// Réglage retenu après un essai sur 53 vraies photos (décision 2026-12-03-photo-souvenir-lecture-bonus) :
// la photo entière, ramenée à 1600 px, lue deux fois en mode « texte épars » —
//   1. en noir et blanc net (seuil local de Sauvola : chaque pixel comparé à son voisinage, ce qui
//      résiste aux reflets, au papier crème et aux lettres dorées) ;
//   2. en gris, agrandie une fois et demie (les petites mentions).
// Les deux textes se complètent ; le moteur de connaissances n'y cherche que ce qu'il connaît.
// Recadrer l'étiquette, lire plus de variantes ou plus grand n'apportait presque rien pour 2 à 3 fois plus de temps.

const BASE = 1600

function draw(bitmap, scale) {
  const k = Math.min(1, BASE / Math.max(bitmap.width, bitmap.height)) * scale
  const w = Math.round(bitmap.width * k), h = Math.round(bitmap.height * k)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, w, h)
  return { canvas, ctx, w, h }
}

function toGray(px) {
  for (let i = 0; i < px.length; i += 4) {
    const v = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]
    px[i] = px[i + 1] = px[i + 2] = v
  }
}

// Gris, agrandi
function grayVersion(bitmap) {
  const { canvas, ctx, w, h } = draw(bitmap, 1.5)
  const img = ctx.getImageData(0, 0, w, h)
  toGray(img.data)
  ctx.putImageData(img, 0, 0)
  return canvas
}

// Noir et blanc par seuil local (Sauvola) : un pixel est noir s'il est nettement plus sombre que la
// moyenne de son voisinage, compte tenu du contraste de ce voisinage
function sauvolaVersion(bitmap, win = 31, k = 0.15) {
  const { canvas, ctx, w: W, h: H } = draw(bitmap, 1)
  const img = ctx.getImageData(0, 0, W, H)
  const px = img.data
  toGray(px)
  // sommes cumulées (valeurs et carrés) pour la moyenne et l'écart-type de chaque fenêtre
  const S = new Float64Array((W + 1) * (H + 1)), S2 = new Float64Array((W + 1) * (H + 1))
  for (let y = 1; y <= H; y++) {
    let row = 0, row2 = 0
    for (let x = 1; x <= W; x++) {
      const v = px[((y - 1) * W + x - 1) * 4]
      row += v
      row2 += v * v
      S[y * (W + 1) + x] = S[(y - 1) * (W + 1) + x] + row
      S2[y * (W + 1) + x] = S2[(y - 1) * (W + 1) + x] + row2
    }
  }
  const r = win >> 1
  const at = (T, x, y) => T[y * (W + 1) + x]
  const out = new Uint8Array(W * H)
  for (let y = 0; y < H; y++) {
    const ya = Math.max(0, y - r), yb = Math.min(H, y + r + 1)
    for (let x = 0; x < W; x++) {
      const xa = Math.max(0, x - r), xb = Math.min(W, x + r + 1)
      const n = (xb - xa) * (yb - ya)
      const sum = at(S, xb, yb) - at(S, xa, yb) - at(S, xb, ya) + at(S, xa, ya)
      const sum2 = at(S2, xb, yb) - at(S2, xa, yb) - at(S2, xb, ya) + at(S2, xa, ya)
      const mean = sum / n
      const sd = Math.sqrt(Math.max(0, sum2 / n - mean * mean))
      out[y * W + x] = px[(y * W + x) * 4] > mean * (1 + k * (sd / 128 - 1)) ? 255 : 0
    }
  }
  for (let i = 0; i < W * H; i++) px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = out[i]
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
    await worker.setParameters({ tessedit_pageseg_mode: '11' }) // « texte épars » : une étiquette n'est pas une page
    const bitmap = await createImageBitmap(blob)
    const texts = []
    for (const version of [sauvolaVersion, grayVersion]) {
      const canvas = version(bitmap)
      const { data } = await worker.recognize(canvas)
      texts.push(data.text ?? '')
    }
    bitmap.close?.()
    return texts.join('\n')
  } finally {
    progressListener = null
  }
}

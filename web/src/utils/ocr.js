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
// Une photo de bouteille n'est pas un document : l'étiquette n'en occupe qu'une partie, au milieu
// de la cuisine, et les lettres sont souvent dorées ou rouges sur papier crème. Deux étapes :
//   1. repérer l'étiquette (la plus grande zone claire et peu colorée, proche du centre) et la recadrer ;
//   2. lire par le « canal minimum » (le plus faible de rouge, vert, bleu) : l'or, le rouge et le noir y
//      sont sombres, le papier crème reste clair — là où le simple gris confond l'or et le crème.

const ANALYSIS = 320     // taille de l'image d'analyse (repérage de l'étiquette)
const TARGET = 2200      // taille de l'étiquette recadrée, pour lire les petites mentions

function draw(bitmap, w, h) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, w, h)
  return { canvas, ctx }
}

// Zone de l'étiquette dans l'image : { x, y, w, h } en proportions, ou null si rien de convaincant
function findLabel(bitmap) {
  const scale = ANALYSIS / Math.max(bitmap.width, bitmap.height)
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)
  const { ctx } = draw(bitmap, w, h)
  const px = ctx.getImageData(0, 0, w, h).data
  // Pixel « papier » : clair et peu saturé (le crème, le blanc ; pas le verre sombre ni le bois)
  const paper = new Uint8Array(w * h)
  for (let i = 0; i < w * h; i++) {
    const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2]
    const max = Math.max(r, g, b), min = Math.min(r, g, b)
    paper[i] = max > 150 && max - min < 70 ? 1 : 0
  }
  // Composantes connexes (4-voisins) ; on garde la plus grande, pondérée par sa proximité du centre
  const seen = new Int32Array(w * h).fill(-1)
  let best = null
  const stack = []
  for (let start = 0; start < w * h; start++) {
    if (!paper[start] || seen[start] !== -1) continue
    let area = 0, minX = w, minY = h, maxX = 0, maxY = 0
    stack.push(start)
    seen[start] = start
    while (stack.length) {
      const i = stack.pop()
      const x = i % w, y = (i / w) | 0
      area++
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
      for (const j of [i - 1, i + 1, i - w, i + w]) {
        if (j < 0 || j >= w * h || seen[j] !== -1 || !paper[j]) continue
        if ((j === i - 1 && x === 0) || (j === i + 1 && x === w - 1)) continue
        seen[j] = start
        stack.push(j)
      }
    }
    const bw = maxX - minX + 1, bh = maxY - minY + 1
    // Une étiquette est assez grande, remplit bien son cadre, et n'est pas toute l'image (un mur, un plan de travail)
    const fill = area / (bw * bh)
    if (area < w * h * 0.03 || fill < 0.45 || bw > w * 0.95) continue
    const cx = (minX + maxX) / 2 / w - 0.5
    const cy = (minY + maxY) / 2 / h - 0.5
    const score = area * fill * (1 - Math.min(0.8, Math.hypot(cx, cy)))
    if (!best || score > best.score) best = { score, minX, minY, maxX, maxY }
  }
  if (!best) return null
  const margin = 0.02
  const x = Math.max(0, best.minX / w - margin)
  const y = Math.max(0, best.minY / h - margin)
  return { x, y, w: Math.min(1 - x, (best.maxX - best.minX + 1) / w + 2 * margin), h: Math.min(1 - y, (best.maxY - best.minY + 1) / h + 2 * margin) }
}

// Une zone de la photo, agrandie, passée au canal minimum, contraste étiré (2 % des extrêmes ignorés)
function render(bitmap, zone) {
  const sx = zone.x * bitmap.width, sy = zone.y * bitmap.height
  const sw = zone.w * bitmap.width, sh = zone.h * bitmap.height
  const scale = TARGET / Math.max(sw, sh)
  const w = Math.round(sw * scale), h = Math.round(sh * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, w, h)
  const img = ctx.getImageData(0, 0, w, h)
  const px = img.data
  const hist = new Uint32Array(256)
  for (let i = 0; i < px.length; i += 4) {
    const v = Math.min(px[i], px[i + 1], px[i + 2])
    px[i] = v
    hist[v]++
  }
  const total = px.length / 4
  let lo = 0, hi = 255, acc = 0
  for (; lo < 255 && (acc += hist[lo]) < total * 0.02; lo++);
  acc = 0
  for (; hi > 0 && (acc += hist[hi]) < total * 0.02; hi--);
  const range = Math.max(1, hi - lo)
  for (let i = 0; i < px.length; i += 4) {
    const v = Math.max(0, Math.min(255, ((px[i] - lo) / range) * 255))
    px[i] = px[i + 1] = px[i + 2] = v
  }
  ctx.putImageData(img, 0, 0)
  return trimDark(canvas)
}

// Retire les bandes sombres autour de l'étiquette (le verre de la bouteille, le fond) : laissées, elles
// faussent le seuil noir/blanc du moteur de lecture, qui efface alors le texte avec le papier.
function trimDark(canvas) {
  const { width: W, height: H } = canvas
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  const px = ctx.getImageData(0, 0, W, H).data
  const medianOf = (values) => { values.sort((a, b) => a - b); return values[values.length >> 1] }
  const rows = Array.from({ length: H }, (_, y) => { const v = []; for (let x = 0; x < W; x += 4) v.push(px[(y * W + x) * 4]); return medianOf(v) })
  const cols = Array.from({ length: W }, (_, x) => { const v = []; for (let y = 0; y < H; y += 4) v.push(px[(y * W + x) * 4]); return medianOf(v) })
  // la plus longue suite de lignes « papier » (claires), en tolérant de petits trous
  const span = (values) => {
    const level = [...values].sort((a, b) => a - b)[Math.floor(values.length * 0.9)]
    const ok = values.map(v => v > level * 0.6)
    const gap = Math.max(2, Math.round(values.length * 0.03))
    let best = [0, values.length - 1], bestLen = 0, start = -1, holes = 0
    for (let i = 0; i <= ok.length; i++) {
      if (i < ok.length && ok[i]) { if (start < 0) start = i; holes = 0; continue }
      if (start >= 0 && i < ok.length && ++holes <= gap) continue
      if (start >= 0) { const end = i - holes - (i < ok.length ? 0 : 0); if (end - start > bestLen) { bestLen = end - start; best = [start, end] } }
      start = -1; holes = 0
    }
    return bestLen > values.length * 0.25 ? best : [0, values.length - 1]
  }
  const [y0, y1] = span(rows)
  const [x0, x1] = span(cols)
  if (y0 === 0 && x0 === 0 && y1 >= H - 2 && x1 >= W - 2) return canvas
  const out = document.createElement('canvas')
  out.width = x1 - x0 + 1
  out.height = y1 - y0 + 1
  out.getContext('2d').drawImage(canvas, x0, y0, out.width, out.height, 0, 0, out.width, out.height)
  return out
}

// Texte lu sur une photo (chaîne brute, lignes séparées par des retours à la ligne).
// On lit l'étiquette recadrée, puis la photo entière si le repérage a échoué : les deux textes
// sont donnés ensemble au moteur de connaissances, qui n'y cherche que ce qu'il connaît.
// onProgress({ stage: 'loading' | 'reading', progress: 0..1 })
// isEnough(texte lu jusqu'ici) : vrai quand l'essentiel est trouvé → on arrête de relire (gain de temps sur iPhone)
export async function readPhotoText(blob, onProgress, isEnough = () => false) {
  progressListener = (m) => {
    if (!onProgress) return
    const loading = /load|initializ/i.test(m.status ?? '')
    onProgress({ stage: loading ? 'loading' : 'reading', progress: m.progress ?? 0 })
  }
  try {
    const worker = await getWorker()
    const bitmap = await createImageBitmap(blob)
    const label = findLabel(bitmap)
    // L'étiquette repérée, et une bande centrale de secours (le repérage peut se tromper de zone claire)
    const zones = [...(label ? [label] : []), { x: 0.12, y: 0.2, w: 0.76, h: 0.8 }]
    // Deux façons de découper le texte : en colonne (lignes d'une étiquette) et « texte épars »
    const modes = ['4', '11']
    const texts = []
    for (const zone of zones) {
      const canvas = render(bitmap, zone)
      // En développement : garder les images préparées pour comprendre un échec
      if (import.meta.env.DEV) (window.__ocrDebug ??= []).push({ zone, image: canvas.toDataURL('image/jpeg', 0.7) })
      for (const mode of modes) {
        await worker.setParameters({ tessedit_pageseg_mode: mode })
        const { data } = await worker.recognize(canvas)
        texts.push(data.text ?? '')
      }
      // les deux modes d'une zone se complètent (le producteur mieux lu par l'un, le millésime par l'autre)
      if (isEnough(texts.join('\n'))) break
    }
    bitmap.close?.()
    return texts.join('\n')
  } finally {
    progressListener = null
  }
}

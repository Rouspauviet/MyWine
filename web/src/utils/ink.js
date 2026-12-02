// L'encre du carnet : de petits outils de dessin partagés par le logogramme et les gouttes de robe.
// Déterministes : une même graine donne toujours la même forme.

// Petit générateur pseudo-aléatoire, déterministe pour une même graine
export function randomFrom(seed) {
  let h = 2166136261
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h += 0x6D2B79F5
    let t = h
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Épaisseur du trait qui varie doucement le long du cercle
export function waviness(rand) {
  const waves = [2, 3, 5, 7].map(k => ({ k, a: 0.6 + rand(), p: rand() * 6.28 }))
  return (t) => waves.reduce((s, w) => s + w.a * Math.sin(w.k * t + w.p) / w.k, 0)
}


// Une goutte de vin séchée sur le papier : un contour presque rond, un peu irrégulier
export function stainPath(seed, cx = 50, cy = 50, r = 40, points = 64) {
  const wave = waviness(randomFrom(seed))
  const out = []
  for (let i = 0; i < points; i++) {
    const a = (2 * Math.PI * i) / points
    const rr = r * (1 + 0.09 * wave(a))
    out.push(`${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`)
  }
  return 'M' + out.join(' L') + 'Z'
}

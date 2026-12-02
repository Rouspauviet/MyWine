// Le logogramme de MyWine (décision 2026-12-03-logogramme) : le rond laissé par un verre sur la page
// du carnet, tracé à l'encre, ouvert comme une question, avec une goutte détachée.
// Dessiné ici (aucune image à charger) ; chaque `seed` donne une trace unique, stable d'un affichage à l'autre.
//   progress : part du rond déjà tracée (0 à 1) — la révélation le trace au fil des réponses
//   closed   : la goutte tombe et le cercle se ferme — la question a sa réponse
//   ink      : bords d'encre irréguliers (pour les grandes tailles ; inutile en vignette)
import { useId, useMemo } from 'react'

const CX = 256, CY = 262, R = 158
const GAP = [-62, -18]                       // l'ouverture, en degrés (en haut à droite)
const ARC = 360 - (GAP[1] - GAP[0])          // ce que couvre le trait

// Petit générateur pseudo-aléatoire, déterministe pour une même graine
function randomFrom(seed) {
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
function waviness(rand) {
  const waves = [2, 3, 5, 7].map(k => ({ k, a: 0.6 + rand(), p: rand() * 6.28 }))
  return (t) => waves.reduce((s, w) => s + w.a * Math.sin(w.k * t + w.p) / w.k, 0)
}

// Le trait plein, d'un angle à l'autre, effilé aux deux bouts
function strokePath(rand, from, to, r = R, base = 26, vary = 18, steps = 160) {
  const wave = waviness(rand)
  const outer = [], inner = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const a = (from + (to - from) * t) * Math.PI / 180
    const taper = Math.min(1, t * 6, (1 - t) * 5)
    const w = Math.max(2, (base + vary * wave(a)) * taper)
    outer.push([CX + (r + w / 2) * Math.cos(a), CY + (r + w / 2) * Math.sin(a)])
    inner.push([CX + (r - w / 2) * Math.cos(a), CY + (r - w / 2) * Math.sin(a)])
  }
  return 'M' + [...outer, ...inner.reverse()].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L') + 'Z'
}

// Taches et gouttelettes projetées autour du trait
function splashes(rand, count) {
  const out = []
  for (let i = 0; i < count; i++) {
    const deg = 20 + rand() * 260, a = deg * Math.PI / 180, side = rand() < 0.33 ? -1 : 1
    const d = 10 + rand() * 12
    const x = CX + (R + side * d) * Math.cos(a), y = CY + (R + side * d) * Math.sin(a)
    out.push({ kind: 'blot', x, y, rx: 8 + rand() * 8, ry: 4 + rand() * 4, rot: deg + 90 })
    const n = 2 + Math.floor(rand() * 3)
    for (let k = 0; k < n; k++) {
      const dd = d + 14 + rand() * 26, aa = a + (rand() - 0.5) * 0.16
      out.push({ kind: 'dot', x: CX + (R + side * dd) * Math.cos(aa), y: CY + (R + side * dd) * Math.sin(aa), r: 1.8 + rand() * 2.7 })
    }
  }
  return out
}

const DROP = 'M384 100 C394 117 401 127 401 139 A17 17 0 0 1 367 139 C367 127 374 117 384 100Z'

export default function Logogram({ seed = 'mywine', size, color = 'var(--primary)', progress = 1, closed = false, drop = true, ink = false, splash = 3, lining = true, faded = false, className = '', title }) {
  const id = useId().replace(/:/g, '')
  const shape = useMemo(() => {
    const rand = randomFrom(seed)
    return {
      ring: strokePath(rand, GAP[1], GAP[0] + 360),
      lining: strokePath(rand, GAP[1] + 6, GAP[0] + 354, R - 22, 5, 3),
      join: strokePath(rand, GAP[0] - 8, GAP[1] + 8, R, 22, 8, 40),
      splashes: splashes(rand, splash),
    }
  }, [seed, splash])
  const traced = Math.max(0, Math.min(1, progress)) * ARC / 360
  return (
    <svg className={`logogram ${closed ? 'closed' : ''} ${faded ? 'faded' : ''} ${className}`} viewBox="0 0 512 512"
      style={{ color, width: size, height: size }} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        {ink && (
          <filter id={`ink${id}`} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" />
            <feDisplacementMap in="SourceGraphic" scale="9" />
          </filter>
        )}
        {/* le rond se trace : un masque qui avance le long du cercle, depuis le bord de l'ouverture */}
        <mask id={`trace${id}`}>
          <circle className="logogram-trace" cx={CX} cy={CY} r={R} fill="none" stroke="white" strokeWidth="110" pathLength="1"
            strokeDasharray="1 1" strokeDashoffset={1 - traced} transform={`rotate(${GAP[1] - 4} ${CX} ${CY})`} />
        </mask>
      </defs>
      <g filter={ink ? `url(#ink${id})` : undefined} fill="currentColor">
        <g mask={`url(#trace${id})`}>
          <path d={shape.ring} />
          {lining && <path d={shape.lining} opacity=".4" />}
          {shape.splashes.map((s, i) => s.kind === 'blot'
            ? <ellipse key={i} cx={s.x} cy={s.y} rx={s.rx} ry={s.ry} transform={`rotate(${s.rot.toFixed(0)} ${s.x.toFixed(1)} ${s.y.toFixed(1)})`} />
            : <circle key={i} cx={s.x} cy={s.y} r={s.r} />)}
        </g>
        <path className="logogram-join" d={shape.join} pathLength="1" />
        {drop && <path className="logogram-drop" d={DROP} />}
      </g>
    </svg>
  )
}

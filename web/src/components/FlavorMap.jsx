// Carte des saveurs — les cépages d'une couleur placés selon leur matière (horizontal) et leur
// fraîcheur (vertical). Deux cépages proches se ressemblent en bouche, et se confondent à l'aveugle.
// On y pose ce que le dégustateur a perçu (`you`), la vraie bouteille (`real`) ou son journal (`counts`).
// Ne montre que la base de connaissances : rien ici ne peut révéler la bouteille d'une dégustation.
import { useId } from 'react'
import { GRAPES } from '../data/vues'
import { FLAVOR_AXES } from '../utils/profile'
import { grapeDistribution, splatOf } from '../utils/distribution'

// Chaque cépage est une tache floue (décision 2026-12-04-profil-continu) : son centre est la moyenne de ses
// appellations, sa forme leur dispersion — penchée quand matière et fraîcheur vont ensemble.
const WIDTH = 320
const HEIGHT = 300
const PAD = { left: 12, right: 12, top: 22, bottom: 24 }
const RANGE = [0.5, 5.5]   // un peu au-delà de 1 à 5 : rien ne colle au bord du cadre
const DOT = 3
const DOT_STEP = 3
const DOT_MAX = 13
const LABEL_WIDTH = 6.2    // largeur moyenne d'un caractère, pour estimer la place d'un nom
const LABEL_HEIGHT = 13
const RELAX_ROUNDS = 24
const SPREAD = { real: 2.2, other: 1.1 }   // taille des taches, en écarts-types

const SX = (WIDTH - PAD.left - PAD.right) / (RANGE[1] - RANGE[0])
const SY = (HEIGHT - PAD.top - PAD.bottom) / (RANGE[1] - RANGE[0])
const px = (value) => PAD.left + (value - RANGE[0]) * SX
const py = (value) => HEIGHT - PAD.bottom - (value - RANGE[0]) * SY
const clamp = (v, min, max) => Math.min(Math.max(v, min), max)

// Les taches d'une couleur, calculées une fois
function splats(color) {
  return GRAPES.filter(g => g.color === color).map(grape => {
    const dist = grapeDistribution(grape.name)
    if (!dist) return null
    const s = splatOf(dist)
    return { name: grape.name, x: px(s.x), y: py(s.y), rx: s.sx * SX, ry: s.sy * SY, angle: -s.angle, half: (grape.name.length * LABEL_WIDTH) / 2 }
  }).filter(Boolean)
}
const SPLATS = { rouge: splats('rouge'), blanc: splats('blanc') }

// Place les noms montrés : chacun au-dessus de son centre, écarté des autres et gardé dans le cadre
function layout(points, avoid) {
  const labels = points.map(p => ({ ...p, labelX: clamp(p.x, PAD.left + p.half + 2, WIDTH - PAD.right - p.half - 2), labelY: p.y - 9 }))
  for (let round = 0; round < RELAX_ROUNDS; round++) {
    for (let i = 0; i < labels.length; i++) {
      for (let j = i + 1; j < labels.length; j++) {
        const a = labels[i], b = labels[j]
        if (Math.abs(a.labelX - b.labelX) > a.half + b.half + 4 || Math.abs(a.labelY - b.labelY) > LABEL_HEIGHT) continue
        const push = (LABEL_HEIGHT - Math.abs(a.labelY - b.labelY)) / 2 + 0.5
        const up = a.labelY <= b.labelY ? a : b
        const down = up === a ? b : a
        up.labelY -= push
        down.labelY += push
      }
      // le repère « Toi » et son nom ne sont jamais recouverts
      const l = labels[i]
      if (avoid && Math.abs(l.labelX - avoid.x) < l.half + 12 && Math.abs(l.labelY - avoid.y) < LABEL_HEIGHT + 4) l.labelY += l.labelY < avoid.y ? -2 : 2
    }
  }
  return labels.map(l => ({ ...l, labelY: clamp(l.labelY, PAD.top + 10, HEIGHT - PAD.bottom - 4) }))
}

export default function FlavorMap({ color, you, real, near = [], counts, onPick }) {
  const id = useId().replace(/:/g, '')
  const points = SPLATS[color]
  if (!points) return null
  const axes = FLAVOR_AXES[color]
  const realPoint = points.find(p => p.name === real) ?? null
  const youAt = you ? { x: px(you.x), y: py(you.y) } : null
  const kindOf = (p) => (p.name === real ? 'real' : counts?.[p.name] ? 'visited' : near.includes(p.name) ? 'near' : counts || real || you ? 'idle' : 'plain')
  const radiusOf = (p) => (counts?.[p.name] ? Math.min(DOT + DOT_STEP * Math.sqrt(counts[p.name]), DOT_MAX) : p.name === real ? 5 : DOT)
  // Seuls les noms utiles sont écrits (le vrai cépage, les voisins, ceux du journal) ; sans contexte, tous
  const named = points.filter(p => ['real', 'near', 'visited', 'plain'].includes(kindOf(p)))
  const labels = layout(named, youAt && { x: youAt.x, y: youAt.y + 16 })

  const label = [
    `Carte des saveurs des ${color === 'rouge' ? 'rouges' : 'blancs'}`,
    real && `la bouteille : ${real}`,
    you && 'ta perception y est placée',
  ].filter(Boolean).join(', ')

  const ellipse = (p, spread, extra = {}) => (
    <ellipse cx={p.x} cy={p.y} rx={p.rx * spread} ry={p.ry * spread} transform={`rotate(${p.angle.toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)})`} {...extra} />
  )

  return (
    <svg className="flavor" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={label}>
      <defs>
        <radialGradient id={`splat${id}`}><stop className="splat-core" offset="0" /><stop className="splat-edge" offset="1" /></radialGradient>
        <radialGradient id={`splatReal${id}`}><stop className="splat-core real" offset="0" /><stop className="splat-mid real" offset="0.5" /><stop className="splat-edge real" offset="1" /></radialGradient>
        <clipPath id={`frame${id}`}><rect x={PAD.left} y={PAD.top} width={WIDTH - PAD.left - PAD.right} height={HEIGHT - PAD.top - PAD.bottom} rx="10" /></clipPath>
      </defs>
      <rect className="flavor-frame" x={PAD.left} y={PAD.top} width={WIDTH - PAD.left - PAD.right} height={HEIGHT - PAD.top - PAD.bottom} rx="10" />
      <line className="flavor-axis" x1={px(3)} y1={PAD.top} x2={px(3)} y2={HEIGHT - PAD.bottom} />
      <line className="flavor-axis" x1={PAD.left} y1={py(3)} x2={WIDTH - PAD.right} y2={py(3)} />
      <text className="flavor-end" x={PAD.left} y={HEIGHT - 7}>← {axes.x[0]}</text>
      <text className="flavor-end" x={WIDTH - PAD.right} y={HEIGHT - 7} textAnchor="end">{axes.x[1]} →</text>
      <text className="flavor-end" x={PAD.left} y={14}>↑ {axes.y[1]}</text>
      <text className="flavor-end inside" x={PAD.left + 6} y={HEIGHT - PAD.bottom - 6}>↓ {axes.y[0]}</text>

      <g clipPath={`url(#frame${id})`}>
        {points.filter(p => p !== realPoint).map(p => (
          <g key={p.name} className={`flavor-splat ${kindOf(p)}`}>{ellipse(p, SPREAD.other, { fill: `url(#splat${id})` })}</g>
        ))}
        {realPoint && (
          <g className="flavor-splat real">
            {ellipse(realPoint, SPREAD.real, { fill: `url(#splatReal${id})` })}
            {ellipse(realPoint, 1, { className: 'splat-outline' })}
          </g>
        )}
      </g>
      {youAt && realPoint && <line className="map-link" x1={youAt.x} y1={youAt.y} x2={realPoint.x} y2={realPoint.y} />}
      {points.map(p => {
        const kind = kindOf(p)
        return (
          <g key={p.name} className={`flavor-grape ${kind}`} onClick={onPick ? () => onPick(p.name) : undefined}>
            {onPick && <circle className="map-hit" cx={p.x} cy={p.y} r="16" />}
            {kind !== 'idle' && <circle className="flavor-dot" cx={p.x} cy={p.y} r={radiusOf(p)} />}
          </g>
        )
      })}
      {labels.map(l => (
        <text key={l.name} className={`flavor-name ${kindOf(l)}`} x={l.labelX} y={l.labelY} textAnchor="middle"
          onClick={onPick ? () => onPick(l.name) : undefined}>{l.name}</text>
      ))}
      {youAt && (
        <g className="flavor-you">
          <circle cx={youAt.x} cy={youAt.y} r="7" />
          <text x={youAt.x} y={youAt.y + 20} textAnchor="middle">Toi</text>
        </g>
      )}
    </svg>
  )
}

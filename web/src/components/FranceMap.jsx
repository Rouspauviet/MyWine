// Carte de France des régions viticoles — deux usages :
//   Comparaison : `real` (région de la bouteille) et `guess` (région supposée), reliées par un trait
//   Révélation  : `zoom` en plus — la carte se cadre en douceur sur la bouteille et ton idée (décision 2026-12-10)
//   Mon palais  : `counts` (bouteilles par région), la taille du point suit le nombre ; `onPick` au toucher
import { useEffect, useRef, useState } from 'react'
import { OUTLINES, MAP_REGIONS, MAP_WIDTH, MAP_HEIGHT } from '../data/franceMap'
import { normalize } from '../utils/text'

const DOT = 4          // point d'une région non concernée
const DOT_ACTIVE = 8   // région mise en avant
const DOT_STEP = 3     // agrandissement par bouteille (en racine carrée)
const DOT_MAX = 15

const FULL = [0, 0, MAP_WIDTH, MAP_HEIGHT]
const ZOOM_PAD = 40     // marge autour des points cadrés
const ZOOM_MIN = 190    // largeur minimale du cadre (on garde la France autour)
const ZOOM_MS = 1100

// Cadre carré autour des points, gardé dans la carte
function frameOf(points) {
  const xs = points.map(p => p.x), ys = points.map(p => p.y)
  const size = Math.max(ZOOM_MIN, Math.max(...xs) - Math.min(...xs) + 2 * ZOOM_PAD, Math.max(...ys) - Math.min(...ys) + 2 * ZOOM_PAD)
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2
  const clamp = (v, max) => Math.min(Math.max(v, 0), Math.max(max - size, 0))
  return [clamp(cx - size / 2, MAP_WIDTH), clamp(cy - size / 2, MAP_HEIGHT), size, size]
}

// Le cadre glisse de la France entière jusqu'au cadre visé (sans animation si le mouvement est réduit)
function useFrame(target) {
  const [box, setBox] = useState(FULL)
  const from = useRef(FULL)
  const key = target.join(',')
  useEffect(() => {
    const start = from.current
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (still) { from.current = target; setBox(target); return }
    let raf, t0
    const tick = (t) => {
      t0 ??= t
      const k = Math.min((t - t0) / ZOOM_MS, 1)
      const e = 1 - Math.pow(1 - k, 3)
      const now = start.map((v, i) => v + (target[i] - v) * e)
      from.current = now; setBox(now)
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return box
}

const same = (a, b) => !!a && !!b && normalize(a) === normalize(b)

// `marked` : simple liste de régions à mettre en avant (fiche cépage)
export default function FranceMap({ real, guess, counts, marked, selected, onPick, zoom }) {
  const find = (name) => MAP_REGIONS.find(r => same(r.name, name)) ?? null
  const realPoint = find(real)
  const guessPoint = find(guess)
  const apart = realPoint && guessPoint && realPoint !== guessPoint
  const box = useFrame(zoom && realPoint ? frameOf([realPoint, guessPoint].filter(Boolean)) : FULL)
  // u : une unité d'écran dans le dessin ; zoomé, points et noms gardent leur taille à l'écran
  const u = box[2] / MAP_WIDTH

  const radiusOf = (region) => {
    if (counts) {
      const n = counts[region.name] ?? 0
      return n ? Math.min(DOT + DOT_STEP * Math.sqrt(n), DOT_MAX) : DOT
    }
    if (marked?.some(name => same(name, region.name))) return DOT_ACTIVE
    return (region === realPoint || region === guessPoint ? DOT_ACTIVE : DOT) * u
  }
  const kindOf = (region) => {
    if (counts) return (counts[region.name] ?? 0) > 0 ? (same(region.name, selected) ? 'real' : 'visited') : 'idle'
    if (marked?.some(name => same(name, region.name))) return 'visited'
    if (region === realPoint) return 'real'
    if (region === guessPoint) return 'guess'
    return 'idle'
  }

  const label = [
    real && `Région de la bouteille : ${real}`,
    guess && `Ton hypothèse : ${guess}`,
    counts && `Régions goûtées : ${Object.keys(counts).join(', ') || 'aucune'}`,
    marked && `Régions : ${marked.join(', ')}`,
  ].filter(Boolean).join('. ')

  return (
    <svg className={`map ${zoom ? 'zoom' : ''}`} viewBox={box.join(' ')} style={zoom ? { '--u': u } : undefined} role="img" aria-label={`Carte de France. ${label}`}>
      {OUTLINES.map((d, i) => <path key={i} className="map-land" d={d} />)}
      {apart && <line className="map-link" x1={guessPoint.x} y1={guessPoint.y} x2={realPoint.x} y2={realPoint.y} />}
      {MAP_REGIONS.map(region => {
        const kind = kindOf(region)
        const r = radiusOf(region)
        const named = kind !== 'idle'
        const left = region.side === 'left'
        const below = region.side === 'below'
        const nameX = below ? region.x : region.x + (left ? -r - 4 * u : r + 4 * u)
        const nameY = below ? region.y + r + 12 * u : region.y + (4 + region.dy) * u
        return (
          <g key={region.name} className={`map-region ${kind}`} onClick={onPick && named ? () => onPick(region.name) : undefined}>
            {/* Zone de toucher plus large que le point */}
            {onPick && named && <circle className="map-hit" cx={region.x} cy={region.y} r={Math.max(r, 18)} />}
            <circle className="map-dot" cx={region.x} cy={region.y} r={r} />
            {named && (
              <text className="map-name" x={nameX} y={nameY} textAnchor={below ? 'middle' : left ? 'end' : 'start'}>
                {region.name}{counts ? ` · ${counts[region.name]}` : ''}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

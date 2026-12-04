// Carte des saveurs (décision 2026-12-05-carte-des-saveurs-v2) — « à quoi ressemble ce cépage en bouche, et avec
// quoi le confond-on ? ». Une carte par type de vin dégusté (rouge, blanc, rosé, bulles), avec les raisins qui
// le font, blancs ou noirs (point plein = raisin noir, anneau = raisin blanc).
//   real  : le cépage de la bouteille — tache pleine, à la couleur du vin, nommée
//   guess : la piste du dégustateur — contour en pointillé · near : des voisins — contour léger
//   you   : { x, y } ce que le dégustateur a perçu — un point d'encre
// Mon palais (décision 2026-12-06-mon-palais-ce-que-tu-aimes) :
//   likedZone : { x, y, sx, sy } « Ce que tu aimes » — la tache pleine, nommée, à la place d'un cépage
//   mine  : [{ x, y, liked }] tes bouteilles — points d'encre (pleins : aimées)
//   named : cépages nommés sans tache (« à essayer »), si la place le permet
//   fog   : la carte sous brouillard ; chaque bouteille de `mine` en dégage les alentours, seuls ces cépages sont nommés
// Une tache = un cépage nommé ; les autres cépages sont de petits points, seuls les plus courants sont nommés.
// Ne montre que la base de connaissances : rien ici ne peut révéler la bouteille d'une dégustation (règle 5).
import { useId, useMemo } from 'react'
import { contours as d3contours } from 'd3-contour'
import { FLAVOR_AXES } from '../utils/profile'
import { grapesOf, grapeSplat } from '../utils/distribution'
import { grapeNamed } from '../data/knowledgeBase'

export const WIDTH = 320
export const HEIGHT = 300
export const PAD = { left: 10, right: 10, top: 20, bottom: 24 }
const MARGIN = 0.6         // marge autour des cépages : chaque carte est cadrée sur les siens
const LANDMARKS = 7        // cépages repères nommés, parmi les plus présents
const CORE = 1             // contour de la tache : le cœur (1 écart-type, « la plupart de ces vins »)
const GLOW = 1.6           // le dégradé s'éteint juste après
const CHAR = { big: 9.6, small: 8 }   // largeur moyenne d'une lettre en Gloock (mesurée : jusqu'à 10,7 et 7,9), pour estimer la place d'un nom
const LINE = 15
const YOU_CLEAR = 28       // l'air laissé autour de « Toi » (son halo et son nom) : aucun nom de cépage n'y entre
const NEAR_RING = 24       // un repère peut s'éloigner jusqu'au 2e cercle (34) quand « Toi » est sur la carte
const TAP = 26             // rayon de toucher autour d'un cépage (unités de la carte, ≈ 50 px à l'écran)
const HOLE = 44            // rayon dégagé autour d'une bouteille bue (px), bord adouci
// Où essayer de poser un nom autour de son point : au-dessus, en dessous, à droite, à gauche, plus loin
const SPOTS = [[0, -8, 'middle'], [0, 15, 'middle'], [7, 4, 'start'], [-7, 4, 'end'], [0, -19, 'middle'], [0, 26, 'middle']]
// Pour un nom qui doit figurer (proche, piste, bouteille) : plus loin, tout autour, relié à son point par un trait
const RING = [22, 34, 48, 64, 82, 100].flatMap(r => [-90, 90, 0, 180, -45, -135, 45, 135, -65, -115, 65, 115].map(a => {
  const dx = Math.round(Math.cos(a * Math.PI / 180) * r), dy = Math.round(Math.sin(a * Math.PI / 180) * r * 0.8)
  return [dx, dy + 4, Math.abs(dx) < 6 ? 'middle' : dx > 0 ? 'start' : 'end', true]
}))

// Plusieurs bouteilles du même cépage sont au même endroit : on les écarte un peu, en spirale, pour les compter
const jitter = (i) => ({ dx: i ? Math.cos(i * 2.4) * Math.sqrt(i) * 3 : 0, dy: i ? Math.sin(i * 2.4) * Math.sqrt(i) * 3 : 0 })

// Cadrage et positions d'un type de vin, calculés une fois
const FRAMES = new Map()
export function frameOf(type) {
  if (!FRAMES.has(type)) {
    const grapes = grapesOf(type).map(dist => ({ dist, ...grapeSplat(dist.name, type), skin: grapeNamed(dist.name)?.couleur ?? 'blanc' }))
    if (!grapes.length) { FRAMES.set(type, null); return null }
    const xs = grapes.map(g => g.x), ys = grapes.map(g => g.y)
    const x0 = Math.max(0.5, Math.min(...xs) - MARGIN), x1 = Math.min(5.5, Math.max(...xs) + MARGIN)
    const y0 = Math.max(0.5, Math.min(...ys) - MARGIN), y1 = Math.min(5.5, Math.max(...ys) + MARGIN)
    const sx = (WIDTH - PAD.left - PAD.right) / (x1 - x0), sy = (HEIGHT - PAD.top - PAD.bottom) / (y1 - y0)
    const px = (v) => PAD.left + (v - x0) * sx
    const py = (v) => HEIGHT - PAD.bottom - (v - y0) * sy
    // Courbes de niveau : là où les cépages de ce type se tassent (densité des taches, pondérée par leur place)
    const NX = 64, NY = 60, W0 = PAD.left, H0 = PAD.top, WW = WIDTH - PAD.left - PAD.right, HH = HEIGHT - PAD.top - PAD.bottom
    const values = new Float64Array(NX * NY)
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const X = x0 + (i + 0.5) / NX * (x1 - x0), Y = y1 - (j + 0.5) / NY * (y1 - y0)
      let sum = 0
      for (const g of grapes) {
        const dx = (X - g.x) / (g.sx * 0.85), dy = (Y - g.y) / (g.sy * 0.85)
        sum += Math.sqrt((g.dist.weight ?? 1) + 1) * Math.exp(-0.5 * (dx * dx + dy * dy))
      }
      values[j * NX + i] = sum
    }
    const top = Math.max(...values)
    const toPath = (rings) => rings.map(ring => 'M' + ring.map(([i, j]) => `${(W0 + i / NX * WW).toFixed(1)} ${(H0 + j / NY * HH).toFixed(1)}`).join('L') + 'Z').join('')
    const levels = d3contours().size([NX, NY]).smooth(true).thresholds([1, 2, 3, 4, 5, 6, 7].map(k => top * k / 8))(values)
      .map((c, k) => ({ k, d: c.coordinates.map(toPath).join('') }))
    FRAMES.set(type, {
      px, py, levels,
      grapes: grapes.map(g => ({ name: g.dist.name, skin: g.skin, x: px(g.x), y: py(g.y), rx: g.sx * sx, ry: g.sy * sy, angle: -g.angle })),
    })
  }
  return FRAMES.get(type)
}

// Pose les noms un à un, dans l'ordre d'importance : jamais hors du cadre, jamais sur un autre nom ni sur « Toi ».
// Un nom important (`force`) est posé quoi qu'il arrive ; un repère sans place est simplement omis.
// `blocked[0]` est la place de « Toi » : quand il est là, chaque nom peut s'éloigner de son point (relié par un trait)
// pour lui laisser de l'air ; un nom obligé ne le recouvre jamais, quitte à toucher un autre nom.
export function placeLabels(items, blocked) {
  const boxes = [...blocked]
  const you = blocked[0] ?? null
  const clearOfYou = (b) => !you || b[2] < you[0] || b[0] > you[2] || b[3] < you[1] || b[1] > you[3]
  const inside = (b) => b[0] >= PAD.left + 3 && b[2] <= WIDTH - PAD.right - 3 && b[1] >= PAD.top + 3 && b[3] <= HEIGHT - PAD.bottom - 3
  const free = (b) => boxes.every(o => b[2] < o[0] || b[0] > o[2] || b[3] < o[1] || b[1] > o[3])
  const out = []
  for (const it of items) {
    const w = it.name.length * (it.big || it.kind === 'near' ? CHAR.big : CHAR.small)
    // un repère voisin de « Toi » peut s'écarter de son point ; les autres restent collés au leur
    const byYou = you && Math.abs(it.x - (you[0] + you[2]) / 2) < 2 * YOU_CLEAR && Math.abs(it.y - (you[1] + you[3]) / 2) < 2 * YOU_CLEAR
    const tries = (it.force ? [...SPOTS, ...RING] : byYou ? [...SPOTS, ...RING.slice(0, NEAR_RING)] : SPOTS).map(([dx, dy, anchor, leader]) => {
      const left = it.x + dx - (anchor === 'middle' ? w / 2 : anchor === 'end' ? w : 0)
      const h = it.big || it.kind === 'near' ? LINE + 4 : LINE   // un grand nom monte plus haut que sa ligne
      return { x: it.x + dx, y: it.y + dy, anchor, leader, box: [left - 2, it.y + dy - h + 2, left + w + 2, it.y + dy + 4] }
    })
    let spot = tries.find(t => inside(t.box) && free(t.box))
    if (!spot && it.force) {
      // dans le cadre à tout prix, quitte à toucher un autre nom
      const t = tries.find(x => inside(x.box) && clearOfYou(x.box)) ?? tries[0]
      const shift = Math.max(PAD.left + 3 - t.box[0], 0) - Math.max(t.box[2] - (WIDTH - PAD.right - 3), 0)
      spot = { ...t, x: t.x + shift, box: [t.box[0] + shift, t.box[1], t.box[2] + shift, t.box[3]] }
    }
    if (!spot) continue
    boxes.push(spot.box)
    out.push({ ...it, lx: spot.x, ly: spot.y, anchor: spot.anchor, leader: spot.leader })
  }
  return out
}

// onPlace(point, final) : on glisse son point sur la carte (décision 2026-12-10-la-page-du-verre) ; point en unités 1 à 5
export default function FlavorMap({ color, you, real, guess, near = [], likedZone = null, mine = [], named = [], fog = false, onPick, onPlace }) {
  const id = useId().replace(/:/g, '')
  const frame = frameOf(color)
  const realName = grapeNamed(real)?.nom ?? real
  const guessName = grapeNamed(guess)?.nom ?? guess
  const nearNames = near.map(n => grapeNamed(n)?.nom ?? n)
  const namedNames = named.map(n => grapeNamed(n)?.nom ?? n)
  const zoneAt = likedZone && frame ? { name: 'Ce que tu aimes', x: frame.px(likedZone.x), y: frame.py(likedZone.y), rx: likedZone.sx * (frame.px(1) - frame.px(0)), ry: likedZone.sy * (frame.py(0) - frame.py(1)), angle: 0 } : null
  const labels = useMemo(() => {
    if (!frame) return []
    const by = new Map(frame.grapes.map(g => [g.name, g]))
    const youAt = you ? [frame.px(you.x), frame.py(you.y)] : null
    const items = [
      by.get(realName) && { ...by.get(realName), kind: 'real', big: true, force: true },
      guessName !== realName && by.get(guessName) && { ...by.get(guessName), kind: 'guess', big: true, force: true },
      // le nom de la tache se pose au-dessus d'elle : son centre reste aux bouteilles et aux cépages à essayer
      zoneAt && { ...zoneAt, y: zoneAt.y - Math.max(zoneAt.ry, 6), kind: 'real', big: true, force: true },
      ...nearNames.filter(n => n !== realName && n !== guessName && by.get(n)).map(n => ({ ...by.get(n), kind: 'near', force: true })),
      // sous le brouillard : les cépages des bouteilles bues d'abord
      ...(fog ? [...new Set(mine.map(b => b.grape).filter(n => by.get(n) && !namedNames.includes(n)))].map(n => ({ ...by.get(n), kind: 'near', force: true })) : []),
      ...namedNames.filter(n => by.get(n)).map(n => ({ ...by.get(n), kind: fog ? 'try' : 'near' })),   // posés s'il y a la place (listés sous la carte)
      // sous le brouillard, pas d'autres repères : on ne nomme que ce qu'on a bu et ce qui est à essayer
      ...(fog ? [] : frame.grapes.slice(0, LANDMARKS)).filter(g => ![realName, guessName, ...nearNames, ...namedNames].includes(g.name)).map(g => ({ ...g, kind: 'landmark' })),
    ].filter(Boolean)
    return placeLabels(items, youAt ? [[youAt[0] - YOU_CLEAR, youAt[1] - YOU_CLEAR, youAt[0] + YOU_CLEAR, youAt[1] + YOU_CLEAR + 8]] : [])
  }, [frame, realName, guessName, nearNames.join('|'), namedNames.join('|'), likedZone?.x, likedZone?.y, you?.x, you?.y, fog, mine.map(b => b.grape).join('|')])
  if (!frame) return null

  const axes = FLAVOR_AXES[color]
  const realGrape = frame.grapes.find(g => g.name === realName)
  const guessGrape = guessName !== realName ? frame.grapes.find(g => g.name === guessName) : null
  const nearGrapes = frame.grapes.filter(g => nearNames.includes(g.name) && g.name !== realName && g.name !== guessName)
  const keyNames = new Set([realName, guessName, ...nearNames, ...namedNames])
  const youAt = you ? { x: Math.min(Math.max(frame.px(you.x), PAD.left + 8), WIDTH - PAD.right - 8), y: Math.min(Math.max(frame.py(you.y), PAD.top + 8), HEIGHT - PAD.bottom - 8) } : null
  const zone = (g, spread, props) => (
    <ellipse cx={g.x} cy={g.y} rx={Math.max(g.rx * spread, 6)} ry={Math.max(g.ry * spread, 6)}
      transform={`rotate(${g.angle.toFixed(1)} ${g.x.toFixed(1)} ${g.y.toFixed(1)})`} {...props} />
  )
  const label = [
    `Carte des saveurs : ${{ rouge: 'rouges', blanc: 'blancs', rose: 'rosés', petillant: 'bulles' }[color]}`,
    zoneAt && `ce que tu aimes y est placé, avec tes ${mine.length} ${mine.length > 1 ? 'bouteilles' : 'bouteille'}`,
    realGrape && `la bouteille : ${realName}`,
    guessGrape && `ta piste : ${guessName}`,
    you && 'ta perception y est placée',
  ].filter(Boolean).join(', ')

  return (
    <svg className={`flavor type-${color}`} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={label}>
      <defs>
        <radialGradient id={`glow${id}`}><stop className="glow-core" offset="0" /><stop className="glow-mid" offset="0.6" /><stop className="glow-edge" offset="1" /></radialGradient>
        <clipPath id={`frame${id}`}><rect x={PAD.left} y={PAD.top} width={WIDTH - PAD.left - PAD.right} height={HEIGHT - PAD.top - PAD.bottom} rx="12" /></clipPath>
      </defs>
      <rect className="flavor-frame" x={PAD.left} y={PAD.top} width={WIDTH - PAD.left - PAD.right} height={HEIGHT - PAD.top - PAD.bottom} rx="12" />

      <g clipPath={`url(#frame${id})`}>
        {frame.levels.map(l => <path key={l.k} className={`flavor-contour c${l.k}`} d={l.d} />)}
        {nearGrapes.map(g => <g key={g.name}>{zone(g, CORE, { className: 'zone-near' })}</g>)}
        {guessGrape && zone(guessGrape, CORE, { className: 'zone-guess' })}
        {realGrape && <g>{zone(realGrape, GLOW, { fill: `url(#glow${id})` })}{zone(realGrape, CORE, { className: 'zone-real' })}</g>}
        {zoneAt && <g>{zone(zoneAt, GLOW, { fill: `url(#glow${id})` })}{zone(zoneAt, CORE, { className: 'zone-real' })}</g>}
      </g>
      {frame.grapes.map(g => (
        <g key={g.name} className={`flavor-grape skin-${g.skin} ${keyNames.has(g.name) ? 'key' : ''}`}>
          <circle className="flavor-dot" cx={g.x} cy={g.y} r={keyNames.has(g.name) ? 3.6 : 2.4} />
        </g>
      ))}
      {fog && (
        <g clipPath={`url(#frame${id})`}>
          <defs>
            {/* masque : blanc = brouillard ; chaque bouteille le creuse (noir au centre, transparent au bord : les trous s'additionnent) */}
            <radialGradient id={`hole${id}`}><stop offset="0" stopColor="black" /><stop offset="0.5" stopColor="black" /><stop offset="1" stopColor="black" stopOpacity="0" /></radialGradient>
            <mask id={`fog${id}`}>
              <rect x="0" y="0" width={WIDTH} height={HEIGHT} fill="white" />
              {mine.map((b, i) => <circle key={i} cx={frame.px(b.x)} cy={frame.py(b.y)} r={HOLE} fill={`url(#hole${id})`} />)}
            </mask>
          </defs>
          <rect className="flavor-fog" x={PAD.left} y={PAD.top} width={WIDTH - PAD.left - PAD.right} height={HEIGHT - PAD.top - PAD.bottom} mask={`url(#fog${id})`} />
        </g>
      )}
      {mine.map((b, i) => (
        <circle key={i} className={`mine-dot ${b.liked ? 'liked' : ''}`} cx={frame.px(b.x) + jitter(i).dx} cy={frame.py(b.y) + jitter(i).dy} r={b.liked ? 3.2 : 2.6} />
      ))}
      {labels.filter(l => l.leader).map(l => {
        // le trait part du point et s'arrête au bord du nom
        const ex = l.anchor === 'start' ? l.lx - 3 : l.anchor === 'end' ? l.lx + 3 : l.lx
        const ey = l.anchor !== 'middle' ? l.ly - 4 : l.ly < l.y ? l.ly + 3 : l.ly - 13
        const d = Math.hypot(ex - l.x, ey - l.y) || 1
        return <line key={`t${l.name}`} className="flavor-leader" x1={l.x + (ex - l.x) / d * 5} y1={l.y + (ey - l.y) / d * 5} x2={ex} y2={ey} />
      })}
      {labels.map(l => (
        <text key={l.name} className={`flavor-name ${l.kind}`} x={l.lx} y={l.ly} textAnchor={l.anchor}
          >{l.name}</text>
      ))}
      <text className="flavor-end" x={PAD.left} y={HEIGHT - 6}>{axes.x[0]}</text>
      <text className="flavor-end" x={WIDTH - PAD.right} y={HEIGHT - 6} textAnchor="end">{axes.x[1]}</text>
      <text className="flavor-end" x={PAD.left} y={14}>{axes.y[1]}</text>
      <text className="flavor-end" x={PAD.left + 8} y={HEIGHT - PAD.bottom - 8}>{axes.y[0]}</text>
      {onPick && (
        // toute la carte se touche : le cépage le plus proche du doigt est choisi (cible bien plus grande qu'un point)
        <rect className="map-hit" x={PAD.left} y={PAD.top} width={WIDTH - PAD.left - PAD.right} height={HEIGHT - PAD.top - PAD.bottom}
          onClick={(e) => {
            const m = e.currentTarget.getScreenCTM()
            if (!m) return
            const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
            // un nom touché désigne son cépage, même posé loin de son point
            const hit = labels.find(l => {
              const w = l.name.length * (l.big || l.kind === 'near' ? CHAR.big : CHAR.small), left = l.lx - (l.anchor === 'middle' ? w / 2 : l.anchor === 'end' ? w : 0)
              return l.name !== zoneAt?.name && pt.x >= left - 4 && pt.x <= left + w + 4 && pt.y >= l.ly - LINE - 2 && pt.y <= l.ly + 6
            })
            if (hit) return onPick(hit.name)
            const best = frame.grapes.reduce((a, g) => { const d = Math.hypot(g.x - pt.x, g.y - pt.y); return d < a.d ? { g, d } : a }, { g: null, d: TAP })
            if (best.g) onPick(best.g.name)
          }} />
      )}
      {onPlace && <PlaceLayer frame={frame} onPlace={onPlace} />}
      {youAt && (
        <g className="flavor-you">
          <circle className="you-halo" cx={youAt.x} cy={youAt.y} r="18" />
          <circle cx={youAt.x} cy={youAt.y} r="7" />
          <text x={youAt.x} y={youAt.y + 22} textAnchor={youAt.x > WIDTH - 30 ? 'end' : youAt.x < 30 ? 'start' : 'middle'}>Toi</text>
        </g>
      )}
    </svg>
  )
}

// La surface où l'on glisse son point : le doigt donne la place, en unités de la carte (1 à 5), à chaque mouvement
// puis une dernière fois en levant le doigt (final), pour enregistrer
function PlaceLayer({ frame, onPlace }) {
  const toPoint = (e) => {
    const m = e.currentTarget.getScreenCTM()
    if (!m) return null
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    const ux = frame.px(1) - frame.px(0), uy = frame.py(1) - frame.py(0)
    const clamp = (v) => Math.min(5, Math.max(1, v))
    return { x: clamp(1 + (pt.x - frame.px(1)) / ux), y: clamp(1 + (pt.y - frame.py(1)) / uy) }
  }
  const move = (e, final) => { const p = toPoint(e); if (p) onPlace(p, final) }
  return (
    <rect className="map-drag" x={PAD.left} y={PAD.top} width={WIDTH - PAD.left - PAD.right} height={HEIGHT - PAD.top - PAD.bottom}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e, false) }}
      onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e, false) }}
      onPointerUp={(e) => move(e, true)} />
  )
}

// Les cépages les plus proches d'un point de la carte (ce que le dégustateur perçoit) : ses pistes.
// Ne lit que la base et les notes : rien sur la bouteille (règle 5).
export function nearestGrapes(color, point, n = 3) {
  const frame = frameOf(color)
  if (!frame || !point) return []
  const x = frame.px(point.x), y = frame.py(point.y)
  return [...frame.grapes].sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, n).map(g => g.name)
}

// Ce que tu as perçu face au cépage révélé, dit sans jugement (règle 6) : comme la plupart, ou plus léger, plus vif…
// Seulement après la révélation : `grape` est le vrai cépage.
export function whereYouWere(color, grape, you) {
  const g = grape && you ? grapeSplat(grape, color) : null
  if (!g) return null
  const spread = (g.sx + g.sy) / 2
  const dx = you.x - g.x, dy = you.y - g.y
  if (Math.hypot(dx, dy) <= spread * 1.2) return `Tu l'as perçu comme la plupart des ${grape}.`
  const axes = FLAVOR_AXES[color]
  const words = [
    Math.abs(dx) > 0.4 && `plus ${(dx > 0 ? axes.x[1] : axes.x[0]).toLowerCase()}`,
    Math.abs(dy) > 0.4 && `plus ${(dy > 0 ? axes.y[1] : axes.y[0]).toLowerCase()}`,
  ].filter(Boolean)
  if (!words.length) return `Tu l'as perçu près de la plupart des ${grape}.`
  return `Tu l'as trouvé ${words.join(' et ')} que la plupart des ${grape} : chaque vin a le droit de s'en écarter.`
}

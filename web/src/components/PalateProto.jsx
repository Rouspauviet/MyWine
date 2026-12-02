// PROTOTYPES « Mon palais » (2026-12-02) — options pour montrer ce qu'on aime avec 50 bouteilles et 20 cépages.
// Affichés par /palate?vue=constellation|taches|familles (sans paramètre : la tache unique actuelle).
// L'option retenue remplacera la carte de Mon palais ; ce fichier sera alors retiré.
import { useId } from 'react'
import { Lightbulb } from 'lucide-react'
import { frameOf, placeLabels, WIDTH, HEIGHT, PAD } from './FlavorMap'
import { FLAVOR_AXES } from '../utils/profile'
import { bottlesOf, perGrape, likedStyles, families, toTryIn } from '../utils/palateViews'

const WORDS = { rouge: 'rouges', blanc: 'blancs', rose: 'rosés', petillant: 'bulles' }
const stars = (v) => `${v.toFixed(1).replace('.', ',')} ★`
const cap = (s) => s[0].toUpperCase() + s.slice(1)
// Classe d'un cépage selon sa note moyenne
const tone = (mean) => (mean === null ? 'unrated' : mean >= 4.2 ? 'love' : mean >= 3.5 ? 'like' : 'meh')

// Les cépages que tu notes moins (au moins 2 bouteilles, moyenne sous 3)
function lessLiked(grapes) {
  return grapes.filter(g => g.mean !== null && g.mean < 3 && g.n >= 1.5).map(g => g.name)
}

// Le fond commun : cadre, axes, et tous les cépages de la carte en petits points
function Frame({ type, children, id }) {
  const frame = frameOf(type)
  const axes = FLAVOR_AXES[type]
  return (
    <svg className={`flavor type-${type}`} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={`Carte des saveurs : tes ${WORDS[type]}`}>
      <defs>
        <radialGradient id={`glow${id}`}><stop className="glow-core" offset="0" /><stop className="glow-mid" offset="0.6" /><stop className="glow-edge" offset="1" /></radialGradient>
        <clipPath id={`frame${id}`}><rect x={PAD.left} y={PAD.top} width={WIDTH - PAD.left - PAD.right} height={HEIGHT - PAD.top - PAD.bottom} rx="12" /></clipPath>
      </defs>
      <rect className="flavor-frame" x={PAD.left} y={PAD.top} width={WIDTH - PAD.left - PAD.right} height={HEIGHT - PAD.top - PAD.bottom} rx="12" />
      <line className="flavor-axis" x1={frame.px(3)} y1={PAD.top} x2={frame.px(3)} y2={HEIGHT - PAD.bottom} />
      <line className="flavor-axis" x1={PAD.left} y1={frame.py(3)} x2={WIDTH - PAD.right} y2={frame.py(3)} />
      <text className="flavor-end" x={PAD.left} y={HEIGHT - 7}>← {axes.x[0]}</text>
      <text className="flavor-end" x={WIDTH - PAD.right} y={HEIGHT - 7} textAnchor="end">{axes.x[1]} →</text>
      <text className="flavor-end" x={PAD.left} y={13}>↑ {axes.y[1]}</text>
      <text className="flavor-end" x={PAD.left + 7} y={HEIGHT - PAD.bottom - 7}>↓ {axes.y[0]}</text>
      {frame.grapes.map(g => <circle key={g.name} className="proto-landmark" cx={g.x} cy={g.y} r="1.6" />)}
      {children(frame)}
    </svg>
  )
}

// ─── Option B · Constellation : une bulle par cépage bu (taille = bouteilles, couleur = note moyenne) ──────────
function Constellation({ type, records }) {
  const id = useId().replace(/:/g, '')
  const grapes = perGrape(bottlesOf(records, type), type)
  const best = grapes.filter(g => g.mean !== null && g.n >= 1.5).sort((a, b) => b.mean - a.mean || b.n - a.n).slice(0, 3)
  const less = lessLiked(grapes)
  return (
    <div className="chart-block">
      <p className="lesson-text"><strong>Tes {WORDS[type]} préférés : {best.map(g => g.name).join(', ')}.</strong>{less.length > 0 && ` Tu notes moins : ${less.join(', ')}.`}</p>
      <Frame type={type} id={id}>{frame => {
        const at = (g) => ({ x: frame.px(g.x), y: frame.py(g.y) })
        const r = (g) => 4 + 3.4 * Math.sqrt(g.n)
        // les plus grosses bulles derrière
        const order = [...grapes].sort((a, b) => b.n - a.n)
        const labels = placeLabels(order.map((g, i) => ({ name: g.name, ...at(g), y: at(g).y - r(g) + 6, big: g.mean >= 4.2, force: i < 6 })), [])
        return (
          <>
            {order.map(g => <circle key={g.name} className={`proto-bubble ${tone(g.mean)}`} cx={at(g).x} cy={at(g).y} r={r(g)} />)}
            {labels.map(l => <text key={l.name} className={`flavor-name ${l.big ? 'real' : 'near'}`} x={l.lx} y={l.ly} textAnchor={l.anchor}>{l.name}</text>)}
          </>
        )
      }}</Frame>
      <div className={`legend zone-colors type-${type}`}>
        <span><span className="legend-mark proto-bubble love" /> adoré</span>
        <span><span className="legend-mark proto-bubble like" /> aimé</span>
        <span><span className="legend-mark proto-bubble meh" /> moins</span>
        <span className="muted">taille : nombre de bouteilles</span>
      </div>
      <p className="muted left">{grapes.length} cépages au journal · un assemblage compte pour une part de chacun.</p>
    </div>
  )
}

// ─── Option C · Plusieurs taches : tes styles aimés, regroupés (jusqu'à 3), avec leurs cépages ──────────────────
function Styles({ type, records }) {
  const id = useId().replace(/:/g, '')
  const bottles = bottlesOf(records, type)
  const grapes = perGrape(bottles, type)
  const tasted = new Set(grapes.map(g => g.name))
  const styles = likedStyles(bottles, type).map((s, i) => ({ ...s, n: i + 1, toTry: toTryIn(s, type, tasted, 2) }))
  const less = lessLiked(grapes)
  const sentence = styles.length > 1
    ? `Tu aimes ${styles.length === 2 ? 'deux' : 'trois'} styles de ${WORDS[type]} : ${styles.map(s => s.words).join(', et ')}.`
    : `Tes ${WORDS[type]} préférés sont plutôt ${styles[0]?.words}.`
  return (
    <div className="chart-block">
      <p className="lesson-text"><strong>{sentence}</strong></p>
      <Frame type={type} id={id}>{frame => {
        const kx = frame.px(1) - frame.px(0), ky = frame.py(0) - frame.py(1)
        const zones = styles.map(s => ({ ...s, cx: frame.px(s.x), cy: frame.py(s.y), rx: Math.max(s.sx * kx, 10), ry: Math.max(s.sy * ky, 10) }))
        const labels = placeLabels(zones.map(z => ({ name: `${z.n} · ${cap(z.words)}`, x: z.cx, y: z.cy - z.ry, big: true, force: true })), [])
        return (
          <>
            <g clipPath={`url(#frame${id})`}>
              {zones.map(z => <g key={z.n}>
                <ellipse cx={z.cx} cy={z.cy} rx={z.rx * 1.6} ry={z.ry * 1.6} fill={`url(#glow${id})`} />
                <ellipse className="zone-real" cx={z.cx} cy={z.cy} rx={z.rx} ry={z.ry} />
              </g>)}
            </g>
            {bottles.map((b, i) => {
              const j = i ? { dx: Math.cos(i * 2.4) * Math.sqrt(i % 9) * 3, dy: Math.sin(i * 2.4) * Math.sqrt(i % 9) * 3 } : { dx: 0, dy: 0 }
              return <circle key={b.id} className={`mine-dot ${b.liked ? 'liked' : ''}`} cx={frame.px(b.x) + j.dx} cy={frame.py(b.y) + j.dy} r={b.liked ? 3 : 2.4} />
            })}
            {labels.map(l => <text key={l.name} className="flavor-name real" x={l.lx} y={l.ly} textAnchor={l.anchor}>{l.name}</text>)}
          </>
        )
      }}</Frame>
      <div className={`legend zone-colors type-${type}`}>
        <span><span className="legend-mark zone" /> un style que tu aimes</span>
        <span><span className="legend-mark you-map" /> aimées</span>
        <span><span className="legend-mark mine-other" /> les autres</span>
      </div>
      {styles.map(s => (
        <div key={s.n} className="proto-style">
          <p className="proto-style-title">{s.n} · {cap(s.words)} <span className="muted">· {s.count} vins aimés</span></p>
          <p className="proto-style-grapes">{s.grapes.slice(0, 4).map(g => `${g.name}${g.n > 1 ? ` ×${g.n}` : ''}`).join(', ')}</p>
          {s.toTry.length > 0 && <p className="muted left">À essayer : {s.toTry.join(', ')}</p>}
        </div>
      ))}
      {less.length > 0 && <p className="insight"><Lightbulb size={16} /><span>Tu notes moins : {less.join(', ')}.</span></p>}
    </div>
  )
}

// ─── Option D · Familles de style : les quatre quarts de la carte, sans carte ─────────────────────────────────
function Families({ type, records }) {
  const cells = families(bottlesOf(records, type), type)
  const top = [...cells].filter(c => c.mean !== null && c.n >= 2).sort((a, b) => b.mean - a.mean)[0]
  return (
    <div className="chart-block">
      {top && <p className="lesson-text"><strong>Tes {WORDS[type]} les mieux notés sont {top.title}.</strong></p>}
      <div className="proto-grid">
        {cells.map(c => (
          <div key={c.title} className={`proto-cell type-${type} ${c.mean === null ? '' : tone(c.mean)}`}>
            <p className="proto-cell-title">{cap(c.title)}</p>
            <p className="proto-cell-score">{c.n ? `${c.n} vin${c.n > 1 ? 's' : ''}` : 'aucun'}{c.mean !== null && ` · ${stars(c.mean)}`}</p>
            <p className="proto-cell-grapes">{c.grapes.slice(0, 3).map(g => `${g.name} ${g.n}`).join(' · ')}</p>
          </div>
        ))}
      </div>
      <p className="muted left">Haut : plus vifs · droite : plus {FLAVOR_AXES[type].x[1].toLowerCase()}s. Couleur : ta note moyenne.</p>
    </div>
  )
}

const VIEWS = { constellation: Constellation, taches: Styles, familles: Families }
export const PROTO_NAMES = { tache: 'A · Une tache (actuel)', constellation: 'B · Constellation de cépages', taches: 'C · Plusieurs taches', familles: 'D · Familles de style' }

export default function PalateProto({ view, records }) {
  const View = VIEWS[view]
  const types = ['rouge', 'blanc', 'rose', 'petillant'].filter(t => bottlesOf(records, t).filter(b => b.liked).length >= 3)
  return (
    <>
      <p className="proto-banner">Prototype — {PROTO_NAMES[view]}</p>
      {types.map(t => <View key={t} type={t} records={records} />)}
    </>
  )
}

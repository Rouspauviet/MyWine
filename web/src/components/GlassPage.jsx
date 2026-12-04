// La page du verre (décision 2026-12-10-la-page-du-verre) : ce que tu as déposé pendant la dégustation, rien d'autre.
// La tache de la robe, tes mots du nez dans l'ordre où tu les as trouvés, ton point dans le goût, la longueur, ton idée.
// Tout est à l'encre : la page entière est à toi. Ne lit que tes notes (règle 5).
import { RobeStain } from './Sensory'
import { frameOf, WIDTH, HEIGHT } from './FlavorMap'
import { FLAVOR_AXES } from '../utils/profile'
import { STRUCTURE } from '../data/formulaire'
import { FINISH_3 } from '../data/wineData'

const dateOf = (rec) => {
  const d = new Date(rec.tastedAt || rec.createdAt || Date.now())
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
}

// Les mots de la bouche, courts : « tanins présents, chaleureux »
function mouthWords(rec, skip) {
  const fields = STRUCTURE[rec.wineType] ?? []
  const data = rec.structure?.data ?? {}
  return fields
    .filter(f => !skip.includes(f.key) && f.key !== 'finish' && data[f.key] != null && !f.multi)
    .map(f => {
      const label = f.options.find(o => o.value === data[f.key])?.label
      return label ? `${(f.short ?? f.label).toLowerCase()} : ${label.toLowerCase()}` : null
    })
    .filter(Boolean)
}

// compact : une ligne (tache et mots), pour l'étape des hypothèses
export default function GlassPage({ rec, point, compact = false }) {
  const robe = rec.perception?.robe?.[0] ?? null
  const notes = rec.perception?.aromaNotes ?? []
  const words = (notes.length ? notes : rec.perception?.aromaFamilies ?? []).map(w => w.toLowerCase())
  const own = rec.perception?.notes?.trim()
  const finish = rec.structure?.data?.finish
  const finishAt = FINISH_3.findIndex(o => o.value === finish)
  const frame = point && FLAVOR_AXES[rec.wineType] ? frameOf(rec.wineType) : null
  const mouth = mouthWords(rec, frame ? ['body', 'texture', 'acidity', 'vivacity'] : [])
  const empty = !robe && !words.length && !own && !mouth.length && !frame && finishAt < 0

  return (
    <section className={`glass-page ${compact ? 'compact' : ''}`} aria-label="Ta page" aria-live="polite">
      {!compact && <p className="gp-when">{dateOf(rec)}{rec.session ? `, chez ${rec.session.hostName}` : ', à l\'aveugle'}</p>}
      {empty && !compact && <p className="gp-say">Ta page se remplit à chaque réponse.</p>}
      {(robe || words.length > 0) && (
        <div className="gp-traces">
          {robe && <RobeStain name={robe} />}
          <ul className="gp-words">
            {robe && <li className="soft">{robe.toLowerCase()}</li>}
            {words.map(w => <li key={w}>{w}</li>)}
          </ul>
        </div>
      )}
      {!compact && frame && (
        <svg className="gp-map" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="Ton point sur la carte des saveurs">
          {frame.levels.map(l => <path key={l.k} className={`flavor-contour c${l.k}`} d={l.d} />)}
          <circle className="gp-you" cx={frame.px(point.x)} cy={frame.py(point.y)} r="9" />
          <text className="gp-axis" x="10" y={HEIGHT - 6}>{FLAVOR_AXES[rec.wineType].x[0].toLowerCase()}</text>
          <text className="gp-axis" x={WIDTH - 10} y={HEIGHT - 6} textAnchor="end">{FLAVOR_AXES[rec.wineType].x[1].toLowerCase()}</text>
        </svg>
      )}
      {!compact && mouth.length > 0 && <p className="gp-mouth">{mouth.join(', ')}.</p>}
      {!compact && finishAt >= 0 && (
        <div className="gp-len">
          <span className="gp-len-line" style={{ '--len': `${(finishAt + 1) / FINISH_3.length * 100}%` }} aria-hidden="true" />
          <span className="gp-say">{FINISH_3[finishAt].label}</span>
        </div>
      )}
      {!compact && own && <p className="gp-own">« {own} »</p>}
    </section>
  )
}

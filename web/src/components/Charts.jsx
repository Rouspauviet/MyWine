// Graphiques de MyWine — écrits en HTML/CSS simple, sans bibliothèque.
//   ProfileChart : ta perception face à la répartition typique (une vague par axe)
//   StackBar     : une barre empilée (juste / proche / à revoir, ou répartition par type)
//   BarList      : classement en barres horizontales (cépages, régions…)
import { Check } from 'lucide-react'
import { SCALE_MAX } from '../utils/profile'
import { curve } from '../utils/distribution'


// Une glissière : la vague de la référence (où se situent la plupart de ces vins) et le repère « Toi ».
// `you` va de 1 à 5 (null si non noté) ; `place` dit où il tombe dans la vague — des tendances, jamais une faute.
const VERDICT = {
  coeur: () => 'au cœur, comme la plupart',
  bord: (side) => (side > 0 ? 'un peu plus que la plupart' : 'un peu moins que la plupart'),
  rare: (side) => (side > 0 ? 'nettement plus que d\'habitude' : 'nettement moins que d\'habitude'),
}
function wavePath(dist, axis) {
  const points = curve(dist, axis, 1, SCALE_MAX, 80).map(([x, d]) => `${(((x - 1) / (SCALE_MAX - 1)) * 100).toFixed(2)} ${(10 - 9.4 * d).toFixed(2)}`)
  return { line: 'M' + points.join(' L'), area: 'M0 10 L' + points.join(' L') + ' L100 10Z' }
}
export function AxisTrack({ label, ends, you, dist, axis, place, bare = false }) {
  const at = (value) => `${((value - 1) / (SCALE_MAX - 1)) * 100}%`
  const wave = wavePath(dist, axis)
  const verdict = place ? VERDICT[place.zone](place.side) : null
  return (
    <div className="track-row" role="img" aria-label={`${label} : ${verdict ?? 'répartition typique'}`}>
      {!bare && <span className="track-label">{label}{verdict && <span className={`track-verdict ${place.zone}`}> : {verdict}</span>}</span>}
      <div className="track wave">
        <svg className="track-wave" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
          <path className="wave-area" d={wave.area} />
          <path className="wave-line" d={wave.line} vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="track-line" />
        {Array.from({ length: SCALE_MAX }, (_, i) => <span key={i} className="track-stop" style={{ left: at(i + 1) }} />)}
        {you !== null && <span className={`track-mark you ${place?.zone === 'coeur' ? 'same' : ''}`} style={{ left: at(you) }} />}
      </div>
      <div className="track-ends"><span>{ends[0]}</span><span>{ends[1]}</span></div>
    </div>
  )
}

// Sans perception (fiche cépage, entraînement), seule la vague est montrée
// `who` : qui est le repère (« Toi », ou « La table » pour une dégustation à plusieurs)
export function ProfileChart({ profile, solo = false, who = 'Toi' }) {
  return (
    <div className="profile">
      {!solo && (
        <div className="legend">
          <span><span className="legend-mark you" /> {who}</span>
          <span><span className="legend-mark wave" /> Où se situent la plupart des {profile.reference.name}</span>
        </div>
      )}
      {profile.axes.map(({ key, ...axis }) => <AxisTrack key={key} axis={key} {...axis} />)}
      {profile.aromas?.length > 0 && (
        <div className="profile-aromas">
          <span className="track-label">Arômes typiques{profile.grape ? ` du ${profile.grape}` : ''}</span>
          <div className="chips">
            {profile.aromas.map(a => (
              <span key={a.name} className={`chip static ${a.found ? 'found' : ''}`}>
                {a.found && <Check size={14} />}{a.name}
              </span>
            ))}
          </div>
          {profile.extra?.length > 0 && who === 'Toi' && <p className="muted left">Tu as aussi senti : {profile.extra.join(', ').toLowerCase()}.</p>}
        </div>
      )}
    </div>
  )
}

// segments : [{ key, label, value, tone }] — `tone` est une classe de couleur (match, close, miss, rouge, blanc…)
export function StackBar({ segments, label }) {
  const shown = segments.filter(s => s.value > 0)
  const total = shown.reduce((sum, s) => sum + s.value, 0)
  if (!total) return null
  return (
    <div className="stack" role="img" aria-label={`${label} : ${shown.map(s => `${s.value} ${s.label}`).join(', ')}`}>
      <div className="stack-bar">
        {shown.map(s => <span key={s.key} className={`stack-part ${s.tone}`} style={{ flexGrow: s.value }} />)}
      </div>
      <div className="stack-legend">
        {shown.map(s => <span key={s.key}><span className={`dot ${s.tone}`} />{s.value} {s.label}</span>)}
      </div>
    </div>
  )
}

// items : [{ name, value, note }] déjà triés — la plus grande valeur donne la longueur de référence
export function BarList({ items, unit }) {
  const max = Math.max(...items.map(i => i.value), 1)
  return (
    <div className="bars">
      {items.map(item => (
        <div key={item.name} className="bar-row">
          <span className="bar-name">{item.name}</span>
          <span className="bar-track"><span className="bar-fill" style={{ width: `${(item.value / max) * 100}%` }} /></span>
          <span className="bar-value">{item.note ?? `${item.value}${unit ? ` ${unit}` : ''}`}</span>
        </div>
      ))}
    </div>
  )
}

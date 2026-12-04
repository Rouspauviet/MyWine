// Ta page face au vin (décision 2026-12-10-la-page-du-verre, lot 3) : après l'énigme, on relit tes mots un par un,
// chacun suivi de ce que font la plupart de ces vins. Des tendances, jamais une faute (règles 6 et 9).
// Le nez : tes familles d'arômes face aux arômes typiques du cépage. La bouche : ton mot, puis sa vague.
// Ce qui n'a pas de repère dans la base (longueur, ton mot) reste à toi, sans commentaire.
import { buildProfile } from '../utils/profile'
import { STRUCTURE, AXES_BY_TYPE } from '../data/formulaire'
import { FINISH_3 } from '../data/wineData'
import { AxisTrack } from './Charts'

const VERDICT = {
  coeur: () => 'comme la plupart',
  bord: (side) => (side > 0 ? 'un peu plus que la plupart' : 'un peu moins que la plupart'),
  rare: (side) => (side > 0 ? 'nettement plus que d\'habitude' : 'nettement moins que d\'habitude'),
}

// Le mot choisi pour un axe : « tanins présents »
function axisWord(rec, axis) {
  const key = AXES_BY_TYPE[rec.wineType]?.[axis]?.key
  const field = (STRUCTURE[rec.wineType] ?? []).find(f => f.key === key)
  const label = field?.options.find(o => o.value === rec.structure?.data?.[key])?.label
  return label ? `${(field.short ?? field.label).toLowerCase()} ${label.toLowerCase()}` : null
}

export default function FacePage({ record }) {
  const profile = buildProfile(record)
  if (!profile) return null
  const grape = profile.grape
  const rows = []
  for (const a of profile.aromas.filter(a => a.found)) rows.push({ key: `n-${a.name}`, word: a.name, say: `typique du cépage ${grape}` })
  for (const name of profile.extra) rows.push({ key: `n-${name}`, word: name, say: grape ? `moins typique du cépage ${grape}, mais tu l'as senti ici` : null })
  for (const axis of profile.axes.filter(x => x.you !== null)) {
    rows.push({ key: axis.key, word: axisWord(record, axis.key) ?? axis.label, say: VERDICT[axis.place.zone](axis.place.side), axis })
  }
  const missed = profile.aromas.filter(a => !a.found).map(a => a.name.toLowerCase())
  const finish = FINISH_3.find(o => o.value === record.structure?.data?.finish)?.label
  const own = record.perception?.notes?.trim()
  const yours = [finish && `finale ${finish.toLowerCase()}`, own && `« ${own} »`].filter(Boolean)

  return (
    <section className="sheet face-page" aria-label="Ta page face au vin">
      <h2 className="sheet-title">Ta page face au vin</h2>
      <p className="face-ref">Comparée à la plupart des {profile.reference.name}.</p>
      <ol className="face-rows">
        {rows.map((r, i) => (
          <li key={r.key} className="face-row" style={{ '--i': i }}>
            <span className="face-word">{r.word.toLowerCase()}</span>
            {r.say && <span className={`face-say ${r.axis?.place.zone ?? ''}`}>{r.say}</span>}
            {r.axis && <AxisTrack {...r.axis} label={r.axis.label} axis={r.axis.key} bare />}
          </li>
        ))}
      </ol>
      {missed.length > 0 && <p className="face-more">On y sent souvent aussi : {missed.join(', ')}.</p>}
      {yours.length > 0 && <p className="face-more">Le reste est à toi : {yours.join(', ')}.</p>}
      <p className="muted left">Chaque vin a le droit de s'écarter de la plupart.</p>
    </section>
  )
}

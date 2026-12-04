// Comparaison — hypothèses vs réalité, côte à côte
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useState } from 'react'
import { FileText, Lightbulb, Share2, Check, GraduationCap, Heart } from 'lucide-react'
import { buildLesson, lessonRecord } from '../utils/pedagogy'
import { Screen, Header, Body, Footer, Card, Loading, useAsync, ExitButtons } from '../components/Layout'
import * as db from '../db/db'
import { matchBadge } from '../utils/comparison'
import { WINE_TYPES, CLIMATE_OPTIONS, SOIL_OPTIONS } from '../data/wineData'
import { labelOf, hasReality, recordTitle, normalize } from '../utils/text'
import { LEVELS } from '../data/levels'
import { buildProfile, perceivedOf, flavorPoint } from '../utils/profile'
import FlavorMap, { whereYouWere } from '../components/FlavorMap'
import { grapesOf } from '../utils/distribution'
import { grapeNamed } from '../data/knowledgeBase'
import { grapePath } from './Grape'
import { ProfileChart } from '../components/Charts'
import FranceMap from '../components/FranceMap'
import RevealSequence from '../components/RevealSequence'
import { TableShare } from '../components/Table'
import { MAP_REGIONS } from '../data/franceMap'
import { usePhotoUrls } from '../utils/photos'
import { buildShareImage } from '../utils/shareCard'
import { appellationInfo, soilNamed, vintageInfo } from '../utils/engine'

// L'aide utilisée pendant la dégustation, dite sans jugement : "2 indices, aide au raisonnement" (ou null)
export function helpUsed(record) {
  const parts = []
  if (record.cluesUsed) parts.push(`${record.cluesUsed} indice${record.cluesUsed > 1 ? 's' : ''}`)
  if (record.reasoningUsed) parts.push('aide au raisonnement')
  if (record.hypotheses?.pistesAsked) parts.push('pistes de l\'app')
  return parts.join(', ') || null
}

// Le souvenir a-t-il déjà été noté ? (la note seule ne compte pas : elle est demandée avant la Révélation)
const hasSouvenir = (style = {}) => !!(style.favorite || style.overallImpression || style.context || style.category
  || style.feel?.length || style.pairings?.length)

// Champs comparés, dans l'ordre d'affichage
export const COMPARISON_FIELDS = [
  { key: 'type',        label: 'Type',        hypo: r => labelOf(WINE_TYPES, r.wineType), real: r => labelOf(WINE_TYPES, r.reality.type) },
  { key: 'grapes',      label: 'Cépage(s)',   hypo: r => r.hypotheses.grapes?.join(', '),  real: r => r.reality.grapes?.join(', ') },
  { key: 'country',     label: 'Pays',        hypo: r => r.hypotheses.country,             real: r => r.reality.country },
  { key: 'region',      label: 'Région',      hypo: r => r.hypotheses.region,              real: r => r.reality.region },
  { key: 'appellation', label: 'Appellation', hypo: r => r.hypotheses.appellation,         real: r => r.reality.appellation },
  { key: 'vintage',     label: 'Millésime',   hypo: r => r.hypotheses.vintage || r.hypotheses.vintageRange?.label,             real: r => r.reality.vintage },
  { key: 'producer',    label: 'Producteur',  hypo: r => r.hypotheses.producer,            real: r => r.reality.producer },
]

export function summarize(matches) {
  const values = Object.values(matches || {})
  const count = (v) => values.filter(x => x === v).length
  const parts = []
  if (count('exact')) parts.push(`${count('exact')} juste${count('exact') > 1 ? 's' : ''}`)
  if (count('close')) parts.push(`${count('close')} proche${count('close') > 1 ? 's' : ''}`)
  if (count('miss')) parts.push(`${count('miss')} à revoir`)
  return parts.join(', ')
}

// Résumé texte à partager dans la messagerie du groupe (dégustation à plusieurs)
const SHARE_MARKS = { exact: '✔', close: '≈', miss: '✘' }

export function shareText(record) {
  const matches = record.comparison?.matches || {}
  const lines = COMPARISON_FIELDS
    .filter(f => matches[f.key])
    .map(f => `${SHARE_MARKS[matches[f.key]]} ${f.label} : ${f.hypo(record)}`)
  const level = labelOf(LEVELS, record.level)
  const clues = helpUsed(record)
  return [
    `Ma dégustation à l'aveugle — ${recordTitle(record)}`,
    [summarize(matches), level && `niveau ${level}`, clues].filter(Boolean).join(', '),
    ...lines,
  ].filter(Boolean).join('\n')
}

// Partage du résultat : une image quand le téléphone sait en partager une, sinon le texte
export function ShareResultButton({ record }) {
  const [copied, setCopied] = useState(false)
  const share = async () => {
    const text = shareText(record)
    const matches = record.comparison?.matches || {}
    try {
      const blob = await buildShareImage(record, {
        rows: COMPARISON_FIELDS.filter(f => matches[f.key]).map(f => ({ label: f.label, hypo: f.hypo(record), match: matches[f.key] })),
        summary: summarize(matches),
        footer: [labelOf(LEVELS, record.level) && `Niveau ${labelOf(LEVELS, record.level)}`, helpUsed(record)].filter(Boolean).join(', '),
      })
      const file = blob && new File([blob], 'mywine-resultat.png', { type: 'image/png' })
      if (file && navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file] })
    } catch (err) {
      if (err?.name === 'AbortError') return // partage annulé
    }
    try {
      if (navigator.share) await navigator.share({ text })
      else { await navigator.clipboard.writeText(text); setCopied(true) }
    } catch { /* partage annulé */ }
  }
  return (
    <button className="btn btn-secondary block" onClick={share}>
      <Share2 size={18} /> {copied ? 'Résultat copié' : 'Partager mon résultat'}
    </button>
  )
}

// Le mot que l'hôte a écrit pour la révélation (dégustation à plusieurs)
export function HostNote({ record }) {
  const note = record.session?.hostNote
  if (!note) return null
  return (
    <Card title={record.session.role === 'host' ? 'Ton mot pour la révélation' : `Le mot de ton hôte, ${record.session.hostName}`}>
      <p className="quote">{note}</p>
    </Card>
  )
}

// La leçon de goût, en tête (décision 2026-12-06-comparaison-gout-d-abord) : ce que tu as perçu face au profil
// typique du vin révélé. `record` passe par lessonRecord (cépage d'une appellation à cépage unique).
export function TasteCard({ record }) {
  const profile = buildProfile(record)
  if (!profile) return null
  return (
    <Card title="Ce que tu as goûté">
      <ProfileChart profile={profile} />
    </Card>
  )
}

// Fiche pédagogique : le profil typique du cépage et de la région, rapproché de ce qui a été perçu
export function Lesson({ record }) {
  const navigate = useNavigate()
  const lesson = buildLesson(record) ?? { grapes: [], region: null, lines: [] }
  const aiProfile = record.session?.aiProfile
  const profile = buildProfile(record)
  // Le graphique montre déjà les points d'accord : en texte, on ne garde que l'explication des écarts
  const lines = profile ? lesson.lines.filter(line => line.kind === 'gap') : lesson.lines
  // Ce que la base sait de l'appellation, de ses sols et de l'année (decision 2026-12-02)
  const app = record.reality?.appellation ? appellationInfo(record.reality.appellation) : null
  const soils = (app?.sols ?? []).map(soilNamed).filter(Boolean)
  const guessedSoil = record.hypotheses?.soil && record.hypotheses.soil !== 'nsp' ? soilNamed(record.hypotheses.soil) : null
  const vintage = record.reality?.vintage ? vintageInfo(record.reality?.region, record.reality.vintage) : null
  if (!aiProfile && !lesson.grapes.length && !lesson.region && !app?.a_propos && app?.type !== 'VSIG' && !soils.length && !vintage) return null
  return (
    <Card title="Pour comprendre">
      {record.deducedGrape && (
        <p className="insight"><GraduationCap size={16} /><span>Tu n'as pas noté de cépage : {record.reality.appellation} se fait presque toujours avec le {record.deducedGrape}, c'est lui qui sert de repère ici.</span></p>
      )}
      {aiProfile && (
        <p className="lesson-text"><strong>Ce qu'on attend de ce vin.</strong> {aiProfile} <span className="ai-tag">rédigé par l'assistant IA</span></p>
      )}
      {lesson.grapes.map(g => (
        <p key={g.name} className="lesson-text">
          <button type="button" className="text-link strong" onClick={() => navigate(grapePath(g.name))}>{g.name}</button>. {g.about}
        </p>
      ))}
      {lesson.region && (
        <p className="lesson-text"><strong>{lesson.region.name}.</strong> {lesson.region.about}</p>
      )}
      {app?.a_propos && <p className="lesson-text"><strong>{app.nom}.</strong> {app.a_propos}</p>}
      {app?.type === 'VSIG' && (
        <p className="insight">
          <GraduationCap size={16} />
          <span>Hors appellation : si ce vin ne ressemble pas {record.reality?.region ? `à un ${record.reality.region} typique` : 'aux vins typiques de sa région'}, c'est sans doute voulu par le vigneron.</span>
        </p>
      )}
      {soils.length > 0 && (
        <p className="insight">
          {guessedSoil && soils.some(x => x.cle === guessedSoil.cle) ? <Check size={16} /> : <GraduationCap size={16} />}
          <span>
            Sols typiques : {soils.map(x => x.nom.toLowerCase()).join(', ')}.
            {guessedSoil && (soils.some(x => x.cle === guessedSoil.cle) ? ' Tu l\'avais senti.' : ` Tu avais pensé : ${guessedSoil.nom.toLowerCase()}.`)}
            {' '}{soils[0].a_propos}
          </span>
        </p>
      )}
      {vintage && <p className="lesson-text"><strong>{vintage.region}, {record.reality.vintage}{VINTAGE_WORDS[vintage.caractere] ? ` : ${VINTAGE_WORDS[vintage.caractere]}` : ''}.</strong> {vintage.a_propos}</p>}
      {lines.map((line, i) => (
        <p key={i} className="insight">
          {line.kind === 'match' ? <Check size={16} /> : <GraduationCap size={16} />}
          <span>{line.text}</span>
        </p>
      ))}
      <p className="muted left">Repères généraux : chaque vin a le droit de s'en écarter.</p>
    </Card>
  )
}

// D'où vient le vin, et où le dégustateur le situait — seulement pour une région présente sur la carte
export function OriginMap({ record }) {
  const onMap = (name) => MAP_REGIONS.some(r => normalize(r.name) === normalize(name ?? ''))
  const real = record.reality?.region
  if (!onMap(real)) return null
  const guess = record.mode === 'blind' ? (record.hypotheses?.region || null) : null
  const right = guess && normalize(guess) === normalize(real)
  return (
    <Card title="D'où il vient">
      <FranceMap real={real} guess={right ? null : guess} />
      <div className="legend">
        <span><span className="legend-mark real" /> La bouteille : {real}</span>
        {guess && !right && <span><span className="legend-mark guess" /> Ton hypothèse : {guess}</span>}
        {right && <span>Tu l'avais située au bon endroit.</span>}
      </div>
    </Card>
  )
}

// Le caractère d'une année (millesimes.yaml)
const VINTAGE_WORDS = { solaire: 'année solaire', frais: 'année fraîche', equilibre: 'année équilibrée', difficile: 'année difficile' }

// La bouteille sur la carte des saveurs de son type de vin (décision 2026-12-05-carte-des-saveurs-v2) :
// le vrai cépage, la piste du dégustateur et ce qu'il a perçu
const MAP_TYPES = ['rouge', 'blanc', 'rose', 'petillant']
export function flavorOf(record) {
  const type = record.reality?.type || record.wineType
  if (!MAP_TYPES.includes(type)) return null
  const onMap = new Set(grapesOf(type).map(d => d.name))
  const grape = (record.reality?.grapes ?? []).map(n => grapeNamed(n)?.nom).find(n => n && onMap.has(n))
  if (!grape) return null
  const blind = record.mode === 'blind'
  const guess = blind ? (record.hypotheses?.grapes ?? []).map(n => grapeNamed(n)?.nom).find(n => n && onMap.has(n) && n !== grape) ?? null : null
  const you = blind && record.wineType === type ? flavorPoint(perceivedOf(record), type) : null
  return { type, grape, guess, you, blind }
}

export function FlavorCard({ record }) {
  const navigate = useNavigate()
  const map = flavorOf(record)
  if (!map) return null
  const { type, grape, guess, you, blind } = map
  const mixed = type === 'rose' || type === 'petillant'
  return (
    <Card title="Sur la carte des saveurs">
      {you && <p className="where-say">{whereYouWere(type, grape, you)}</p>}
      <FlavorMap color={type} real={grape} guess={blind ? guess : null} you={you} onPick={name => navigate(grapePath(name))} />
      <div className={`legend zone-colors type-${type}`}>
        <span><span className="legend-mark zone" /> La plupart des {grape}</span>
        {blind && guess && <span><span className="legend-mark zone-guess" /> Ta piste</span>}
        {you && <span><span className="legend-mark you-map" /> Ce que tu as perçu</span>}
        {mixed && <span><span className="legend-mark skin-rouge" /> raisin noir <span className="legend-mark skin-blanc" /> raisin blanc</span>}
      </div>
      <p className="muted left">Deux cépages proches sur la carte se ressemblent en bouche. Touche un cépage pour ouvrir sa fiche.</p>
    </Card>
  )
}

export function ComparisonTable({ record }) {
  const known = hasReality(record.reality)
  const matches = record.comparison?.matches || {}
  const rows = COMPARISON_FIELDS
    .map(f => ({ ...f, hypoValue: f.hypo(record) || null, realValue: known ? (f.real(record) || null) : null }))
    .filter(f => f.hypoValue || f.realValue)

  if (!rows.length) return null

  return (
    <section className="card">
      {known && (
        <div className="comp-head"><span>Mes hypothèses</span><span /><span>La réalité</span></div>
      )}
      {rows.map(row => {
        const badge = row.hypoValue ? matchBadge(matches[row.key]) : null
        return (
          <div key={row.key} className="comp-row">
            <div className="comp-label">{row.label}</div>
            <div className={`comp-body ${known ? '' : 'single'}`}>
              <span className={row.hypoValue ? '' : 'comp-missing'}>{row.hypoValue || '—'}</span>
              {known && <span>{badge && <span className={`badge ${badge.color}`}>{badge.label}</span>}</span>}
              {known && <span className={`comp-real ${row.realValue ? '' : 'comp-missing'}`}>{row.realValue || '—'}</span>}
            </div>
          </div>
        )
      })}
    </section>
  )
}

export function Insights({ record }) {
  const insights = record.comparison?.insights || []
  const h = record.hypotheses || {}
  const observations = []
  if (h.climate) observations.push(`Climat perçu : ${labelOf(CLIMATE_OPTIONS, h.climate)}`)
  if (h.soil && h.soil !== 'nsp') observations.push(`Sol perçu : ${labelOf(SOIL_OPTIONS, h.soil)}`)
  if (!insights.length && !observations.length) return null
  return (
    <Card title="À retenir">
      {insights.map((text, i) => (
        <p key={i} className="insight"><Lightbulb size={16} /><span>{text}</span></p>
      ))}
      {observations.map((text, i) => (
        <p key={`o${i}`} className="insight"><span>• {text}</span></p>
      ))}
    </Card>
  )
}

export default function Comparison() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { data: record } = useAsync(() => db.getRecord(id), [id])
  const location = useLocation()
  const photos = usePhotoUrls(id)
  // La mise en scène ne joue qu'à la sortie de la Révélation, pas quand on rouvre la comparaison
  const [revealing, setRevealing] = useState(!!location.state?.reveal)

  if (record === undefined) return <Loading />
  if (!record) {
    return (
      <Screen>
        <Header title="Comparaison" onBack={() => navigate('/journal', { replace: true })} />
        <div className="empty"><p className="empty-title">Fiche introuvable</p></div>
      </Screen>
    )
  }

  const known = hasReality(record.reality)
  const summary = summarize(record.comparison?.matches)
  const lesson = lessonRecord(record)

  if (revealing && known) {
    const done = () => { setRevealing(false); navigate(location.pathname, { replace: true }) }
    return <RevealSequence record={record} map={flavorOf(lesson)} fields={COMPARISON_FIELDS} photo={photos[0] ?? null} onDone={done} />
  }

  return (
    <Screen>
      {/* Le paysage et la feuille (lot 5) : le champ porte le verdict ; la feuille, ce que ça t'apprend */}
      <div className="landscape">
        <Header title={recordTitle(record)} />
        <div className="land-body">
          <p className="land-say big">{summary || (known ? 'Rien à comparer' : 'Comparaison impossible')}</p>
          <p className="land-say">
            {known
              ? (summary ? `Confiance annoncée : ${record.hypotheses.confidence}/5${helpUsed(record) ? `, ${helpUsed(record)}` : ''}${record.session ? `. Chez ${record.session.hostName}.` : '.'}` : 'Aucune de tes hypothèses ne porte sur un champ renseigné.')
              : 'Complète la fiche plus tard pour comparer tes hypothèses.'}
          </p>
        </div>
      </div>
      <Body className="sheet-body-field">
        <HostNote record={record} />
        {known && <TableShare record={record} />}
        {/* Ce qui répond à « ai-je juste ? » d'abord ; la carte et la leçon de goût ensuite (audit main contre design) */}
        <ComparisonTable record={record} />
        <FlavorCard record={lesson} />
        <TasteCard record={lesson} />
        <OriginMap record={record} />
        <Lesson record={lesson} />
        <Insights record={record} />
      </Body>
      <Footer className="column">
        {known && summary && <ShareResultButton record={record} />}
        {/* Après les hypothèses, le côté journal : proposé tant que rien n'a été noté au-delà du « Tu as aimé ? » */}
        {!hasSouvenir(record.style) ? (
          <>
            <button className="btn btn-primary block" onClick={() => navigate(`/souvenir/${id}`)}>
              <Heart size={18} /> Garder un souvenir
            </button>
            <button className="link-btn" onClick={() => navigate(`/entry/${id}`, { replace: true, state: { endOfFlow: true } })}>Voir la fiche complète</button>
          </>
        ) : (
          <button className="btn btn-primary block" onClick={() => navigate(`/entry/${id}`, { replace: true, state: { endOfFlow: true } })}>
            <FileText size={18} /> Voir la fiche complète
          </button>
        )}
        <ExitButtons />
      </Footer>
    </Screen>
  )
}

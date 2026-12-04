// Wizard de dégustation à l'aveugle — étape 0 = choix du type, étapes 1-3 = wizard sensoriel
// Le côté journal (« Tu as aimé ? », ressenti, occasion…) vient après : à la Révélation et dans « Ton souvenir ».
// Le type de vin est une hypothèse qui pilote le contenu des étapes Perception et Structure.
// Règle anti-révélation : aucune information réelle sur la bouteille n'apparaît ici.
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Screen, Header, Body, Footer, ConfirmModal, Loading } from '../components/Layout'
import { Field, TextField, ChipGroup, Slider } from '../components/Inputs'
import * as db from '../db/db'
import { WINE_TYPES, ROBE_OPTIONS_BY_TYPE, AROMA_FAMILIES_BY_TYPE, BODY_3, FINISH_3, TEXTURE_WHITE } from '../data/wineData'
import { STRUCTURE, AXES_BY_TYPE } from '../data/formulaire'
import { DEFAULT_LEVEL } from '../data/levels'
import { buildClues, focusFor } from '../utils/session'
import { reason } from '../utils/reasoning'
import StepHypotheses from '../components/Hypotheses'
import FlavorMap, { nearestGrapes } from '../components/FlavorMap'
import { toggleGrape } from '../components/Reasoning'
import { FLAVOR_AXES, flavorPoint, perceivedOf } from '../utils/profile'
import { RobePicker, AromaWheel, Gauge, FinishHold } from '../components/Sensory'
import GlassPage from '../components/GlassPage'
import { aromasOf } from '../data/vues'
import { recordTitle } from '../utils/text'
import { Lightbulb, Sparkles } from 'lucide-react'

const STEPS = [
  { label: 'Perception', subtitle: 'Ce que tu vois et sens' },
  { label: 'Structure',  subtitle: 'Ce que tu ressens en bouche' },
  { label: 'Hypothèses', subtitle: 'Tes déductions' },
]
const TOTAL_STEPS = STEPS.length
const asOptions = (labels) => (labels ?? []).map(l => ({ value: l, label: l }))

export default function Tasting() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [rec, setRec] = useState(undefined)
  const [pendingType, setPendingType] = useState(null)
  const [confirmAbandon, setConfirmAbandon] = useState(false)
  const bodyRef = useRef(null)
  const dirty = useRef(false)
  const [history, setHistory] = useState([])
  const [q, setQ] = useState(0)              // la question en cours dans l'étape ('last' : la dernière, en revenant)
  const [drag, setDrag] = useState(null)     // le point pendant qu'on le glisse sur la carte
  const [number, setNumber] = useState(null) // le N° que le vin prendra au journal

  // Dégustations à l'aveugle déjà terminées : elles servent de repère au Débutant ("plus léger que…")
  useEffect(() => {
    db.listRecords().then(all => {
      setHistory(all.filter(r => r.mode === 'blind' && r.status === 'done'))
      // le brouillon n'est pas encore au journal : il y entrera à la suite des vins déjà rangés
      setNumber(all.length + 1)
    })
  }, [id])

  useEffect(() => {
    db.getRecord(id).then(r => {
      if (!r) return navigate('/', { replace: true })
      if (r.status === 'done') return navigate(`/entry/${id}`, { replace: true })
      setRec(r)
    })
  }, [id, navigate])

  // Autosave : chaque modification est écrite en base après un court délai
  useEffect(() => {
    if (!rec || !dirty.current) return
    const timer = setTimeout(() => { db.saveRecord(rec); dirty.current = false }, 400)
    return () => clearTimeout(timer)
  }, [rec])

  // Retour en haut à chaque changement d'étape
  // Les brouillons d'avant le passage à 3 étapes peuvent être restés sur l'ancienne étape 4
  const step = Math.min(rec?.step ?? 0, TOTAL_STEPS)
  useEffect(() => { bodyRef.current?.scrollTo(0, 0) }, [step])
  useEffect(() => { setDrag(null) }, [step, q])

  if (!rec) return <Loading />

  const update = (patch) => {
    dirty.current = true
    setRec(r => ({ ...r, ...(typeof patch === 'function' ? patch(r) : patch) }))
  }
  // Setter d'une section du brouillon (accepte une valeur ou une fonction de mise à jour)
  const section = (key) => (val) => update(r => ({ [key]: typeof val === 'function' ? val(r[key]) : val }))

  const goTo = async (nextStep) => {
    const saved = await db.saveRecord({ ...rec, step: nextStep })
    dirty.current = false
    setRec(saved)
  }

  const goNext = async () => {
    if (step < TOTAL_STEPS) return goTo(step + 1)
    await db.saveRecord(rec)
    navigate(`/reveal/${id}`)
  }

  const goBack = async () => {
    if (step > 0) return goTo(step - 1)
    // Étape 0 : un brouillon sans type choisi ne contient rien, on ne le garde pas
    if (!rec.wineType) await db.deleteRecord(id)
    else await db.saveRecord(rec)
    navigate('/', { replace: true })
  }

  // Changement de type : la robe, les arômes et la structure dépendent du type → remise à zéro
  const handleTypeChange = (newType) => {
    if (!newType || newType === rec.wineType) return
    const hasTypeData = rec.perception.robe?.length || rec.perception.aromaFamilies?.length || rec.structure?.data
    if (hasTypeData) setPendingType(newType)
    else update({ wineType: newType })
  }

  const applyTypeChange = () => {
    update(r => ({
      wineType: pendingType,
      perception: { ...r.perception, robe: [], aromaFamilies: [] },
      structure: {},
    }))
    setPendingType(null)
  }

  const abandon = async () => {
    await db.deleteRecord(id)
    navigate('/', { replace: true })
  }

  const level = rec.level ?? DEFAULT_LEVEL
  const mcq = rec.session?.mcq ?? null
  // Indices de la dégustation à plusieurs : ceux déjà demandés restent affichés
  const focus = focusFor(rec.session, level)
  const clues = buildClues(rec.session, level)
  const shownClues = clues.slice(0, rec.cluesUsed ?? 0)
  const removedGrapes = shownClues.flatMap(c => c.removeGrapes ?? [])
  const structureData = rec.structure?.v === 2 ? (rec.structure.data ?? {}) : {}
  const onStructureChange = (data) => update({ structure: { v: 2, wineType: rec.wineType, data } })

  // ─── Étape 0 : type de vin ─────────────────────────────────────────────────
  if (step === 0) {
    return (
      <Screen>
        <Header title={rec.session ? `Chez ${rec.session.hostName}` : "Dégustation à l'aveugle"} onBack={goBack} />
        <Body>
          <div>
            <h2 className="step-title">Quel type de vin ?</h2>
            <p className="step-subtitle">Cette hypothèse guide ton observation. Tu pourras en changer.</p>
          </div>
          <div className="type-grid">
            {WINE_TYPES.map(type => (
              <button
                key={type.value}
                className={`type-card ${rec.wineType === type.value ? 'active' : ''}`}
                aria-pressed={rec.wineType === type.value}
                onClick={() => handleTypeChange(type.value)}
              >
                <span className={`dot ${type.value}`} />
                {type.label}
              </button>
            ))}
          </div>
        </Body>
        <Footer>
          <button className="btn btn-primary grow" disabled={!rec.wineType} onClick={goNext}>
            Continuer
          </button>
        </Footer>
        <ConfirmModal
          open={!!pendingType}
          title="Changer de type ?"
          text="Tes observations de robe, d'arômes et de structure seront effacées. Le reste est conservé."
          confirmLabel="Changer"
          onConfirm={applyTypeChange}
          onCancel={() => setPendingType(null)}
        />
      </Screen>
    )
  }

  // ─── Étapes 1-3 : la page du verre (décision 2026-12-10-la-page-du-verre) ─────
  // En haut, ta page (ce que tu as déposé) ; en bas, une seule question à la fois. Les hypothèses gardent leur écran.
  const reasoning = reason(rec)
  const questions = step < 3 ? questionsFor(step, rec, level, history) : []
  const qi = q === 'last' ? questions.length - 1 : Math.min(q, Math.max(questions.length - 1, 0))
  const question = questions[qi]
  const next = () => (step < 3 && qi < questions.length - 1 ? setQ(qi + 1) : (setQ(0), goNext()))
  const back = () => (step < 3 && qi > 0 ? setQ(qi - 1) : (setQ('last'), goBack()))
  const answered = question?.answered?.(rec, structureData)
  const ctx = { rec, level, structureData, onStructureChange, section, history, update }
  const placed = drag ?? pointOf(rec)

  return (
    <Screen className="glass">
      <Header title={number ? `N° ${number}` : 'À l\'aveugle'}
        actions={<span className="land-count">{step} sur {TOTAL_STEPS}</span>} onBack={back} />
      <Body innerRef={bodyRef} className={`glass-body ${step === 3 ? 'hypo' : ''}`}>
        <GlassPage rec={rec} point={placed} compact={step === 3} />
        {step === 3 && (
          <>
            <TastingField rec={rec} level={level} reasoning={reasoning}
              onPick={!rec.session && (level === 'debutant' || level === 'amateur')
                ? (name) => section('hypotheses')(h => ({ ...h, grapes: toggleGrape(h.grapes ?? [], name, true) }))
                : undefined} />
            {clues.length > 0 && level !== 'expert' && (
              <ClueBox clues={clues} shown={shownClues.length} onAsk={() => update(r => ({ cluesUsed: (r.cluesUsed ?? 0) + 1 }))} />
            )}
            <StepHypotheses wineType={rec.wineType} level={level} mcq={mcq} removedGrapes={removedGrapes}
              reasoning={reasoning} record={rec} value={rec.hypotheses} onChange={section('hypotheses')} />
          </>
        )}
      </Body>
      {question && (
        <section className="glass-ask" key={`${step}-${question.id}`} aria-label="La question">
          {focus && <p className="banner focus"><Sparkles size={14} /> {focus}</p>}
          <h2 className="ask-title">{question.title}</h2>
          {question.hint && <p className="ask-hint">{question.hint}</p>}
          {question.render({ ...ctx, drag, setDrag })}
        </section>
      )}
      <Footer>
        <button className="link-btn abandon" onClick={() => setConfirmAbandon(true)}>Abandonner</button>
        <button className="btn btn-primary grow" onClick={next}>
          {step === 3 ? 'Terminer' : question?.optional && !answered ? 'Passer' : 'Suivant'}
        </button>
      </Footer>
      <ConfirmModal
        open={confirmAbandon}
        title="Abandonner cette dégustation ?"
        text="Tes notes seront supprimées. Pour faire une pause, quitte simplement l'écran : tu pourras reprendre depuis l'accueil."
        confirmLabel="Abandonner"
        danger
        onConfirm={abandon}
        onCancel={() => setConfirmAbandon(false)}
      />
    </Screen>
  )
}

// ─── Les questions de la page, une à la fois ─────────────────────────────────
// Chaque question : id, title, hint, optional, answered(rec, data), render(ctx). Les champs et leurs aides viennent
// de data/formulaire.js (seul endroit) ; l'ordre suit le verre : regarder, sentir, puis la bouche.
const MAP_KEYS = ['body', 'texture', 'acidity', 'vivacity']
// Ton point sur la carte, pour tous les types qui en ont une (le raisonnement, lui, ne vaut que rouges et blancs)
const pointOf = (rec) => flavorPoint(perceivedOf(rec), rec.wineType)

function perceptionQuestions(rec, level) {
  const wineType = rec.wineType
  const beginner = level === 'debutant'
  const precise = level === 'confirme' || level === 'expert'
  const robeOptions = ROBE_OPTIONS_BY_TYPE[wineType] ?? []
  const aromaOptions = AROMA_FAMILIES_BY_TYPE[wineType] ?? []
  const perception = (ctx) => ctx.section('perception')
  const qs = []
  if (robeOptions.length) qs.push({
    id: 'robe', title: 'Regarde la robe', optional: true,
    hint: 'Penche le verre au-dessus de quelque chose de blanc et regarde le cœur du vin.',
    answered: r => r.perception?.robe?.length > 0,
    render: (ctx) => <RobePicker options={robeOptions} value={ctx.rec.perception.robe} onChange={v => perception(ctx)(p => ({ ...p, robe: v }))} />,
  })
  if (!beginner) qs.push({
    id: 'intensity', title: 'Il sent fort ?',
    hint: 'Approche le nez sans faire tourner le vin.',
    answered: () => true,
    render: (ctx) => <Slider value={ctx.rec.perception.aromaIntensity} onChange={v => perception(ctx)(p => ({ ...p, aromaIntensity: v }))} minLabel="Discret" maxLabel="Expressif" />,
  })
  if (aromaOptions.length) qs.push({
    id: 'nose', title: 'Qu\'est-ce que tu sens ?', optional: true,
    hint: 'Fais tourner le vin dans le verre, puis sens. Touche ce qui te vient : aucun mot n\'est faux.',
    answered: r => r.perception?.aromaFamilies?.length > 0,
    render: (ctx) => <AromaWheel options={aromaOptions} value={ctx.rec.perception.aromaFamilies}
      onChange={families => perception(ctx)(p => ({ ...p, aromaFamilies: families,
        // retirer une famille retire aussi ses arômes précis
        aromaNotes: (p.aromaNotes ?? []).filter(note => families.some(f => aromasOf(f, wineType).includes(note))) }))} />,
  })
  if (precise) qs.push({
    id: 'precise', title: 'Plus précisément ?', optional: true,
    hint: 'Les arômes des familles que tu as touchées.',
    skip: r => !(r.perception?.aromaFamilies ?? []).length,
    answered: r => r.perception?.aromaNotes?.length > 0,
    render: (ctx) => {
      const details = [...new Set((ctx.rec.perception.aromaFamilies ?? []).flatMap(f => aromasOf(f, wineType)))]
      return <ChipGroup options={asOptions(details)} value={ctx.rec.perception.aromaNotes ?? []} onChange={v => perception(ctx)(p => ({ ...p, aromaNotes: v }))} multi />
    },
  })
  qs.push({
    id: 'own', title: 'Un mot à toi ?', optional: true,
    hint: 'Une image, un souvenir, ce que tu veux garder sur ta page.',
    answered: r => !!r.perception?.notes?.trim(),
    render: (ctx) => <TextField label="Tes mots" optional multiline value={ctx.rec.perception.notes} onChange={v => perception(ctx)(p => ({ ...p, notes: v }))} placeholder="Ça me rappelle…" />,
  })
  return qs
}

function structureQuestions(rec, level, history) {
  const wineType = rec.wineType
  const beginner = level === 'debutant'
  const fields = STRUCTURE_FIELDS[wineType]
  const set = (ctx, key, val) => ctx.onStructureChange({ ...ctx.structureData, [key]: val })
  // Clairet, Autre : pas de grammaire dédiée, une seule question libre
  if (!fields) return [{
    id: 'free', title: 'En bouche', optional: true, answered: () => false,
    render: (ctx) => <StepStructure wineType={wineType} level={level} data={ctx.structureData} onChange={ctx.onStructureChange} />,
  }]
  const visible = (data) => fields.filter(f => (!beginner || f.beginner) && (!f.showIf || f.showIf(data)))
  const onMap = level !== 'expert' && !!FLAVOR_AXES[wineType]
  const one = (f) => ({
    id: f.key, title: f.label, hint: f.hint, optional: f.optional,
    answered: (r, data) => data[f.key] != null && (!Array.isArray(data[f.key]) || data[f.key].length > 0),
    render: (ctx) => f.key === 'finish'
      ? <><FinishHold options={f.options} value={ctx.structureData.finish} onChange={v => set(ctx, 'finish', v)} />
          <Gauge options={f.options} value={ctx.structureData.finish} onChange={v => set(ctx, 'finish', v)} /></>
      : f.scale ? <Gauge options={f.options} value={ctx.structureData[f.key]} onChange={v => set(ctx, f.key, v)} />
      : <ChipGroup options={f.options} value={ctx.structureData[f.key]} onChange={v => set(ctx, f.key, v)} multi={f.multi} />,
  })
  const qs = []
  if (beginner && COMPARE_FIELD[wineType] && history.length) qs.push({
    id: 'compare', title: 'Par rapport au dernier', optional: true, answered: () => false,
    skip: () => !compareReference(wineType, history),
    render: (ctx) => <CompareHint wineType={wineType} data={ctx.structureData} onChange={ctx.onStructureChange} history={history} />,
  })
  const tannin = fields.find(f => f.key === 'taninIntensity')
  if (tannin) qs.push(one(tannin))
  const map = onMap && {
    id: 'map', title: 'Où est-il, en bouche ?', optional: true,
    hint: `Glisse ton point : vers «\u00a0${FLAVOR_AXES[wineType].x[1].toLowerCase()}\u00a0» s'il a du corps, vers «\u00a0${FLAVOR_AXES[wineType].y[1].toLowerCase()}\u00a0» s'il fait saliver.`,
    answered: (r) => !!pointOf(r),
    render: (ctx) => <MapQuestion {...ctx} />,
  }
  // les bulles se sentent avant le corps : pour un pétillant, la carte vient après elles
  const bubblesFirst = wineType === 'petillant'
  if (map && !bubblesFirst) qs.push(map)
  // le reste, dans l'ordre de la bouche : une question par champ au Débutant ; « préciser » d'un coup sinon
  const rest = (data) => visible(data).filter(f => f.key !== 'taninIntensity' && f.key !== 'finish' && !(onMap && MAP_KEYS.includes(f.key)))
  if (beginner) rest(rec.structure?.data ?? {}).forEach(f => qs.push(one(f)))
  else qs.push({
    id: 'detail', title: 'Préciser, si tu veux', optional: true,
    hint: 'Ce que tu ne notes pas reste vide, et c\'est très bien.',
    answered: (r, data) => rest(data).some(f => data[f.key] != null),
    render: (ctx) => rest(ctx.structureData).map(f => (
      <Field key={f.key} label={f.label} optional={f.optional} hint={f.hint}>
        {f.scale ? <Gauge options={f.options} value={ctx.structureData[f.key]} onChange={v => set(ctx, f.key, v)} />
          : <ChipGroup options={f.options} value={ctx.structureData[f.key]} onChange={v => set(ctx, f.key, v)} multi={f.multi} />}
      </Field>
    )),
  })
  if (map && bubblesFirst) qs.push(map)
  const finish = visible(rec.structure?.data ?? {}).find(f => f.key === 'finish')
  if (finish) qs.push({ ...one(finish), title: 'Combien de temps il reste ?', hint: null })
  return qs
}

function questionsFor(step, rec, level, history) {
  const qs = step === 1 ? perceptionQuestions(rec, level) : structureQuestions(rec, level, history)
  return qs.filter(q => !q.skip?.(rec))
}

// « Où est-il, en bouche ? » : on glisse son point ; à la levée du doigt, le corps et l'acidité les plus proches
// sont notés (pour un rouge, le corps tient compte des tanins déjà notés : le point reste sous le doigt)
function MapQuestion({ rec, level, structureData, onStructureChange, drag, setDrag }) {
  const color = rec.wineType
  const axes = AXES_BY_TYPE[color] ?? {}
  const committed = pointOf(rec)
  const point = drag ?? committed
  const near = point && level !== 'confirme' ? nearestGrapes(color, point, 2) : []
  const nearest = (values, target) => Object.entries(values).reduce((a, b) => Math.abs(b[1] - target) < Math.abs(a[1] - target) ? b : a)[0]
  const place = (p) => {
    const data = { ...structureData }
    if (axes.body) {
      const t = color === 'rouge' && axes.tannin ? axes.tannin.values[data[axes.tannin.key]] : undefined
      data[axes.body.key] = nearest(axes.body.values, t != null ? 2 * p.x - t : p.x)
    }
    if (axes.acidity) data[axes.acidity.key] = nearest(axes.acidity.values, p.y)
    onStructureChange(data)
  }
  const onKey = (e) => {
    const step = { ArrowLeft: [-0.75, 0], ArrowRight: [0.75, 0], ArrowUp: [0, 0.75], ArrowDown: [0, -0.75] }[e.key]
    if (!step) return
    e.preventDefault()
    const from = committed ?? { x: 3, y: 3 }
    place({ x: Math.min(5, Math.max(1, from.x + step[0])), y: Math.min(5, Math.max(1, from.y + step[1])) })
  }
  return (
    <div className="ask-map" tabIndex={0} onKeyDown={onKey} role="group" aria-label="Ton vin sur la carte des saveurs : glisse ton point, ou utilise les flèches">
      <FlavorMap color={color} you={point} near={near} onPlace={(p, final) => { if (final) { setDrag(null); place(p) } else setDrag(p) }} />
      <p className="ask-say" aria-live="polite">
        {!point ? 'Touche la carte là où tu le sens.' : near.length ? `Proche de ${near.join(' et de ')}.` : 'Ton point est posé.'}
      </p>
    </div>
  )
}

// ─── Étape 2 — Structure (une grammaire par type) ────────────────────────────
// Chaque champ : key, label, options · hint (aide) · multi · optional · showIf(data) · beginner (gardé au niveau Débutant)
// scale : les options vont du plus faible au plus fort → saisie par une jauge plutôt que par des pastilles

// Les champs de chaque type, leur ordre, leur niveau et leurs aides : data/formulaire.js
const STRUCTURE_FIELDS = STRUCTURE

// Comparer plutôt que décrire : on situe mieux un vin par rapport à un autre que dans l'absolu.
// Le Débutant peut placer le corps du vin par rapport à sa dernière dégustation du même type.
const COMPARE_FIELD = { rouge: { key: 'body', options: BODY_3, words: ['Plus léger', 'Pareil', 'Plus ample'] }, blanc: { key: 'texture', options: TEXTURE_WHITE, words: ['Plus léger', 'Pareil', 'Plus rond'] } }

const compareReference = (wineType, history) => {
  const field = COMPARE_FIELD[wineType]
  return field && history.find(r => r.wineType === wineType && r.reality?.type === wineType && r.structure?.data?.[field.key] && recordTitle(r) !== 'Vin inconnu')
}

function CompareHint({ wineType, data, onChange, history }) {
  const field = COMPARE_FIELD[wineType]
  const reference = compareReference(wineType, history)
  if (!reference) return null
  const refIndex = field.options.findIndex(o => o.value === reference.structure.data[field.key])
  const index = field.options.findIndex(o => o.value === data[field.key])
  const current = index < 0 ? null : Math.sign(index - refIndex)
  const pick = (direction) => {
    const target = Math.min(Math.max(refIndex + direction, 0), field.options.length - 1)
    onChange({ ...data, [field.key]: current === direction ? null : field.options[target].value })
  }
  return (
    <Field label={`Par rapport à ${recordTitle(reference)}`} optional hintOpen
      hint={`Ton dernier ${wineType} goûté à l'aveugle : tu l'avais trouvé ${field.options[refIndex].label.toLowerCase()}. Celui-ci te paraît :`}>
      <div className="chips">
        {[-1, 0, 1].map((direction, i) => (
          <button type="button" key={direction} className={`chip ${current === direction ? 'active' : ''}`} aria-pressed={current === direction} onClick={() => pick(direction)}>
            {field.words[i]}
          </button>
        ))}
      </div>
    </Field>
  )
}

function StepStructure({ wineType, level, data, onChange, history = [] }) {
  const set = (key, val) => onChange({ ...data, [key]: val })
  const beginner = level === 'debutant'
  const fields = STRUCTURE_FIELDS[wineType]

  // Clairet, Autre : pas de grammaire dédiée → saisie libre
  if (!fields) {
    return (
      <>
        <p className="banner">Pas de grille dédiée pour ce type de vin : décris librement ce que tu ressens en bouche.</p>
        <Field label="Corps" optional><Gauge options={BODY_3} value={data.body} onChange={v => set('body', v)} /></Field>
        <Field label="Longueur" optional><Gauge options={FINISH_3} value={data.finish} onChange={v => set('finish', v)} /></Field>
        <TextField label="Notes libres — bouche" optional multiline value={data.paletteFree} onChange={v => set('paletteFree', v)} placeholder="Texture, structure, impressions…" />
      </>
    )
  }

  const shown = fields
    .filter(f => (!beginner || f.beginner) && (!f.showIf || f.showIf(data)))
    .map(f => (
      // Débutant : les aides sont affichées d'office
      <Field key={f.key} label={f.label} optional={f.optional} hint={f.hint} hintOpen={beginner}>
        {f.key === 'finish' && <FinishHold options={f.options} value={data.finish} onChange={v => set('finish', v)} />}
        {f.scale
          ? <Gauge options={f.options} value={data[f.key]} onChange={v => set(f.key, v)} />
          : <ChipGroup options={f.options} value={data[f.key]} onChange={v => set(f.key, v)} multi={f.multi} />}
      </Field>
    ))
  return (
    <>
      {beginner && <CompareHint wineType={wineType} data={data} onChange={onChange} history={history} />}
      {shown}
    </>
  )
}

// ─── Étape 3 — Hypothèses ────────────────────────────────────────────────────

// Indices à la demande : l'invité choisit d'être aidé, et le nombre d'indices figure dans son résultat
function ClueBox({ clues, shown, onAsk }) {
  const left = clues.length - shown
  return (
    <div className="clue-box">
      {clues.slice(0, shown).map((clue, i) => (
        <p key={i} className="insight"><Lightbulb size={16} /><span>{clue.text}</span></p>
      ))}
      {left > 0 && (
        <button type="button" className="btn btn-ghost block" onClick={onAsk}>
          <Lightbulb size={18} /> {shown === 0 ? 'Demander un indice' : 'Un autre indice'} ({left} {left > 1 ? 'restants' : 'restant'})
        </button>
      )}
    </div>
  )
}

// ─── Aux hypothèses : ton point sur la carte, tes cépages choisis marqués ─────
// Ne montre que la base et tes notes : rien sur la vraie bouteille (règle 5). Cépages proches au Débutant et à
// l'Amateur (touchables pour les choisir en solo), carte seule au Confirmé, rien à l'Expert.
function TastingField({ rec, level, reasoning, onPick }) {
  const { color, point } = reasoning
  if (!point || !FLAVOR_AXES[color] || level === 'expert') return null
  const hints = level !== 'confirme'
  const chosen = rec.hypotheses?.grapes ?? []
  const near = hints ? [...new Set([...chosen, ...nearestGrapes(color, point, 3)])] : chosen
  return (
    <div className="hypo-map" aria-live="polite">
      <FlavorMap color={color} you={point} near={near} onPick={onPick} />
      {onPick && <p className="ask-say">Touche un cépage pour le choisir.</p>}
    </div>
  )
}

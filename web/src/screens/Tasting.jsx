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
import { STRUCTURE } from '../data/formulaire'
import { DEFAULT_LEVEL } from '../data/levels'
import { buildClues, focusFor } from '../utils/session'
import { reason } from '../utils/reasoning'
import StepHypotheses from '../components/Hypotheses'
import FlavorMap, { nearestGrapes } from '../components/FlavorMap'
import { toggleGrape } from '../components/Reasoning'
import { FLAVOR_AXES } from '../utils/profile'
import { RobePicker, AromaWheel, Gauge, RobeStain, FinishHold } from '../components/Sensory'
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

  // Dégustations à l'aveugle déjà terminées : elles servent de repère au Débutant ("plus léger que…")
  useEffect(() => { db.listRecords().then(all => setHistory(all.filter(r => r.mode === 'blind' && r.status === 'done'))) }, [])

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
        <Header title="Dégustation à l'aveugle" label={rec.session ? `Organisée par ${rec.session.hostName}` : undefined} onBack={goBack} />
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

  // ─── Étapes 1-3 ────────────────────────────────────────────────────────────
  const info = STEPS[step - 1]

  return (
    <Screen>
      {/* Le paysage et la feuille (plan lot 5) : en haut, le champ de ce que tu explores ; dessous, la feuille où tu notes */}
      <div className="landscape">
        <Header title={info.label} actions={<span className="land-count">{step} sur {TOTAL_STEPS}</span>} onBack={goBack} />
        <TastingField step={step} rec={rec} level={level} reasoning={reason(rec)}
          onPick={step === 3 && !rec.session && (level === 'debutant' || level === 'amateur')
            ? (name) => section('hypotheses')(h => ({ ...h, grapes: toggleGrape(h.grapes ?? [], name, true) }))
            : undefined} />
      </div>
      <Body innerRef={bodyRef} className="sheet-body-field">
        <p className="step-subtitle">{info.subtitle}</p>
        {/* Piste d'attention préparée par l'assistant de l'hôte : affichée pendant qu'on regarde et qu'on goûte */}
        {focus && step <= 2 && <p className="banner focus"><Sparkles size={14} /> {focus}</p>}
        {step === 1 && <StepPerception wineType={rec.wineType} level={level} value={rec.perception} onChange={section('perception')} />}
        {step === 2 && <StepStructure wineType={rec.wineType} level={level} data={structureData} onChange={onStructureChange} history={history} />}
        {/* Indices à la demande : pour tous sauf l'Expert, qui déguste sans aide */}
        {step === 3 && clues.length > 0 && level !== 'expert' && (
          <ClueBox clues={clues} shown={shownClues.length} onAsk={() => update(r => ({ cluesUsed: (r.cluesUsed ?? 0) + 1 }))} />
        )}
        {step === 3 && (
          <StepHypotheses
            wineType={rec.wineType}
            level={level}
            mcq={mcq}
            removedGrapes={removedGrapes}
            reasoning={reason(rec)}
            record={rec}
            value={rec.hypotheses}
            onChange={section('hypotheses')}
          />
        )}
      </Body>
      <Footer>
        <button className="link-btn abandon" onClick={() => setConfirmAbandon(true)}>Abandonner</button>
        <button className="btn btn-primary grow" onClick={goNext}>
          {step < TOTAL_STEPS ? 'Suivant' : 'Terminer'}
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

// ─── Étape 1 — Perception (selon le type) ────────────────────────────────────

function StepPerception({ wineType, level, value, onChange }) {
  const set = (key, val) => onChange(prev => ({ ...prev, [key]: val }))
  const robeOptions = ROBE_OPTIONS_BY_TYPE[wineType] ?? []
  const aromaOptions = AROMA_FAMILIES_BY_TYPE[wineType] ?? []
  const beginner = level === 'debutant'
  // Arômes précis : proposés au Confirmé et à l'Expert, sous les familles qu'ils ont touchées
  const precise = level === 'confirme' || level === 'expert'
  const details = precise ? (value.aromaFamilies ?? []).flatMap(family => aromasOf(family, wineType)) : []
  // Retirer une famille retire aussi ses arômes précis
  const setFamilies = (families) => onChange(prev => ({
    ...prev,
    aromaFamilies: families,
    aromaNotes: (prev.aromaNotes ?? []).filter(note => families.some(family => aromasOf(family, wineType).includes(note))),
  }))

  return (
    <>
      {robeOptions.length > 0 && (
        <Field label={beginner ? 'Sa couleur' : 'Robe'} optional hintOpen={beginner}
          hint={beginner ? 'Penche le verre au-dessus de quelque chose de blanc et regarde le bord du vin.' : undefined}>
          <RobePicker options={robeOptions} value={value.robe} onChange={v => set('robe', v)} />
        </Field>
      )}
      {!beginner && (
        <Field label={`Intensité aromatique — ${value.aromaIntensity}/5`}>
          <Slider value={value.aromaIntensity} onChange={v => set('aromaIntensity', v)} minLabel="Discret" maxLabel="Expressif" />
        </Field>
      )}
      {aromaOptions.length > 0 && (
        <Field label={beginner ? 'Ce que tu sens' : 'Familles aromatiques'} optional hintOpen={beginner}
          hint={beginner ? 'Fais tourner le vin dans le verre, puis sens. Coche tout ce qui te vient, sans chercher le mot juste.' : undefined}>
          <AromaWheel options={aromaOptions} value={value.aromaFamilies} onChange={setFamilies} />
        </Field>
      )}
      {details.length > 0 && (
        <Field label="Plus précisément" optional>
          <ChipGroup options={asOptions([...new Set(details)])} value={value.aromaNotes ?? []} onChange={v => set('aromaNotes', v)} multi />
        </Field>
      )}
      <TextField label="Autres notes" optional multiline value={value.notes} onChange={v => set('notes', v)} placeholder="Notes libres, impressions…" />
    </>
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

function CompareHint({ wineType, data, onChange, history }) {
  const field = COMPARE_FIELD[wineType]
  const reference = field && history.find(r => r.wineType === wineType && r.reality?.type === wineType && r.structure?.data?.[field.key] && recordTitle(r) !== 'Vin inconnu')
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

// ─── « Où est ton vin ? » — la carte des saveurs suit les notes de bouche ─────
// Ne montre que la base et les notes du dégustateur : rien sur la vraie bouteille (règle 5).
// Le champ de la dégustation : ce que tu explores, à partir de tes seules notes (règle 5).
//   étape 1 : la robe choisie (la couleur du vin lui-même) et les familles d'arômes, posées sur le champ
//   étapes 2 et 3 : ta place sur la carte des saveurs ; cépages proches au Débutant et à l'Amateur, carte seule au
//   Confirmé, tes mots seuls à l'Expert ; à l'étape 3, tes cépages choisis y sont marqués (touchables en solo guidé)
function TastingField({ step, rec, level, reasoning, onPick }) {
  const { color, point } = reasoning
  const axes = FLAVOR_AXES[color]
  const side = (v, [low, high], mid) => v < 2.5 ? low.toLowerCase() : v > 3.5 ? high.toLowerCase() : mid
  const words = point && axes ? `Plutôt ${side(point.x, axes.x, 'de corps moyen')} et ${side(point.y, axes.y, 'équilibré')}.` : null
  if (step === 1) {
    const robe = rec.perception?.robe?.[0]
    const families = rec.perception?.aromaFamilies ?? []
    return (
      <div className="land-body land-nose" aria-live="polite">
        {robe ? <RobeStain name={robe} /> : <span className="land-stain-empty" aria-hidden="true" />}
        <p className="land-say">{robe || families.length ? [robe, ...families].filter(Boolean).join(', ') : 'Regarde la robe, puis sens le vin.'}</p>
      </div>
    )
  }
  if (!axes || level === 'expert') {
    return <div className="land-body"><p className="land-say big">{words ?? 'Note la matière et l\'acidité.'}</p></div>
  }
  const hints = level !== 'confirme'
  const chosen = step === 3 ? (rec.hypotheses?.grapes ?? []) : []
  const near = point && hints ? [...new Set([...chosen, ...nearestGrapes(color, point, 3)])] : chosen
  return (
    <div className="land-body" aria-live="polite">
      {point ? <FlavorMap color={color} you={point} near={near} onPick={onPick} />
        : <p className="land-say big">Note la matière et l'acidité : ton vin apparaîtra ici, sur la carte des saveurs.</p>}
      {point && <p className="land-say">{words}{hints && step === 2 && near.length > 0 && ` Proche de ${near.slice(0, -1).join(', ')} et ${near.at(-1)}.`}{onPick && ' Touche un cépage pour le choisir.'}</p>}
    </div>
  )
}

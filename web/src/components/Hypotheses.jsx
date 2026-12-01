// Étape Hypothèses — un écran qui raisonne avec le joueur (décision 2026-12-01-hypotheses-qui-raisonnent).
// Une seule question d'origine (région OU pays) ; ce qui s'en déduit (pays, climat) est affiché comme
// déduit, corrigeable, et n'est plus demandé. Ce que l'app fait de ses connaissances dépend du niveau :
//   Débutant : origine → petit cours de la région → cépage en bonus parmi ceux de la région
//   Amateur  : origine → cépage pas à pas (climat sauté s'il est connu, cépages typiques en tête)
//   Confirmé : rien n'est trié ni filtré par la base (ne pas souffler la réponse par élimination)
//   Expert   : tout ouvert, du plus large au plus précis
// Anti-révélation : tout part des choix du joueur (et, à plusieurs, des propositions de l'hôte).
import { useState } from 'react'
import { ChevronDown, ChevronUp, GraduationCap, Check, MapPin } from 'lucide-react'
import { Field, TextField, ChipGroup, TagInput, SuggestInput, Slider } from './Inputs'
import { AppellationInput } from './Forms'
import { GuidedGrape, GrapeChoice, Insight } from './Reasoning'
import { CLIMATE_OPTIONS, SOIL_OPTIONS, COUNTRIES } from '../data/wineData'
import { GRAPE_VARIETIES_SORTED } from '../data/grapeVarieties'
import { commonGrapesFor } from '../data/levels'
import { typicalGrapes, regionsFor } from '../data/regionGrapes'
import { withOrigin, originOf, searchOrigins, resolveOrigin, whereGrows, appellationsOf } from '../utils/knowledge'
import { vintageRanges } from '../utils/session'
import { listInWords } from '../utils/reasoning'

const asOptions = (labels) => (labels ?? []).map(l => ({ value: l, label: l }))
const labelOf = (options, value) => options.find(o => o.value === value)?.label ?? value
const ABROAD = COUNTRIES.filter(c => c !== 'France' && c !== 'Autre')

const PLACE_HINT = 'Pense au climat : un vin léger et vif vient souvent du nord (Loire, Bourgogne, Alsace), un vin chaleureux et ample du sud (Rhône, Languedoc, Provence).'

export default function StepHypotheses({ wineType, level, mcq, removedGrapes = [], reasoning, value, onChange }) {
  const props = { wineType, mcq, removedGrapes, reasoning, value, onChange }
  if (level === 'debutant') return <Beginner {...props} />
  if (level === 'amateur') return <Amateur {...props} />
  return <Advanced {...props} expert={level === 'expert'} />
}

// ─── Origine ──────────────────────────────────────────────────────────────────

// Propositions d'origine en choix à cocher : celles de l'hôte (une seule est la bonne), sinon les
// régions françaises que la base connaît pour ce type de vin.
function originChoices(mcq, wineType) {
  if (mcq?.region) return { options: mcq.region, fromHost: true }
  if (mcq?.country) return { options: mcq.country, fromHost: true }
  return { options: regionsFor(wineType), fromHost: false }
}

// Ce que l'app a déduit de l'origine, affiché comme tel. « Corriger » rouvre les champs.
function Deduced({ value, onChange }) {
  const [editing, setEditing] = useState(false)
  const deduced = value.deduced ?? []
  const origin = originOf(value)
  const known = resolveOrigin(origin)
  const set = (key, val) => onChange(prev => ({ ...prev, [key]: val, deduced: (prev.deduced ?? []).filter(d => d !== key) }))

  // Origine hors de la base (« Rioja ») : on demande le pays, sans rien supposer
  if (origin && !known && !value.country) {
    return (
      <Field label="Dans quel pays ?" optional>
        <ChipGroup options={asOptions(COUNTRIES.filter(c => c !== 'Autre'))} value={value.country || null} onChange={v => set('country', v ?? '')} scroll />
      </Field>
    )
  }
  if (!deduced.length) return null

  const parts = []
  if (deduced.includes('country')) parts.push(value.country)
  if (deduced.includes('climate')) parts.push(`climat ${labelOf(CLIMATE_OPTIONS, value.climate).toLowerCase()}`)

  return (
    <div className="deduced">
      <p className="deduced-line">
        <Check size={14} /> {parts.join(' · ')} <span className="muted">— déduit de {origin}</span>
        <button type="button" className="text-link" onClick={() => setEditing(v => !v)}>{editing ? 'OK' : 'Corriger'}</button>
      </p>
      {editing && (
        <>
          {deduced.includes('country') && (
            <Field label="Pays" optional>
              <ChipGroup options={asOptions(COUNTRIES.filter(c => c !== 'Autre'))} value={value.country || null} onChange={v => set('country', v ?? '')} scroll />
            </Field>
          )}
          <Field label="Climat" optional>
            <ChipGroup options={CLIMATE_OPTIONS} value={value.climate} onChange={v => set('climate', v)} />
          </Field>
        </>
      )}
    </div>
  )
}

// Saisie libre d'une origine (région ou pays), avec suggestions
// Pendant la frappe, rien n'est déduit (« Bord » n'est pas une origine) : l'origine n'est retenue
// qu'au choix d'une suggestion, quand le texte correspond exactement à une origine connue, ou quand
// on quitte le champ (une origine inconnue comme « Rioja » est alors gardée telle quelle).
function OriginSearch({ value, onChange, label = 'D\'où vient-il ?', hint }) {
  const [text, setText] = useState(originOf(value))
  const commit = (t) => { setText(t); onChange(prev => withOrigin(prev, t.trim())) }
  const type = (t) => { setText(t); if (resolveOrigin(t) || !t.trim()) commit(t) }
  return (
    <Field label={label} optional hint={hint}>
      <SuggestInput
        value={text}
        onChange={type}
        onLeave={() => { if (text.trim() !== originOf(value)) commit(text) }}
        getSuggestions={searchOrigins}
        onPick={o => commit(o.name)}
        renderSuggestion={o => <>{o.name} <small>· {o.kind === 'region' ? 'France' : 'pays'}</small></>}
        placeholder="Une région ou un pays : Bordeaux, Loire, Italie…"
      />
    </Field>
  )
}

// Choix à cocher d'une origine (Débutant, et propositions de l'hôte)
function OriginChips({ choices, value, onChange, label = 'De quelle région vient-il ?' }) {
  const [abroad, setAbroad] = useState(!!value.country && value.country !== 'France' && !value.region)
  const current = originOf(value) || null
  const pick = (v) => onChange(prev => withOrigin(prev, v ?? ''))
  return (
    <Field label={label} optional hintOpen
      hint={choices.fromHost ? 'Une seule proposition est la bonne. ' + PLACE_HINT : PLACE_HINT}>
      <ChipGroup options={asOptions(choices.options)} value={choices.options.includes(current) ? current : null} onChange={pick} />
      {!choices.fromHost && (
        abroad ? (
          <>
            <p className="muted left">Hors de France :</p>
            <ChipGroup options={asOptions(ABROAD)} value={ABROAD.includes(current) ? current : null} onChange={pick} scroll />
          </>
        ) : (
          <button type="button" className="link-btn left" onClick={() => setAbroad(true)}>Il ne vient pas de France ?</button>
        )
      )}
    </Field>
  )
}

// ─── Âge et confiance ─────────────────────────────────────────────────────────

// `age` : ce que la robe et les arômes notés disent de l'âge (Débutant, Amateur), ou null
function AgeRange({ value, onChange, age = null }) {
  const ranges = vintageRanges()
  return (
    <Field label="Quel âge ?" optional hint="Un vin jeune a des arômes de fruit frais. Avec l'âge viennent le sous-bois, le cuir, les fruits secs.">
      {age && <Insight>Tu as noté {listInWords(age.reasons)} : ça fait penser à un vin {age.value === 'jeune' ? 'plutôt jeune' : 'qui a déjà vieilli'}.</Insight>}
      <ChipGroup
        options={ranges.map(r => ({ value: r.label, label: r.label }))}
        value={value.vintageRange?.label ?? null}
        onChange={label => onChange(prev => ({ ...prev, vintageRange: ranges.find(r => r.label === label) ?? null, vintage: '' }))}
      />
    </Field>
  )
}

function Confidence({ value, onChange, beginner }) {
  return (
    <Field label={`${beginner ? 'Tu es sûr de toi ?' : 'Confiance'} — ${value.confidence}/5`} optional>
      <Slider value={value.confidence} onChange={v => onChange(prev => ({ ...prev, confidence: v }))} minLabel="Pas du tout" maxLabel="Certain" />
    </Field>
  )
}

function Bonus({ label, open: initiallyOpen, children }) {
  const [open, setOpen] = useState(initiallyOpen)
  return (
    <>
      <button type="button" className="collapse-btn" onClick={() => setOpen(v => !v)} aria-expanded={open}>
        {label}
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {open && children}
    </>
  )
}

// ─── Débutant ─────────────────────────────────────────────────────────────────
// L'origine d'abord ; une fois la région choisie, un petit cours dit quels cépages on y trouve,
// et le cépage devient un bonus à choisir parmi eux.

function Beginner({ wineType, mcq, removedGrapes, reasoning, value, onChange }) {
  const set = (patch) => onChange(prev => ({ ...prev, ...patch }))
  const choices = originChoices(mcq, wineType)
  const lesson = value.region ? typicalGrapes(value.region, wineType) : null
  const sessionGrapes = mcq?.grape ? mcq.grape.filter(g => !removedGrapes.includes(g)) : null
  const grapeOptions = sessionGrapes ?? lesson?.grapes ?? commonGrapesFor(wineType)
  // Avec assez de notes, chaque cépage dit en quoi il colle (ou non) avec ce que le joueur a noté,
  // et les plus proches de ses notes passent devant
  const withNotes = reasoning.available && reasoning.enough
  const ordered = withNotes
    ? [...grapeOptions].sort((x, y) => (reasoning.fitOf(y)?.score ?? -1) - (reasoning.fitOf(x)?.score ?? -1))
    : grapeOptions
  const picked = value.grapes?.[0] ?? null

  return (
    <>
      <OriginChips choices={choices} value={value} onChange={onChange}
        label={mcq?.country ? 'De quel pays vient-il ?' : 'D\'où vient-il ?'} />
      <Deduced value={value} onChange={onChange} />

      {lesson && (
        <div className="lesson-box">
          <p className="lesson-title"><GraduationCap size={16} /> Le petit cours · {lesson.region}</p>
          <p>{lesson.note}</p>
        </div>
      )}

      <Field label="Bonus : et le cépage ?" optional hintOpen
        hint={sessionGrapes
          ? 'Le cépage est la variété de raisin. Une seule proposition est la bonne. Si tu ne sais pas, laisse vide : ce n\'est pas grave.'
          : lesson
            ? `Le cépage est la variété de raisin. Voici ceux qu'on trouve le plus en ${lesson.region}. Si tu ne sais pas, laisse vide.`
            : 'Le cépage est la variété de raisin. Choisis d\'abord d\'où vient le vin : on te dira lesquels y poussent.'}>
        {withNotes ? (
          <div className="level-list" role="radiogroup" aria-label="Cépage">
            {ordered.map(name => (
              <GrapeChoice key={name} name={name} fit={reasoning.fitOf(name)} selected={picked === name}
                onPick={() => set({ grapes: picked === name ? [] : [name] })} />
            ))}
          </div>
        ) : (
          <ChipGroup options={asOptions(ordered)} value={picked} onChange={v => set({ grapes: v ? [v] : [] })} />
        )}
      </Field>

      <AgeRange value={value} onChange={onChange} age={reasoning.age ?? null} />
      <Confidence value={value} onChange={onChange} beginner />
    </>
  )
}

// ─── Amateur ──────────────────────────────────────────────────────────────────
// L'origine d'abord, puis le cépage pas à pas. Les connaissances aident dans les deux sens :
// l'origine fait remonter ses cépages typiques ; un cépage choisi d'abord dit où il pousse.

function Amateur({ wineType, mcq, removedGrapes, reasoning, value, onChange }) {
  const set = (patch) => onChange(prev => ({ ...prev, ...patch }))
  const choices = originChoices(mcq, wineType)
  const sessionGrapes = mcq?.grape ? mcq.grape.filter(g => !removedGrapes.includes(g)) : null
  const origin = originOf(value)
  const known = resolveOrigin(origin)
  const lesson = value.region ? typicalGrapes(value.region, wineType) : null
  const typical = lesson ? { place: lesson.region, grapes: lesson.grapes } : null
  const knownClimate = value.deduced?.includes('climate') && value.climate ? { value: value.climate, from: origin } : null
  const grows = !origin && value.grapes?.[0] ? whereGrows(value.grapes[0]) : null
  const appellations = value.region && known ? appellationsOf(value.region) : []

  return (
    <>
      {choices.fromHost
        ? <OriginChips choices={choices} value={value} onChange={onChange} label={mcq?.country ? 'De quel pays vient-il ?' : 'De quelle région vient-il ?'} />
        : <OriginSearch value={value} onChange={onChange} hint={PLACE_HINT} />}
      <Deduced value={value} onChange={onChange} />
      {grows && (
        <p className="insight-line"><MapPin size={14} /> Le {grows.grape} pousse surtout {listInWords([
          ...grows.regions.map(r => `en ${r}`),
          ...grows.countries.slice(0, 3).map(c => `en ${c}`),
        ])}.</p>
      )}

      {reasoning.available ? (
        <GuidedGrape reasoning={reasoning} grapeOptions={sessionGrapes} fallbackGrapes={commonGrapesFor(wineType)}
          value={value} onChange={onChange} knownClimate={knownClimate} typical={sessionGrapes ? null : typical} />
      ) : (
        <Field label="Quel cépage ?" optional hint="Le cépage est la variété de raisin. C'est lui qui donne l'essentiel du goût." hintOpen>
          {sessionGrapes && <p className="banner">Une seule proposition est la bonne. Fie-toi à ce que tu as senti.</p>}
          <ChipGroup options={asOptions(sessionGrapes ?? [...new Set([...(typical?.grapes ?? []), ...commonGrapesFor(wineType)])])}
            value={value.grapes?.[0] ?? null} onChange={v => set({ grapes: v ? [v] : [] })} />
        </Field>
      )}

      <AgeRange value={value} onChange={onChange} age={reasoning.age ?? null} />
      <Confidence value={value} onChange={onChange} />

      {appellations.length > 0 && (
        <Bonus label={`Bonus : l'appellation en ${value.region}`} open={!!value.appellation}>
          <Field label="Appellation" optional>
            <ChipGroup options={asOptions(appellations)} value={value.appellation || null} onChange={v => set({ appellation: v ?? '' })} scroll />
          </Field>
        </Bonus>
      )}
    </>
  )
}

// ─── Confirmé et Expert ───────────────────────────────────────────────────────
// Saisie libre. La base ne trie ni ne filtre rien (pas de réponse soufflée par élimination) ;
// seules les déductions logiques de l'origine (pays, climat) s'appliquent, corrigeables.
// Ordre : du plus large au plus précis.

function Advanced({ expert, value, onChange }) {
  const set = (key, val) => onChange(prev => ({ ...prev, [key]: val }))
  const vintageField = (
    <TextField label="Millésime" optional value={value.vintage}
      onChange={v => onChange(prev => ({ ...prev, vintage: v.replace(/\D/g, '').slice(0, 4), vintageRange: null }))}
      inputMode="numeric" placeholder="Ex : 2019" />
  )
  const appellationField = (
    <Field label="Appellation" optional>
      <AppellationInput value={value.appellation} onChange={v => set('appellation', v)} onPickAppellation={a => set('appellation', a.name)} placeholder="Ex : Pommard, Barolo…" />
    </Field>
  )
  const grapesField = (
    <Field label="Cépage(s)" optional>
      <TagInput tags={value.grapes} onChange={v => set('grapes', v)} suggestions={GRAPE_VARIETIES_SORTED} placeholder="Ex : Pinot Noir…" />
    </Field>
  )
  const producerField = <TextField label="Producteur" optional value={value.producer} onChange={v => set('producer', v)} placeholder="Ex : Domaine de la Romanée-Conti…" />
  const soilField = (
    <Field label="Sol" optional hint="Le sol marque le vin : le calcaire donne de la tension, l'argile de la rondeur, le granit du fruit croquant.">
      <ChipGroup options={SOIL_OPTIONS} value={value.soil} onChange={v => set('soil', v)} />
    </Field>
  )
  const climateField = !value.deduced?.includes('climate') && (
    <Field label="Climat perçu" optional>
      <ChipGroup options={CLIMATE_OPTIONS} value={value.climate} onChange={v => set('climate', v)} />
    </Field>
  )

  if (expert) {
    return (
      <>
        <OriginSearch value={value} onChange={onChange} />
        <Deduced value={value} onChange={onChange} />
        {appellationField}
        {grapesField}
        {vintageField}
        {producerField}
        {soilField}
        {climateField}
        <Confidence value={value} onChange={onChange} />
      </>
    )
  }

  const hasBonus = !!(value.appellation || value.producer || value.soil)
  return (
    <>
      <OriginSearch value={value} onChange={onChange} />
      <Deduced value={value} onChange={onChange} />
      {grapesField}
      {vintageField}
      {climateField}
      <Confidence value={value} onChange={onChange} />
      <Bonus label="Bonus : le terroir et la précision" open={hasBonus}>
        {soilField}
        {appellationField}
        {producerField}
      </Bonus>
    </>
  )
}

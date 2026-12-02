// Étape Hypothèses — un écran qui raisonne avec le joueur (décision 2026-12-01-hypotheses-qui-raisonnent).
// Une seule question d'origine (région OU pays) ; ce qui s'en déduit (pays, climat) est affiché comme
// déduit, corrigeable, et n'est plus demandé. Ce que l'app fait de ses connaissances dépend du niveau :
//   Débutant : origine → petit cours de la région → cépage en bonus parmi ceux de la région
//   Amateur  : origine → cépage pas à pas (climat sauté s'il est connu, cépages typiques en tête)
//   Confirmé : rien n'est trié ni filtré par la base (ne pas souffler la réponse par élimination)
//   Expert   : tout ouvert, du plus large au plus précis
// Anti-révélation : tout part des choix du joueur (et, à plusieurs, des propositions de l'hôte).
import { useState } from 'react'
import { ChevronDown, ChevronUp, GraduationCap, Check, MapPin, Compass, Link2 } from 'lucide-react'
import { Field, TextField, ChipGroup, TagInput, SuggestInput, Slider } from './Inputs'
import { AppellationInput } from './Forms'
import { GuidedGrape, GrapeChoice, Insight, toggleGrape } from './Reasoning'
import { CLIMATE_OPTIONS, COUNTRIES, SOIL_OPTIONS } from '../data/wineData'
import { rankRegions, rankAppellations, rankGrapes, blendsWith, evidenceOf } from '../utils/engine'
import { GRAPE_VARIETIES_SORTED } from '../data/vues'
import { commonGrapesFor } from '../data/levels'
import { typicalGrapes, regionsFor } from '../data/vues'
import { withOrigin, originOf, searchOrigins, resolveOrigin, whereGrows, appellationsOf } from '../utils/origines'
import { vintageRanges } from '../utils/session'
import { listInWords } from '../utils/reasoning'

const asOptions = (labels) => (labels ?? []).map(l => ({ value: l, label: l }))
const labelOf = (options, value) => options.find(o => o.value === value)?.label ?? value
const ABROAD = COUNTRIES.filter(c => c !== 'France' && c !== 'Autre')

const PLACE_HINT = 'Pense au climat : un vin léger et vif vient souvent du nord (Loire, Bourgogne, Alsace), un vin chaleureux et ample du sud (Rhône, Languedoc, Provence).'


export default function StepHypotheses({ wineType, level, mcq, removedGrapes = [], reasoning, record, value, onChange }) {
  // Le moteur lit la fiche en cours avec les hypothèses à jour (région, cépage déjà choisis)
  const rec = { ...(record ?? {}), wineType, hypotheses: value }
  const props = { wineType, mcq, removedGrapes, reasoning, value, onChange, rec }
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

// ─── Pistes du moteur ─────────────────────────────────────────────────────────
// Une piste : son nom, sa force relative, et ce qui colle dans les notes (« tanins soyeux : souvent »).
// Toucher une piste la choisit. Ce sont des tendances, jamais une réponse.

// « la plus probable » plutôt que « forte » : mesurée, une telle piste d'origine n'est juste qu'une fois sur deux
// (décision 2026-12-04-moteur-mesure-et-vagues)
const strength = (share, first) => (first && share >= 0.35 ? 'piste la plus probable' : share >= 0.15 ? 'piste possible' : 'piste')

function Pistes({ title, items, onPick, picked }) {
  if (!items.length) return null
  return (
    <div className="pistes">
      <p className="pistes-title"><Compass size={14} /> {title}</p>
      {items.map((item, index) => (
        <button type="button" key={item.name} className={`piste ${picked === item.name ? 'active' : ''}`} onClick={() => onPick?.(item.name)}>
          <span className="piste-name">{item.name} <small>· {strength(item.share, index === 0)}</small></span>
          {item.fits.length > 0 && <span className="piste-why">{item.fits.slice(0, 3).map(f => `${f.text} (${f.word})`).join(', ')}</span>}
        </button>
      ))}
    </div>
  )
}

// Pistes d'origine regroupées (décision 2026-12-05-profil-roses-bulles-et-pistes-groupees) : les origines les plus
// probables ensemble, jusqu'à environ deux chances sur trois, au lieu d'une liste qui suggère un ordre souvent fictif.
// Une origine nettement devant reste seule. Toucher le groupe déplie la liste pour choisir.
const GROUP_UP_TO = 0.65
function OriginPistes({ items, onPick, picked }) {
  const [open, setOpen] = useState(false)
  if (!items.length) return null
  const group = []
  let total = 0
  for (const item of items) {
    if (total >= GROUP_UP_TO || group.length === 3) break
    group.push(item); total += item.share
    if (group.length === 1 && item.share >= 0.5) break
  }
  const names = group.map(g => g.name)
  const words = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} ou ${names[names.length - 1]}`
  return (
    <div className="pistes">
      <p className="pistes-title"><Compass size={14} /> D'après tes notes :</p>
      <button type="button" className="piste-group" onClick={() => setOpen(o => !o)} aria-expanded={open}>
        <span className="piste-name">Plutôt {words}</span>
        <span className="piste-bar" aria-hidden="true">
          {group.map((g, i) => <span key={g.name} className={`piste-bar-part p${i}`} style={{ flexGrow: g.share }} />)}
          <span className="piste-bar-rest" style={{ flexGrow: Math.max(0, 1 - total) }} />
        </span>
        <span className="piste-why">{names.length > 1 ? 'Ensemble, à' : 'À'} peu près {Math.max(1, Math.round(total * 10))} chances sur 10 d'après tes notes{open ? '' : ' · toucher pour choisir'}</span>
      </button>
      {open && <Pistes title="Choisir :" items={items} onPick={onPick} picked={picked} />}
    </div>
  )
}

// « Souvent assemblé avec… » une fois un cépage choisi — l'assemblage de la région choisie d'abord, et où on le trouve
function Blends({ grape, color, region = '' }) {
  const blends = grape ? blendsWith(grape, color, region) : []
  if (!blends.length) return null
  const { nom, others, ou } = blends[0]
  return (
    <p className="insight-line"><Link2 size={14} /> {grape} est souvent assemblé avec {listInWords(others)} ({nom.toLowerCase()}{ou.length ? `, ${listInWords(ou)}` : ''}).</p>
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

function Beginner({ wineType, mcq, removedGrapes, reasoning, value, onChange, rec }) {
  const set = (patch) => onChange(prev => ({ ...prev, ...patch }))
  const choices = originChoices(mcq, wineType)
  const lesson = value.region ? typicalGrapes(value.region, wineType) : null
  const sessionGrapes = mcq?.grape ? mcq.grape.filter(g => !removedGrapes.includes(g)) : null
  // À plusieurs : la première série de l'hôte, puis la seconde après un premier choix (assemblage)
  const sessionMore = mcq?.grape2 ? mcq.grape2.filter(g => !removedGrapes.includes(g)) : null
  const grapeOptions = sessionGrapes
    ? [...new Set([...sessionGrapes, ...((value.grapes ?? []).length && sessionMore ? sessionMore : [])])]
    : lesson?.grapes ?? commonGrapesFor(wineType)
  // Avec assez de notes, chaque cépage dit en quoi il colle (ou non) avec ce que le joueur a noté,
  // et les plus proches de ses notes passent devant
  const withNotes = reasoning.available && reasoning.enough
  const ordered = withNotes
    ? [...grapeOptions].sort((x, y) => (reasoning.fitOf(y)?.score ?? -1) - (reasoning.fitOf(x)?.score ?? -1))
    : grapeOptions
  const chosen = value.grapes ?? []
  const multi = true   // toujours plusieurs cépages possibles (assemblages), à tous les niveaux

  return (
    <>
      {!originOf(value) && evidenceOf(rec) >= 2 && !mcq?.country && (
        <OriginPistes items={rankRegions(rec, { grape: value.grapes?.[0], max: 3, among: choices.options })}
          onPick={name => onChange(prev => withOrigin(prev, name))} />
      )}
      <OriginChips choices={choices} value={value} onChange={onChange}
        label={mcq?.country ? 'De quel pays vient-il ?' : 'D\'où vient-il ?'} />
      <Deduced value={value} onChange={onChange} />

      {lesson && (
        <div className="lesson-box">
          <p className="lesson-title"><GraduationCap size={16} /> Le petit cours · {lesson.region}</p>
          <p>{lesson.note}</p>
        </div>
      )}

      <Field label={multi ? 'Bonus : et les cépages ?' : 'Bonus : et le cépage ?'} optional hintOpen
        hint={sessionGrapes
          ? 'Le cépage est la variété de raisin. Commence par le cépage principal ; si tu penses à un assemblage, d\'autres propositions apparaissent. Si tu ne sais pas, laisse vide.'
          : lesson
            ? `Le cépage est la variété de raisin. Voici ceux qu'on trouve le plus en ${lesson.region} ; tu peux en choisir plusieurs, beaucoup de vins sont des assemblages. Si tu ne sais pas, laisse vide.`
            : 'Le cépage est la variété de raisin. Choisis d\'abord d\'où vient le vin : on te dira lesquels y poussent.'}>
        {withNotes ? (
          <div className="level-list" role={multi ? 'group' : 'radiogroup'} aria-label="Cépage">
            {ordered.map(name => (
              <GrapeChoice key={name} name={name} multi={multi} fit={reasoning.fitOf(name)} selected={chosen.includes(name)}
                onPick={() => set({ grapes: toggleGrape(chosen, name, multi) })} />
            ))}
          </div>
        ) : (
          <ChipGroup options={asOptions(ordered)} multi={multi} value={multi ? chosen : (chosen[0] ?? null)}
            onChange={v => set({ grapes: multi ? v : (v ? [v] : []) })} />
        )}
      </Field>
      <Blends grape={chosen[0]} color={wineType} region={value.region || value.country} />

      <AgeRange value={value} onChange={onChange} age={reasoning.age ?? null} />
      <Confidence value={value} onChange={onChange} beginner />
    </>
  )
}

// ─── Amateur ──────────────────────────────────────────────────────────────────
// L'origine d'abord, puis le cépage pas à pas. Les connaissances aident dans les deux sens :
// l'origine fait remonter ses cépages typiques ; un cépage choisi d'abord dit où il pousse.

function Amateur({ wineType, mcq, removedGrapes, reasoning, value, onChange, rec }) {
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
  const enough = evidenceOf(rec) >= 2
  // Pistes d'origine : d'après les notes et le cépage déjà choisi (à plusieurs : parmi les propositions de l'hôte,
  // régions ou pays — les pays décrits dans la base sont classés comme des régions)
  const originPistes = !origin && enough
    ? rankRegions(rec, { grape: value.grapes?.[0], max: 3, among: mcq?.region ?? mcq?.country ?? null })
    : []
  // « As-tu pensé à… » : les appellations de la région (ou du pays étranger) choisi qui collent le mieux aux notes
  const place = placeOf(value)
  const appPistes = place && known && enough ? rankAppellations(rec, { region: place, grape: value.grapes?.[0], max: 3 }) : []

  return (
    <>
      {choices.fromHost
        ? <OriginChips choices={choices} value={value} onChange={onChange} label={mcq?.country ? 'De quel pays vient-il ?' : 'De quelle région vient-il ?'} />
        : <OriginSearch value={value} onChange={onChange} hint={PLACE_HINT} />}
      <Deduced value={value} onChange={onChange} />
      <OriginPistes items={originPistes} onPick={name => onChange(prev => withOrigin(prev, name))} />
      {grows && (
        <p className="insight-line"><MapPin size={14} /> Le {grows.grape} pousse surtout {listInWords([
          ...grows.regions.map(r => `en ${r}`),
          ...grows.countries.slice(0, 3).map(c => `en ${c}`),
        ])}.</p>
      )}

      {reasoning.available ? (
        <GuidedGrape reasoning={reasoning} grapeOptions={sessionGrapes} moreOptions={mcq?.grape2 ? mcq.grape2.filter(g => !removedGrapes.includes(g)) : null} fallbackGrapes={commonGrapesFor(wineType)}
          value={value} onChange={onChange} knownClimate={knownClimate} typical={sessionGrapes ? null : typical} />
      ) : (
        <Field label="Quel cépage ?" optional hint="Le cépage est la variété de raisin. C'est lui qui donne l'essentiel du goût." hintOpen>
          {sessionGrapes && <p className="banner">Commence par le cépage principal ; si tu penses à un assemblage, d'autres propositions apparaissent.</p>}
          <ChipGroup options={asOptions(sessionGrapes
            ? [...new Set([...sessionGrapes, ...((value.grapes ?? []).length && mcq?.grape2 ? mcq.grape2.filter(g => !removedGrapes.includes(g)) : [])])]
            : [...new Set([...(typical?.grapes ?? []), ...commonGrapesFor(wineType)])])}
            multi value={value.grapes ?? []} onChange={v => set({ grapes: v })} />
        </Field>
      )}

      <Blends grape={value.grapes?.[0]} color={wineType} region={value.region || value.country} />
      <AgeRange value={value} onChange={onChange} age={reasoning.age ?? null} />
      <Confidence value={value} onChange={onChange} />

      {appellations.length > 0 && (
        <Bonus label={`Bonus : l'appellation en ${value.region}`} open={!!value.appellation}>
          <Pistes title="As-tu pensé à :" items={appPistes} picked={value.appellation} onPick={name => set({ appellation: value.appellation === name ? '' : name })} />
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

// Confirmé : une piste seulement s'il la demande (elle figure ensuite dans le résultat, comme les indices)
// Le lieu choisi pour resserrer les pistes : la région française, sinon le pays étranger
const placeOf = (value) => value.region || (value.country && value.country !== 'France' ? value.country : '')

function AskPiste({ rec, value, onChange }) {
  if (!value.pistesAsked) {
    return (
      <button type="button" className="btn btn-ghost block" onClick={() => onChange(prev => ({ ...prev, pistesAsked: true }))}>
        <Compass size={18} /> Demander une piste à l'app
      </button>
    )
  }
  const regions = rankRegions(rec, { grape: value.grapes?.[0], max: 3 })
  const grapes = rankGrapes(rec, { region: placeOf(value), max: 2 })
  const apps = placeOf(value) ? rankAppellations(rec, { region: placeOf(value), grape: value.grapes?.[0], max: 2 }) : []
  if (!regions.length && !grapes.length) return <p className="muted left">Note d'abord la robe, le nez et la bouche : l'app part de tes notes.</p>
  return (
    <>
      <OriginPistes items={regions} />
      <Pistes title="Cépage :" items={grapes} />
      <Pistes title={`Appellation en ${value.region} :`} items={apps} />
    </>
  )
}

function Advanced({ expert, value, onChange, rec }) {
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
      <AskPiste rec={rec} value={value} onChange={onChange} />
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

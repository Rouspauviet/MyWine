// Formulaires partagés — photos, identité de la bouteille, impression personnelle
import { useEffect, useRef, useState } from 'react'
import { Camera, X, Check, ScanLine } from 'lucide-react'
import { canUseAssistant, readLabel, blobToImage, AiError } from '../utils/ai'
import { readPhotoText } from '../utils/ocr'
import { Field, TextField, ChipGroup, TagInput, SuggestInput, RatingStars, Switch } from './Inputs'
import { Card } from './Layout'
import { WINE_TYPES, COUNTRIES, PAIRING_SUGGESTIONS, FEEL_OPTIONS } from '../data/wineData'
import { GRAPE_VARIETIES_SORTED } from '../data/grapeVarieties'
import { searchAppellations, REGIONS } from '../data/appellations'
import { normalize } from '../utils/text'
import { completeFromAppellation, parseLabelText } from '../utils/knowledge'

// Appellation avec autocomplétion : choisir une suggestion renvoie aussi région et pays
export function AppellationInput({ value, onChange, onPickAppellation, placeholder }) {
  return (
    <SuggestInput
      value={value}
      onChange={onChange}
      getSuggestions={searchAppellations}
      onPick={onPickAppellation}
      renderSuggestion={a => <>{a.exact && <Check size={14} />} {a.name} <small>· {a.exact ? `appellation reconnue (${a.region})` : a.region}</small></>}
      placeholder={placeholder}
    />
  )
}

function suggestFrom(list) {
  return (q) => {
    const n = normalize(q)
    if (!n) return []
    return list.filter(x => normalize(x).startsWith(n) && normalize(x) !== n).slice(0, 5)
  }
}
export const suggestRegions = suggestFrom(REGIONS)
export const suggestCountries = suggestFrom(COUNTRIES.filter(c => c !== 'Autre'))

// Photos : `draft` vient de usePhotoDraft()
export function PhotoPicker({ draft }) {
  return (
    <div className="photo-strip">
      {draft.photos.map(p => (
        <div key={p.id} className="photo-item">
          <img src={p.url} alt="Photo de la bouteille" />
          <button type="button" className="photo-remove" aria-label="Retirer la photo" onClick={() => draft.remove(p.id)}>
            <X size={16} />
          </button>
        </div>
      ))}
      <label className="photo-add">
        <Camera size={24} />
        <span>{draft.busy ? 'Ajout…' : draft.photos.length ? 'Autre photo' : 'Ajouter une photo'}</span>
        <input
          type="file"
          accept="image/*"
          multiple
          disabled={draft.busy}
          onChange={e => { draft.add(e.target.files); e.target.value = '' }}
        />
      </label>
    </div>
  )
}

// Lecture de l'étiquette dès qu'une photo est ajoutée — ne remplit que les champs encore vides.
//   · Sans clé (ou clé refusée) : lecture SUR LE TÉLÉPHONE (utils/ocr.js), photo par photo ; le moteur
//     de connaissances comprend le texte lu. Plusieurs photos se complètent (entière, puis de près).
//   · Avec une clé valide : l'assistant IA lit les photos (bonus de confort) ; s'il échoue, on retombe
//     sur la lecture sur le téléphone.
// Pas de lecture pour les photos déjà enregistrées d'une fiche qu'on modifie.
function LabelReader({ value, onChange, photoDraft }) {
  const [state, setState] = useState({ busy: false, message: null, kind: null })
  const seen = useRef(new Set())      // photos déjà lues
  const lastText = useRef('')         // texte brut lu sur les photos : montré en cas d'échec, pour comprendre
  const latest = useRef(value)        // la lecture prend quelques secondes : on fusionne dans la fiche à jour
  latest.current = value

  // Ajoute à la fiche ce qui a été trouvé, sans rien écraser ; renvoie les champs remplis
  const merge = (found) => {
    const next = { ...latest.current }
    const filled = []
    for (const [key, val] of Object.entries(found)) {
      const empty = Array.isArray(next[key]) ? next[key].length === 0 : !next[key]
      const useful = Array.isArray(val) ? val.length > 0 : !!val
      if (empty && useful) { next[key] = val; filled.push(key) }
    }
    latest.current = next
    onChange(next)
    return filled
  }

  const readOnPhone = async (photos) => {
    const filled = []
    lastText.current = ''
    for (const [index, photo] of photos.entries()) {
      const label = photos.length > 1 ? ` (photo ${index + 1}/${photos.length})` : ''
      const text = await readPhotoText(photo.blob, ({ stage, progress }) => setState({
        busy: true, kind: null,
        message: stage === 'loading'
          ? `Préparation de la lecture, une seule fois (environ 4 Mo)… ${Math.round(progress * 100)} %`
          : `Lecture de l'étiquette sur ton téléphone${label}…`,
      }), (text) => { const found = parseLabelText(text); return !!(found.appellation && found.vintage) })
      lastText.current += (lastText.current ? '\n— photo suivante —\n' : '') + text.trim()
      filled.push(...merge(parseLabelText(text)))
    }
    return filled
  }

  const run = async (photos) => {
    setState({ busy: true, message: 'Lecture de l\'étiquette…', kind: null })
    let filled = []
    let aiError = null
    try {
      if (canUseAssistant()) {
        try {
          const images = await Promise.all(photoDraft.photos.slice(0, 2).map(p => blobToImage(p.blob)))
          const { reality: found } = await readLabel(images)
          filled = merge(found)
        } catch (err) {
          aiError = err instanceof AiError ? err.message : `Lecture par l'assistant impossible : ${err.message}`
          filled = await readOnPhone(photos)
        }
      } else {
        filled = await readOnPhone(photos)
      }
      setState({
        busy: false,
        raw: lastText.current,
        kind: filled.length ? 'success' : null,
        message: [
          aiError,
          filled.length
            ? `Rempli depuis la photo : ${listFields([...new Set(filled)])}. Vérifie, la lecture peut se tromper.`
            : 'Je n\'ai pas pu lire l\'étiquette. Ajoute une photo de plus près, sur l\'appellation et le millésime.',
        ].filter(Boolean).join(' '),
      })
    } catch (err) {
      setState({ busy: false, kind: 'error', message: `Lecture impossible : ${err.message}. Remplis la fiche à la main, rien n'est perdu.` })
    }
  }

  // Lecture automatique à l'ajout d'une photo
  const freshIds = photoDraft.photos.filter(p => p.isNew).map(p => p.id).join(',')
  useEffect(() => {
    if (photoDraft.busy || state.busy) return
    const fresh = photoDraft.photos.filter(p => p.isNew && !seen.current.has(p.id))
    if (!fresh.length) return
    fresh.forEach(p => seen.current.add(p.id))
    run(fresh)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [freshIds, photoDraft.busy, state.busy])

  if (!photoDraft.photos.some(p => p.isNew) && !state.message) {
    return <p className="muted left">Prends l'étiquette en photo : l'app lit l'appellation, le millésime et le domaine. Pour les petites mentions, ajoute une 2ᵉ photo de plus près.</p>
  }
  if (state.busy) return <p className="banner"><ScanLine size={14} /> {state.message}</p>
  if (!state.message) return null
  return (
    <>
      <p className={`banner ${state.kind ?? ''}`}>{state.message}</p>
      {state.kind !== 'success' && <p className="muted left">Astuce : une photo bien droite, sans reflet, l'étiquette remplissant l'écran.</p>}
      {state.raw != null && state.kind !== 'success' && (
        <details className="raw-text">
          <summary>Ce que le téléphone a lu</summary>
          <pre>{state.raw || '(aucun texte reconnu)'}</pre>
        </details>
      )}
    </>
  )
}

// Noms des champs, pour dire à l'utilisateur ce que l'app a rempli toute seule
const FIELD_NAMES = { appellation: 'appellation', vintage: 'millésime', producer: 'producteur', abv: 'degré', type: 'type', grapes: 'cépages', region: 'région', country: 'pays' }
const listFields = (keys) => keys.map(k => FIELD_NAMES[k] ?? k).join(', ')

// Identité réelle de la bouteille — utilisée à la Révélation, en Mémoire et en modification
export function BottleForm({ value, onChange, photoDraft }) {
  const [inferred, setInferred] = useState(null) // ce que l'appellation a permis de remplir

  // Toute modification passe par le moteur : une appellation connue complète les champs encore vides
  // (région, pays, type s'il est unique, cépages typiques pour le type choisi).
  const update = (next) => {
    const { next: completed, filled } = completeFromAppellation(next)
    // Le message cumule ce que la même appellation a rempli (région au choix, cépages après le type…)
    if (filled.length) setInferred(prev => ({
      appellation: completed.appellation,
      fields: prev?.appellation === completed.appellation ? [...new Set([...prev.fields, ...filled])] : filled,
    }))
    onChange(completed)
  }
  const set = (key, val) => update({ ...value, [key]: val })
  const pickAppellation = (a) => update({ ...value, appellation: a.name })

  return (
    <Card title="La bouteille">
      <Field label="Photos" optional>
        <PhotoPicker draft={photoDraft} />
      </Field>
      <LabelReader value={value} onChange={update} photoDraft={photoDraft} />

      <Field label="Type">
        <ChipGroup options={WINE_TYPES} value={value.type} onChange={v => set('type', v)} dots />
      </Field>

      <TextField label="Cuvée / Nom du vin" value={value.cuvee} onChange={v => set('cuvee', v)} placeholder="Ex : La Bergerie des Centenaires" />
      <TextField label="Producteur / Domaine" value={value.producer} onChange={v => set('producer', v)} placeholder="Ex : Clos des Centenaires" />

      <Field label="Appellation">
        <AppellationInput
          value={value.appellation}
          onChange={v => set('appellation', v)}
          onPickAppellation={pickAppellation}
          placeholder="Ex : Pommard, IGP Pays d'Oc, Barolo…"
        />
      </Field>
      {inferred && (
        <p className="muted left">D'après l'appellation {inferred.appellation} : {listFields(inferred.fields)} remplis.</p>
      )}

      <div className="input-row">
        <Field label="Région">
          <SuggestInput value={value.region} onChange={v => set('region', v)} getSuggestions={suggestRegions} onPick={v => set('region', v)} placeholder="Ex : Bourgogne" />
        </Field>
        <Field label="Pays">
          <SuggestInput value={value.country} onChange={v => set('country', v)} getSuggestions={suggestCountries} onPick={v => set('country', v)} placeholder="Ex : France" />
        </Field>
      </div>

      <div className="input-row">
        <TextField label="Millésime" value={value.vintage} onChange={v => set('vintage', v.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="Ex : 2020" />
        <TextField label="Alcool (% vol)" value={value.abv} onChange={v => set('abv', v)} inputMode="decimal" placeholder="Ex : 13,5" />
      </div>

      <Field label="Cépage(s)">
        <TagInput tags={value.grapes} onChange={v => set('grapes', v)} suggestions={GRAPE_VARIETIES_SORTED} placeholder="Ex : Chardonnay, Pinot Noir" />
      </Field>

      <div className="input-row">
        <TextField label="Prix (€)" value={value.price} onChange={v => set('price', v)} inputMode="decimal" placeholder="Ex : 24" />
        <TextField label="Lieu d'achat" value={value.purchasePlace} onChange={v => set('purchasePlace', v)} placeholder="Caviste, domaine…" />
      </div>

      <TextField label="Vignerons" optional value={value.vignerons} onChange={v => set('vignerons', v)} placeholder="Ex : Stéphanie et Luc Baudet" />
    </Card>
  )
}

// Impression personnelle — le côté journal : pas de bonne réponse, c'est pour s'en souvenir.
// Utilisée en Mémoire, en modification d'une fiche, et après la Révélation (« Ton souvenir »).
// Ordre voulu : du plus personnel au plus optionnel ; les accords tout en bas.
export function ImpressionForm({ value, onChange, tastedAt, onTastedAtChange, title = 'Mon impression' }) {
  const set = (key, val) => onChange({ ...value, [key]: val })
  return (
    <Card title={title}>
      <Field label="Tu as aimé ?">
        <RatingStars value={value.rating} onChange={v => set('rating', v)} />
      </Field>
      <Switch label="Coup de cœur" value={value.favorite} onChange={v => set('favorite', v)} />
      <TextField label="Ton impression, en une phrase" optional multiline value={value.overallImpression} onChange={v => set('overallImpression', v)} placeholder="Ce que tu veux en retenir…" />
      <Field label="Ressenti" optional hint="Le caractère du vin, tel que toi tu l'as perçu. Plusieurs choix possibles.">
        <ChipGroup options={FEEL_OPTIONS} value={value.feel ?? []} onChange={v => set('feel', v)} multi />
      </Field>
      <TextField label="Occasion" optional value={value.context} onChange={v => set('context', v)} placeholder="Avec qui, où, à quelle occasion…" />
      {onTastedAtChange && <TextField label="Date" type="date" value={tastedAt} onChange={onTastedAtChange} />}
      <Field label="Accords mets" optional>
        <TagInput tags={value.pairings} onChange={v => set('pairings', v)} suggestions={PAIRING_SUGGESTIONS} placeholder="Ex : Fromages, Viandes rouges…" />
      </Field>
    </Card>
  )
}

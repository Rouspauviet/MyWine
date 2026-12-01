// Formulaires partagés — photos, identité de la bouteille, impression personnelle
import { useEffect, useRef, useState } from 'react'
import { Camera, X, Sparkles, ScanText } from 'lucide-react'
import { hasApiKey, canUseAssistant, readLabel, blobToImage, AiError } from '../utils/ai'
import { Field, TextField, ChipGroup, TagInput, SuggestInput, RatingStars, Switch } from './Inputs'
import { Card } from './Layout'
import { WINE_TYPES, COUNTRIES, PAIRING_SUGGESTIONS, FEEL_OPTIONS } from '../data/wineData'
import { GRAPE_VARIETIES_SORTED } from '../data/grapeVarieties'
import { searchAppellations, REGIONS } from '../data/appellations'
import { normalize } from '../utils/text'
import { completeFromAppellation, fillFromLabelText } from '../utils/knowledge'

// Appellation avec autocomplétion : choisir une suggestion renvoie aussi région et pays
export function AppellationInput({ value, onChange, onPickAppellation, placeholder }) {
  return (
    <SuggestInput
      value={value}
      onChange={onChange}
      getSuggestions={searchAppellations}
      onPick={onPickAppellation}
      renderSuggestion={a => <>{a.name} <small>· {a.region}</small></>}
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

// Lecture de l'étiquette par l'assistant IA.
// Avec une clé : la lecture part toute seule dès qu'une photo est ajoutée, et un bouton permet de relire.
// Sans clé : une ligne rappelle que la fonction existe.
// Clé refusée (expirée, sans crédit) : une ligne le dit une fois, et plus aucune lecture automatique.
// Ne remplit que les champs encore vides : ce que l'utilisateur a saisi n'est jamais écrasé.
function LabelReader({ value, onChange, photoDraft }) {
  const [state, setState] = useState({ busy: false, message: null, kind: null })
  const [available, setAvailable] = useState(canUseAssistant())
  const seen = useRef(new Set())      // photos déjà envoyées à l'assistant
  const latest = useRef(value)        // la lecture prend quelques secondes : on fusionne dans la fiche à jour
  latest.current = value

  const run = async () => {
    setState({ busy: true, message: null, kind: null })
    try {
      const images = await Promise.all(photoDraft.photos.slice(0, 2).map(p => blobToImage(p.blob)))
      const { reality: found } = await readLabel(images)
      const next = { ...latest.current }
      let filled = 0
      for (const [key, val] of Object.entries(found)) {
        const empty = Array.isArray(next[key]) ? next[key].length === 0 : !next[key]
        const useful = Array.isArray(val) ? val.length > 0 : !!val
        if (empty && useful) { next[key] = val; filled++ }
      }
      onChange(next)
      setState({
        busy: false,
        kind: filled ? 'success' : null,
        message: filled
          ? `${filled} champ${filled > 1 ? 's' : ''} rempli${filled > 1 ? 's' : ''} depuis la photo. Vérifie-les : l'assistant peut se tromper.`
          : 'L\'assistant n\'a rien trouvé de plus sur cette photo.',
      })
    } catch (err) {
      setState({ busy: false, kind: 'error', message: err instanceof AiError ? err.message : `Lecture impossible : ${err.message}` })
      if (!canUseAssistant()) setAvailable(false)
    }
  }

  // Lecture automatique à l'ajout d'une photo (pas pour les photos déjà enregistrées d'une fiche qu'on modifie)
  const freshIds = photoDraft.photos.filter(p => p.isNew).map(p => p.id).join(',')
  useEffect(() => {
    if (!available || photoDraft.busy) return
    const fresh = photoDraft.photos.filter(p => p.isNew && !seen.current.has(p.id))
    if (!fresh.length) return
    fresh.forEach(p => seen.current.add(p.id))
    run()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [freshIds, photoDraft.busy, available])

  if (photoDraft.photos.length === 0) return null
  if (!available) {
    if (state.message) return <p className={`banner ${state.kind ?? ''}`}>{state.message} Remplis la fiche à la main : rien n'est perdu.</p>
    if (hasApiKey()) return <p className="muted left">Ta clé d'API n'est plus valide : remplis la fiche à la main, ou change-la dans les Paramètres.</p>
    return <p className="muted left">Astuce : avec une clé d'API Claude, ajoutée dans les paramètres, l'app remplit cette fiche toute seule depuis la photo.</p>
  }

  return (
    <>
      {state.busy
        ? <p className="banner"><Sparkles size={14} /> Lecture de l'étiquette en cours…</p>
        : state.message && <p className={`banner ${state.kind ?? ''}`}>{state.message}</p>}
      <button type="button" className="btn btn-ghost block" disabled={state.busy || photoDraft.busy} onClick={run}>
        <Sparkles size={18} /> Relire la photo
      </button>
    </>
  )
}

// Noms des champs, pour dire à l'utilisateur ce que l'app a rempli toute seule
const FIELD_NAMES = { appellation: 'appellation', vintage: 'millésime', producer: 'producteur', abv: 'degré', type: 'type', grapes: 'cépages', region: 'région', country: 'pays' }
const listFields = (keys) => keys.map(k => FIELD_NAMES[k] ?? k).join(', ')

// Lecture de l'étiquette SANS clé d'API : le texte vient du « Texte en direct » de l'iPhone
// (bien plus fiable qu'un OCR maison sur une étiquette courbe) ou d'un copier-coller.
// Le moteur de connaissances (utils/knowledge.js) y reconnaît l'appellation, le millésime, le producteur…
function LabelText({ value, onChange }) {
  const [text, setText] = useState('')
  const [result, setResult] = useState(null)

  const read = () => {
    const { next, filled } = fillFromLabelText(value, text)
    onChange(next)
    setResult(filled.length
      ? { kind: 'success', text: `Rempli : ${listFields(filled)}. Vérifie : les cépages sont ceux qu'on trouve d'habitude dans cette appellation.` }
      : { kind: null, text: 'Rien de reconnu dans ce texte. Essaie de scanner la mention « Appellation … Contrôlée » ou le nom du vin.' })
  }

  return (
    <Field label="Texte de l'étiquette" optional hintOpen={!text}
      hint="Sur iPhone : touche le champ ci-dessous, puis « Scanner le texte » (l'icône de texte dans le clavier ou dans le menu), et vise l'étiquette. Tu peux aussi coller un texte copié depuis une photo.">
      <textarea
        className="input textarea"
        rows={3}
        value={text}
        onChange={e => { setText(e.target.value); setResult(null) }}
        placeholder="Ex : Château … Appellation Pauillac Contrôlée 2018"
        aria-label="Texte de l'étiquette"
      />
      {text.trim() && (
        <button type="button" className="btn btn-secondary block" onClick={read}>
          <ScanText size={18} /> Remplir la fiche avec ce texte
        </button>
      )}
      {result && <p className={`banner ${result.kind ?? ''}`}>{result.text}</p>}
    </Field>
  )
}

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
      <LabelText value={value} onChange={onChange} />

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
        <p className="muted left">D'après l'appellation {inferred.appellation} : {listFields(inferred.fields)} remplis. Ce qui y est typique, à vérifier sur l'étiquette.</p>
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

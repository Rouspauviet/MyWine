// Formulaires partagés — photos, identité de la bouteille, impression personnelle
import { useEffect, useRef, useState } from 'react'
import { Camera, X, Check, ScanLine } from 'lucide-react'
import { canUseAssistant, readLabel, blobToImage } from '../utils/ai'
import { readPhotoText } from '../utils/ocr'
import { Field, TextField, ChipGroup, TagInput, SuggestInput, RatingStars, Switch } from './Inputs'
import { Card } from './Layout'
import { WINE_TYPES, COUNTRIES, PAIRING_SUGGESTIONS, FEEL_OPTIONS } from '../data/wineData'
import { GRAPE_VARIETIES_SORTED } from '../data/vues'
import { searchAppellations, REGION_NAMES as REGIONS } from '../data/vues'
import { normalize } from '../utils/text'
import { completeFromAppellation } from '../utils/origines'
import { parseLabelText } from '../utils/etiquette'

// Appellation avec autocomplétion : choisir une suggestion renvoie aussi région et pays
export function AppellationInput({ value, onChange, onPickAppellation, placeholder }) {
  return (
    <SuggestInput
      value={value}
      onChange={onChange}
      getSuggestions={searchAppellations}
      onPick={onPickAppellation}
      renderSuggestion={a => <>{a.exact && <Check size={14} />} {a.name} <small>· {a.type === 'VSIG' ? 'hors appellation : précise la région à la main' : a.exact ? `appellation reconnue (${a.region})` : a.region}</small></>}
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
export function PhotoPicker({ draft, wide = false }) {
  return (
    <div className={`photo-strip ${wide && !draft.photos.length ? 'wide' : ''}`}>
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
        <span>{draft.busy ? 'Ajout…' : draft.photos.length === 1 ? 'Le dos de l\'étiquette' : draft.photos.length ? 'Autre photo' : 'Ajouter une photo'}</span>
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

// La photo sert d'abord de souvenir. En bonus, l'app essaie d'y lire l'étiquette et ne remplit que les
// champs encore vides, sans rien promettre (décision 2026-12-03-photo-souvenir-lecture-bonus).
//   · Sans clé (ou clé refusée) : lecture SUR LE TÉLÉPHONE (utils/ocr.js) ; le moteur de connaissances
//     comprend le texte lu. Le devant et le dos de l'étiquette se complètent : on relit tout ce qui a été lu.
//   · Avec une clé valide : l'assistant IA lit les photos ; s'il échoue, on retombe sur le téléphone.
// Pas de lecture pour les photos déjà enregistrées d'une fiche qu'on modifie.
// `reading` (ref facultative) : la lecture en cours, { done, promise → { reality, filled } }, pour qu'un enregistrement
// fait avant la fin ne la perde pas (décision 2026-12-06-memoire-rapide).
function LabelReader({ value, onChange, photoDraft, reading, quiet = false }) {
  const [state, setState] = useState({ busy: false, message: null, kind: null })
  const seen = useRef(new Set())      // photos déjà lues
  const texts = useRef(new Map())     // texte lu sur chaque photo (id → texte), relus ensemble
  const filledSoFar = useRef([])     // champs déjà remplis par la lecture (devant, puis dos de l'étiquette)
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
    for (const photo of photos) {
      const text = await readPhotoText(photo.blob, ({ stage, progress }) => setState({
        busy: true, kind: null,
        message: stage === 'loading'
          ? `Préparation de la lecture, une seule fois (environ 4 Mo)… ${Math.round(progress * 100)} %`
          : 'Lecture de l\'étiquette sur ton téléphone…',
      }))
      texts.current.set(photo.id, text)
    }
    // Les photos encore présentes, lues ensemble (le millésime est souvent au dos, l'appellation devant)
    const ids = new Set(photoDraft.photos.map(p => p.id))
    const all = [...texts.current].filter(([id]) => ids.has(id)).map(([, t]) => t).join('\n')
    return merge(parseLabelText(all))
  }

  const run = (photos) => {
    const job = { done: false }
    job.promise = read(photos).then(() => ({ reality: latest.current, filled: filledSoFar.current })).finally(() => { job.done = true })
    if (reading) reading.current = job
  }

  const read = async (photos) => {
    setState({ busy: true, message: 'Lecture de l\'étiquette…', kind: null })
    let filled = []
    try {
      if (canUseAssistant()) {
        try {
          const images = await Promise.all(photoDraft.photos.slice(0, 2).map(p => blobToImage(p.blob)))
          const { reality: found } = await readLabel(images)
          filled = merge(found)
        } catch {
          filled = await readOnPhone(photos)
        }
      } else {
        filled = await readOnPhone(photos)
      }
      filledSoFar.current = [...new Set([...filledSoFar.current, ...filled])]
      const any = filledSoFar.current.length > 0
      setState({
        busy: false,
        kind: any ? 'success' : 'empty',
        message: any
          ? `Lu sur ${photoDraft.photos.length > 1 ? 'les photos' : 'la photo'} : ${listFields(filledSoFar.current)}. Vérifie, la lecture peut se tromper.`
          : null,
      })
    } catch {
      // Lecture impossible (moteur non chargé, hors ligne…) : la photo reste un souvenir, rien d'autre à dire
      setState({ busy: false, message: null, kind: null })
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

  if (state.busy) return <p className="banner"><ScanLine size={14} /> {state.message}</p>
  if (state.message) return <p className={`banner ${state.kind ?? ''}`}>{state.message}</p>
  const fresh = photoDraft.photos.filter(p => p.isNew).length
  if (!fresh) return quiet ? null : <p className="muted left">Une photo pour te souvenir de la bouteille. L'app essaiera aussi d'y lire l'appellation et le millésime, sans garantie : remplis le reste à la main.</p>
  if (state.kind === 'empty') {
    return <p className="muted left">{fresh === 1
      ? 'Rien de sûr lu sur cette photo. Si tu veux, ajoute le dos de l\'étiquette : le millésime y est souvent.'
      : 'Rien de sûr lu sur ces photos : remplis la fiche à la main.'}</p>
  }
  return null
}

// Noms des champs, pour dire à l'utilisateur ce que l'app a rempli toute seule
const FIELD_NAMES = { appellation: 'appellation', vintage: 'millésime', producer: 'producteur', abv: 'degré', type: 'type', grapes: 'cépages', region: 'région', country: 'pays', cuvee: 'cuvée' }
const PRODUCER_WORDS = /^(domaine|château|chateau|clos|mas|maison|cave|cellier|bodega|tenuta|weingut|quinta|cantina)\b/i
export const listFields = (keys) => keys.map(k => FIELD_NAMES[k] ?? k).join(', ')

// Identité réelle de la bouteille — utilisée à la Révélation, en Mémoire et en modification
// `quick` (Mémoriser un vin) : la photo, ou un seul nom ; le reste est replié sous « Compléter la bouteille »
// (décision 2026-12-06-memoire-rapide). `reading` : voir LabelReader.
// `essentials` (l'hôte, décision 2026-12-06-la-table) : ce qui sert aux propositions des invités — type, appellation,
// cépages, millésime ; le reste replié.
export function BottleForm({ value, onChange, photoDraft, quick = false, essentials = false, reading }) {
  const [inferred, setInferred] = useState(null) // ce que l'appellation a permis de remplir
  const [open, setOpen] = useState(!quick && !essentials)
  const [name, setNameText] = useState('')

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
  // Un seul nom : une appellation reconnue va dans l'appellation, « Domaine… », « Château… » au producteur,
  // tout autre nom dans la cuvée
  const typeName = (text) => {
    setNameText(text)
    const hit = text.trim() && searchAppellations(text.trim()).find(a => a.exact)
    const estate = !hit && PRODUCER_WORDS.test(text.trim())
    update({ ...value, appellation: hit ? hit.name : '', producer: estate ? text : '', cuvee: hit || estate ? '' : text })
  }
  const pickName = (a) => { setNameText(a.name); update({ ...value, appellation: a.name, cuvee: '' }) }

  const photosAndReading = (
    <>
      <Field label={quick || essentials ? 'Une photo de l\'étiquette' : 'Photos'} optional={!quick}>
        <PhotoPicker draft={photoDraft} wide={quick || essentials} />
      </Field>
      <LabelReader value={value} onChange={update} photoDraft={photoDraft} reading={reading} quiet={(quick || essentials) && !open} />
    </>
  )

  const appellationField = (
    <>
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
    </>
  )

  if (!open && essentials) return (
    <Card title="La bouteille">
      {photosAndReading}
      <Field label="Type">
        <ChipGroup options={WINE_TYPES} value={value.type} onChange={v => set('type', v)} dots />
      </Field>
      {appellationField}
      <Field label="Cépage(s)">
        <TagInput tags={value.grapes} onChange={v => set('grapes', v)} suggestions={GRAPE_VARIETIES_SORTED} placeholder="Ex : Chardonnay, Pinot Noir" />
      </Field>
      <TextField label="Millésime" value={value.vintage} onChange={v => set('vintage', v.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="Ex : 2020" />
      <button type="button" className="link-btn" onClick={() => setOpen(true)}>Compléter la bouteille</button>
    </Card>
  )

  if (!open) return (
    <Card title="La bouteille">
      {photosAndReading}
      {photoDraft.photos.length === 0 && (
        <Field label="Ou son nom">
          <SuggestInput value={name} onChange={typeName} getSuggestions={searchAppellations} onPick={pickName}
            renderSuggestion={a => <>{a.name} <small>· {a.region}</small></>}
            placeholder="Domaine, cuvée ou appellation" />
        </Field>
      )}
      <button type="button" className="link-btn" onClick={() => setOpen(true)}>Compléter la bouteille</button>
    </Card>
  )

  return (
    <Card title="La bouteille">
      {photosAndReading}

      <Field label="Type">
        <ChipGroup options={WINE_TYPES} value={value.type} onChange={v => set('type', v)} dots />
      </Field>

      <TextField label="Cuvée / Nom du vin" value={value.cuvee} onChange={v => set('cuvee', v)} placeholder="Ex : La Bergerie des Centenaires" />
      <TextField label="Producteur / Domaine" value={value.producer} onChange={v => set('producer', v)} placeholder="Ex : Clos des Centenaires" />

      {appellationField}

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
// `quick` (Mémoriser un vin) : la note, le coup de cœur et un mot ; le reste sous « Plus de détails ».
export function ImpressionForm({ value, onChange, tastedAt, onTastedAtChange, title = 'Mon impression', quick = false }) {
  const [open, setOpen] = useState(!quick)
  const set = (key, val) => onChange({ ...value, [key]: val })
  if (!open) return (
    <Card title={title}>
      <Field label="Tu as aimé ?">
        <RatingStars value={value.rating} onChange={v => set('rating', v)} />
      </Field>
      <Switch label="Coup de cœur" value={value.favorite} onChange={v => set('favorite', v)} />
      <TextField label="Un mot ?" optional value={value.overallImpression} onChange={v => set('overallImpression', v)} placeholder="Ce que tu veux en retenir…" />
      <button type="button" className="link-btn" onClick={() => setOpen(true)}>Plus de détails</button>
    </Card>
  )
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

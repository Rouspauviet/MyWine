// Fiche bouteille en saisie — sert à "Mémoriser un vin" (/memory/new) et à modifier une fiche existante
// En mode Aveugle, seules la réalité et l'impression sont modifiables : les hypothèses restent figées.
// Mémoriser un vin est rapide : la photo (ou un nom), « tu as aimé ? », et c'est gardé ; le reste est replié
// (décision 2026-12-06-memoire-rapide). Une lecture d'étiquette pas finie se termine après l'enregistrement.
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { BookOpen, Check } from 'lucide-react'
import { Screen, Header, Body, Footer, Loading } from '../components/Layout'
import { BottleForm, ImpressionForm } from '../components/Forms'
import * as db from '../db/db'
import { computeComparison } from '../utils/comparison'
import { usePhotoDraft } from '../utils/photos'
import { today } from '../utils/text'
import { completeFromAppellation } from '../utils/origines'

export default function RecordEdit() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isNew = !id
  const [rec, setRec] = useState(isNew ? db.newRecord('memory') : undefined)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const photoDraft = usePhotoDraft(id)
  const reading = useRef(null)

  useEffect(() => {
    if (isNew) return
    db.getRecord(id).then(r => {
      if (!r) return navigate('/journal', { replace: true })
      // Les fiches créées avant l'ajout d'un champ héritent des valeurs par défaut
      setRec({ ...r, reality: { ...db.emptyReality(), ...r.reality }, style: { ...db.emptyStyle(), ...r.style } })
    })
  }, [id, isNew, navigate])

  if (!rec) return <Loading />

  const save = async () => {
    const r = rec.reality
    if (isNew && !r.cuvee && !r.producer && !r.appellation && photoDraft.photos.length === 0) {
      setError('Prends l\'étiquette en photo, ou donne son nom, pour retrouver ce vin.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const thumb = await photoDraft.commit(rec.id)
      const comparison = rec.mode === 'blind' ? computeComparison(rec, r) : {}
      // Corriger la fiche vaut vérification de ce qui avait été lu sur la photo après coup
      const { readLater, ...kept } = rec
      await db.saveRecord({ ...(isNew ? rec : kept), status: 'done', tastedAt: rec.tastedAt || today(), comparison, thumb })
      const job = reading.current
      if (isNew && job && !job.done) job.promise.then(found => fillLater(rec.id, found))
      if (isNew) navigate(`/entry/${rec.id}`, { replace: true, state: { endOfFlow: true } })
      else navigate(-1)
    } catch (err) {
      setError(`Impossible de sauvegarder : ${err.message}`)
      setSaving(false)
    }
  }

  return (
    <Screen>
      <Header
        title={isNew ? 'Infos & impression' : 'Modifier la fiche'}
        label={isNew ? 'Mémoriser un vin' : undefined}
        onBack={() => navigate(-1)}
      />
      <Body>
        {error && <p className="banner error">{error}</p>}
        <BottleForm value={rec.reality} onChange={reality => setRec(r => ({ ...r, reality }))} photoDraft={photoDraft} quick={isNew} reading={reading} />
        <ImpressionForm
          quick={isNew}
          value={rec.style}
          onChange={style => setRec(r => ({ ...r, style }))}
          tastedAt={rec.tastedAt}
          onTastedAtChange={tastedAt => setRec(r => ({ ...r, tastedAt }))}
        />
        {!isNew && rec.mode === 'blind' && (
          <p className="banner">Tes notes et hypothèses de dégustation à l'aveugle restent figées : la comparaison sera recalculée avec la réalité corrigée.</p>
        )}
      </Body>
      <Footer>
        <button className="btn btn-primary grow" disabled={saving || photoDraft.busy} onClick={save}>
          {isNew ? <BookOpen size={18} /> : <Check size={18} />}
          {saving ? 'Sauvegarde…' : isNew ? 'Ajouter au journal' : 'Enregistrer'}
        </button>
      </Footer>
    </Screen>
  )
}

// La lecture de l'étiquette s'est terminée après l'enregistrement : elle remplit les champs encore vides de la
// fiche, sans rien écraser, et les note « à vérifier » (readLater). La fiche ouverte se recharge.
async function fillLater(id, { reality, filled }) {
  const record = await db.getRecord(id)
  if (!record || !filled.length) return
  const isEmpty = (v) => Array.isArray(v) ? v.length === 0 : !v
  const done = filled.filter(key => isEmpty(record.reality?.[key]) && !isEmpty(reality[key]))
  if (!done.length) return
  const read = { ...record.reality }
  done.forEach(key => { read[key] = reality[key] })
  // une appellation lue complète région, pays et type, comme dans le formulaire
  const { next, filled: completed } = completeFromAppellation(read)
  await db.saveRecord({ ...record, reality: next, readLater: [...new Set([...(record.readLater ?? []), ...done, ...completed])] })
  window.dispatchEvent(new CustomEvent('mywine:record', { detail: id }))
}

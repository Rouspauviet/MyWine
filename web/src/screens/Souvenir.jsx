// Ton souvenir — après la Révélation d'une dégustation à l'aveugle.
// On quitte le « jeu » des hypothèses : ici, pas de bonne réponse, juste ce qu'on veut garder du vin.
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { BookOpen } from 'lucide-react'
import { Screen, Header, Body, Footer, Loading } from '../components/Layout'
import { ImpressionForm } from '../components/Forms'
import * as db from '../db/db'

export default function Souvenir() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [rec, setRec] = useState(undefined)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    db.getRecord(id).then(r => {
      if (!r) return navigate('/', { replace: true })
      setRec({ ...r, style: { ...db.emptyStyle(), ...r.style } })
    })
  }, [id, navigate])

  if (!rec) return <Loading />

  const save = async () => {
    setSaving(true)
    setError(null)
    try {
      await db.saveRecord(rec)
      navigate(`/entry/${id}`, { replace: true, state: { endOfFlow: true } })
    } catch (err) {
      setError(`Impossible de sauvegarder : ${err.message}`)
      setSaving(false)
    }
  }

  return (
    <Screen>
      <Header title="Ton souvenir" label="Pour ton journal" onBack={() => navigate(-1)} />
      <Body>
        <p className="step-subtitle">Ici, pas de bonne réponse : note ce que tu veux retenir de ce vin.</p>
        {error && <p className="banner error">{error}</p>}
        <ImpressionForm
          title="Ce que tu en gardes"
          value={rec.style}
          onChange={style => setRec(r => ({ ...r, style }))}
          tastedAt={rec.tastedAt}
          onTastedAtChange={tastedAt => setRec(r => ({ ...r, tastedAt }))}
        />
      </Body>
      <Footer>
        <button className="btn btn-primary grow" disabled={saving} onClick={save}>
          <BookOpen size={18} /> {saving ? 'Sauvegarde…' : 'Garder au journal'}
        </button>
      </Footer>
    </Screen>
  )
}

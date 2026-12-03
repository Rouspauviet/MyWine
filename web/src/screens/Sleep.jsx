// Écran "En sommeil" — rituel de transition avant la dégustation à l'aveugle (solo)
// Le brouillon n'est créé qu'au clic sur "Commencer" (pas de brouillon orphelin).
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { EyeOff, Play } from 'lucide-react'
import { Screen, Body, Footer } from '../components/Layout'
import LevelPicker from '../components/LevelPicker'
import * as db from '../db/db'
import { getPreferredLevel, setPreferredLevel } from '../data/levels'

export default function Sleep() {
  const navigate = useNavigate()
  const [level, setLevel] = useState(getPreferredLevel())

  const start = async () => {
    setPreferredLevel(level)
    const record = await db.saveRecord({ ...db.newRecord('blind'), level })
    navigate(`/tasting/${record.id}`, { replace: true })
  }

  return (
    <Screen>
      <Body className="centered">
        <div className="hero">
          <EyeOff size={32} className="hero-icon" />
          <h1 className="hero-title">Avant de découvrir ce vin…</h1>
          <p className="hero-text">
            {'Ne regarde pas l\'étiquette.\nPrends quelques minutes pour explorer ce vin par tes propres sens et faire tes hypothèses.'}
          </p>
          <p className="hero-note">○ Tu regarderas la bouteille à la fin</p>
        </div>
        <LevelPicker value={level} onChange={setLevel} />
      </Body>
      <Footer className="column bare">
        <button className="btn btn-primary btn-large block" onClick={start}>
          <Play size={22} /> Commencer la dégustation
        </button>
        <button className="btn btn-secondary block" onClick={() => navigate('/group', { replace: true })}>
          À plusieurs : organiser ou rejoindre une dégustation
        </button>
        <button className="link-btn" onClick={() => navigate('/memory/new', { replace: true })}>
          Tu connais déjà ce vin ? Garde-le en souvenir
        </button>
        <button className="link-btn" onClick={() => navigate('/', { replace: true })}>Retour</button>
      </Footer>
    </Screen>
  )
}

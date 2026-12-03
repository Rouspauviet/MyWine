// Avant de goûter — le rituel qui précède la dégustation à l'aveugle (solo), et l'entrée « À plusieurs ».
// Le brouillon n'est créé qu'au clic sur « Commencer » (pas de brouillon orphelin).
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen, Header, Body, Footer } from '../components/Layout'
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
      <Header title="" onBack={() => navigate('/', { replace: true })} />
      <Body className="ritual">
        <h1 className="ritual-title">Avant de goûter</h1>
        <p className="ritual-text">Ne regarde pas l'étiquette. Explore ce vin avec tes sens, place-le sur la carte des saveurs, fais tes hypothèses : tu découvriras la bouteille à la fin.</p>
        <LevelPicker value={level} onChange={setLevel} />
        <div className="ritual-more">
          <button className="text-link" onClick={() => navigate('/group', { replace: true })}>À plusieurs : organiser ou rejoindre une dégustation</button>
          <button className="text-link" onClick={() => navigate('/memory/new', { replace: true })}>Tu connais déjà ce vin ? Garde-le en souvenir</button>
        </div>
      </Body>
      <Footer>
        <button className="btn btn-primary btn-large grow" onClick={start}>Commencer la dégustation</button>
      </Footer>
    </Screen>
  )
}

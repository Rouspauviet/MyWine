// Dégustation à plusieurs — choix du rôle : faire deviner une bouteille (hôte) ou rejoindre (invité).
// Même mise en page que « Avant de goûter » (lot 5) : aligné à gauche, deux choix en rangées, sans boîtes.
import { useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Screen, Header, Body } from '../components/Layout'

const ROLES = [
  { to: '/host/new', title: 'J\'apporte la bouteille', text: 'Tu la renseignes, puis tu invites les autres avec un QR code. Tu la révèles à la fin.' },
  { to: '/join', title: 'Quelqu\'un d\'autre l\'apporte', text: 'Scanne son QR code d\'ici : tu goûtes à l\'aveugle, ta fiche va dans ton journal.' },
]

export default function Group() {
  const navigate = useNavigate()
  return (
    <Screen>
      <Header title="À plusieurs" onBack={() => navigate('/', { replace: true })} />
      <Body className="ritual">
        <h1 className="ritual-title">Qui a la bouteille ?</h1>
        <p className="ritual-text">Chacun goûte sur son téléphone, la bouteille reste cachée jusqu'à la révélation.</p>
        <nav className="choice-rows" aria-label="Ton rôle">
          {ROLES.map(r => (
            <button key={r.to} type="button" className="choice-row" onClick={() => navigate(r.to)}>
              <span className="choice-main">
                <span className="choice-title">{r.title}</span>
                <span className="choice-text">{r.text}</span>
              </span>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          ))}
        </nav>
      </Body>
    </Screen>
  )
}

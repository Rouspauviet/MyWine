// Accueil (décision 2026-12-09-explorer-ce-que-tu-degustes) : deux choix en verbes, et deux liens.
// « Déguster à l'aveugle » : la bouteille dont l'étiquette est masquée. « Me souvenir » : l'étiquette gardée.
// Ni nom d'app, ni phrase de présentation : l'écran ne montre que ce qu'il faut pour agir.
import { useNavigate } from 'react-router-dom'
import { Settings, Play } from 'lucide-react'
import { useAsync } from '../components/Layout'
import { MaskedBottle, WineLabel } from '../components/HomeArt'
import UpdateBanner from '../components/UpdateBanner'
import * as db from '../db/db'
import { WINE_TYPES } from '../data/wineData'
import { labelOf, formatDate } from '../utils/text'
import { daysSinceExport } from '../utils/backup'

const BACKUP_REMINDER_DAYS = 30
const BACKUP_REMINDER_MIN_RECORDS = 5

export default function Home() {
  const navigate = useNavigate()
  const { data } = useAsync(async () => ({
    records: await db.listRecords(),
    drafts: await db.listDrafts(),
  }), [])

  const count = data?.records.length ?? 0
  const draft = data?.drafts[0] ?? null
  const days = daysSinceExport()
  const needsBackup = count >= BACKUP_REMINDER_MIN_RECORDS && (days === null || days > BACKUP_REMINDER_DAYS)

  return (
    <div className="screen home">
      <div className="home-top">
        <button className="icon-btn" onClick={() => navigate('/settings')} aria-label="Réglages">
          <Settings size={22} />
        </button>
      </div>

      <UpdateBanner />
      {draft && (
        <button className="home-resume" onClick={() => navigate(`/tasting/${draft.id}`)}>
          <Play size={18} />
          <span className="resume-text">
            <span className="resume-title">Reprendre la dégustation en cours</span>
            <span className="resume-sub">
              {draft.session ? `Chez ${draft.session.hostName}, ` : ''}{labelOf(WINE_TYPES, draft.wineType) ?? 'type à choisir'}, étape {Math.max(draft.step, 1)} sur 4, {formatDate(draft.updatedAt)}
            </span>
          </span>
        </button>
      )}
      {needsBackup && (
        <button className="banner warn home-banner" onClick={() => navigate('/settings')}>
          {days === null
            ? 'Ton journal n\'a jamais été sauvegardé. Exporte-le depuis les réglages.'
            : `Dernière sauvegarde il y a ${days} jours. Pense à exporter ton journal.`}
        </button>
      )}

      <main className="home-fields">
        <button className="home-field blind" onClick={() => navigate('/sleep')}>
          <MaskedBottle />
          <span className="hf-pre">Déguster</span>
          <strong className="hf-title">à l'aveugle</strong>
          <span className="hf-sub">Seul ou à plusieurs</span>
        </button>
        <button className="home-field memory" onClick={() => navigate('/memory/new')}>
          <WineLabel number={count + 1} title="Me souvenir" line="Prendre une photo de l'étiquette" />
        </button>
      </main>

      <nav className="home-nav">
        <button onClick={() => navigate('/journal')}>Journal</button>
        <button onClick={() => navigate('/palate')}>Mon palais</button>
      </nav>
    </div>
  )
}

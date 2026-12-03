// Dégustation à plusieurs — côté hôte : QR code d'invitation à montrer, code de révélation à annoncer, puis les
// résultats de la table à réunir (décision 2026-12-06-la-table). Un téléphone par personne.
// Le paysage et la feuille : le champ porte ce que la table regarde (le QR code, puis le code de révélation en grand) ;
// la feuille, les étapes de l'hôte.
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import QRCode from 'qrcode'
import { Share2, Eye, EyeOff, FileText } from 'lucide-react'
import { Screen, Header, Body, Footer, Card, Loading, useAsync } from '../components/Layout'
import * as db from '../db/db'
import { invitationLink } from '../utils/session'
import { recordTitle } from '../utils/text'
import { TableScan, TableRecap } from '../components/Table'

const QR_SIZE = 720 // pixels du QR généré ; l'affichage est mis à l'échelle en CSS

export default function HostSession() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { data: record, reload } = useAsync(() => db.getRecord(id), [id])
  const [qr, setQr] = useState(null)
  const [showCode, setShowCode] = useState(false)
  const [copied, setCopied] = useState(false)

  const session = record?.session?.role === 'host' ? record.session : null
  const link = session ? invitationLink(session.token) : null

  useEffect(() => {
    if (!link) return
    QRCode.toDataURL(link, { errorCorrectionLevel: 'L', margin: 1, width: QR_SIZE }).then(setQr).catch(() => setQr(null))
  }, [link])

  if (record === undefined) return <Loading />
  if (!session) {
    return (
      <Screen>
        <Header title="Dégustation introuvable" onBack={() => navigate('/', { replace: true })} />
      </Screen>
    )
  }

  const share = async () => {
    const text = `${session.hostName} t'invite à une dégustation à l'aveugle sur MyWine.`
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Dégustation à l\'aveugle', text, url: link })
      } else {
        await navigator.clipboard.writeText(link)
        setCopied(true)
      }
    } catch { /* partage annulé */ }
  }

  return (
    <Screen>
      <div className="landscape host-field">
        <Header title="La table" onBack={() => navigate('/', { replace: true })} />
        <div className="land-body host-stage" aria-live="polite">
          {showCode ? (
            <>
              <p className="host-code" aria-label="Code de révélation">{session.code}</p>
              <p className="land-say">Annonce ce code : chacun le saisit pour découvrir la bouteille.</p>
            </>
          ) : (
            <>
              {qr ? <img className="qr-plate" src={qr} alt="QR code d'invitation" /> : <span className="qr-plate empty" />}
              <p className="land-say">Scanne pour goûter {recordTitle(record) === 'Vin inconnu' ? 'ce vin' : 'la bouteille'} à l'aveugle avec {session.hostName}.</p>
            </>
          )}
        </div>
      </div>
      <Body className="sheet-body-field">
        <Card title="1. Invite tes convives">
          <p className="step-text">Chacun scanne le QR code avec l'appareil photo de son téléphone, ou ouvre le lien que tu partages. S'il a du mal à passer, monte la luminosité.</p>
          <button className="btn btn-secondary block" onClick={share}>
            <Share2 size={18} /> {copied ? 'Lien copié' : 'Partager le lien'}
          </button>
        </Card>

        <Card title="2. Laisse-les déguster">
          <p className="step-text">Sers le vin sans montrer la bouteille. Chacun choisit son niveau et remplit sa dégustation sur son téléphone.</p>
        </Card>

        <Card title="3. Révèle la bouteille">
          <p className="step-text">Quand tout le monde a terminé, annonce ce code. Chacun le saisit pour découvrir la bouteille et sa comparaison.</p>
          <button className="btn btn-primary block" onClick={() => setShowCode(v => !v)}>
            {showCode ? <><EyeOff size={18} /> Revenir au QR code</> : <><Eye size={18} /> Afficher le code de révélation</>}
          </button>
        </Card>

        <Card title="4. La table">
          <TableScan record={record} onSave={async (next) => { await db.saveRecord(next); reload() }} />
        </Card>
        <TableRecap record={record} />
      </Body>
      <Footer>
        <button className="btn btn-ghost grow" onClick={() => navigate(`/entry/${id}`)}>
          <FileText size={18} /> Voir la fiche de la bouteille
        </button>
      </Footer>
    </Screen>
  )
}

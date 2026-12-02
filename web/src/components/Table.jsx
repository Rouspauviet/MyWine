// La table (décision 2026-12-06-la-table) : l'invité montre son résultat en QR code, l'hôte le scanne et voit sur quoi
// la table était d'accord. Pas de classement : les réponses sont comptées, jamais rattachées à un prénom.
import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { QrCode, ScanLine, Check, Share2 } from 'lucide-react'
import { Card } from './Layout'
import { ProfileChart } from './Charts'
import QrScanner from './QrScanner'
import { resultOf, resultLink, readResult, withResult, tableSummary, GUEST_NAME_KEY } from '../utils/table'

const readName = () => { try { return localStorage.getItem(GUEST_NAME_KEY) ?? '' } catch { return '' } }
const saveName = (name) => { try { localStorage.setItem(GUEST_NAME_KEY, name) } catch { /* stockage indisponible */ } }

// Chez l'invité, après la révélation
export function TableShare({ record }) {
  const [name, setName] = useState(readName)
  const [qr, setQr] = useState(null)
  const [open, setOpen] = useState(false)
  const [sent, setSent] = useState(false)
  // À distance : le lien, par la messagerie ; l'hôte le colle sur sa carte « La table »
  const send = async () => {
    const link = await resultLink(resultOf(record, name))
    try {
      if (navigator.share) await navigator.share({ title: 'Mon résultat MyWine', url: link })
      else { await navigator.clipboard.writeText(link); setSent(true) }
    } catch { /* partage annulé */ }
  }
  useEffect(() => {
    if (!open) return
    let live = true
    resultLink(resultOf(record, name))
      .then(link => QRCode.toDataURL(link, { errorCorrectionLevel: 'L', margin: 1, width: 640 }))
      .then(url => { if (live) setQr(url) })
      .catch(() => { if (live) setQr(null) })
    return () => { live = false }
  }, [open, name, record])
  if (record.session?.role !== 'guest') return null
  return (
    <Card title="Pour la table">
      {!open ? (
        <>
          <p className="step-text">{record.session.hostName} peut réunir les résultats de la table : sur quoi vous étiez d'accord.</p>
          <button className="btn btn-secondary block" onClick={() => setOpen(true)}><QrCode size={18} /> Montrer mon résultat à l'hôte</button>
        </>
      ) : (
        <>
          <label className="field-label" htmlFor="guest-name">Ton prénom</label>
          <input id="guest-name" className="input" value={name} maxLength={20} placeholder="Pour que la table te reconnaisse"
            onChange={e => { setName(e.target.value); saveName(e.target.value) }} />
          {qr ? <img className="qr" src={qr} alt="QR code de ton résultat" /> : <p className="muted">Génération du QR code…</p>}
          <p className="muted">{record.session.hostName} le scanne depuis l'écran de l'invitation, carte « La table ».</p>
          <button className="btn btn-ghost block" onClick={send}><Share2 size={18} /> {sent ? 'Lien copié' : 'Envoyer le lien'}</button>
          <button className="link-btn" onClick={() => setOpen(false)}>Fermer</button>
        </>
      )}
    </Card>
  )
}

// Chez l'hôte : scanner les résultats (ou coller un lien reçu)
export function TableScan({ record, onSave }) {
  const [scanning, setScanning] = useState(false)
  const [message, setMessage] = useState(null)
  const [link, setLink] = useState('')
  const busy = useRef(false)   // le lecteur relit le même QR code plusieurs fois par seconde
  const add = async (text) => {
    if (busy.current) return false
    busy.current = true
    try { return await addOnce(text) } finally { busy.current = false }
  }
  const addOnce = async (text) => {
    const { result, error } = await readResult(text, record.session.id)
    if (error) { setMessage({ kind: 'error', text: error }); return false }
    await onSave(withResult(record, result))
    setMessage({ kind: 'success', text: `Résultat de ${result.n} ajouté.` })
    setScanning(false)
    setLink('')
    return true
  }
  const count = record.table?.length ?? 0
  return (
    <>
      <p className="step-text">Après la révélation, chacun touche « Montrer mon résultat à l'hôte » : scanne son QR code. Tu verras sur quoi la table était d'accord.</p>
      {count > 0 && <p className="muted left">{count} {count > 1 ? 'résultats réunis' : 'résultat réuni'}.</p>}
      {message && <p className={`banner ${message.kind}`}>{message.kind === 'success' && <Check size={14} />} {message.text}</p>}
      {scanning ? (
        <>
          <QrScanner onRead={text => { add(text); return false }} />
          <input className="input" value={link} onChange={e => setLink(e.target.value)} placeholder="Ou colle le lien d'un résultat"
            aria-label="Lien d'un résultat" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
          {link.trim() && <button className="btn btn-secondary block" onClick={() => add(link)}>Ajouter ce résultat</button>}
          <button className="link-btn" onClick={() => setScanning(false)}>Arrêter</button>
        </>
      ) : (
        <button className="btn btn-secondary block" onClick={() => { setMessage(null); setScanning(true) }}>
          <ScanLine size={18} /> {count ? 'Scanner un autre résultat' : 'Scanner un résultat'}
        </button>
      )}
    </>
  )
}

// Le récapitulatif
const AXIS_AGREE = { tannin: 'les tanins', body: 'le corps', acidity: 'l\'acidité' }
export function TableRecap({ record }) {
  const t = tableSummary(record)
  if (!t) return null
  const agreed = t.agreement.filter(a => a.agree).map(a => AXIS_AGREE[a.key] ?? a.label.toLowerCase())
  const split = t.agreement.filter(a => !a.agree).map(a => AXIS_AGREE[a.key] ?? a.label.toLowerCase())
  const list = (items) => items.map((x, i) => (
    <span key={x.label} className={`chip static ${x.right ? 'found' : ''}`}>{x.right && <Check size={14} />}{x.label}{x.count > 1 ? ` ×${x.count}` : ''}</span>
  ))
  return (
    <Card title="La table">
      <p className="lesson-text">À table : {t.names.join(', ')}.{t.rated > 0 && ` ${t.liked} sur ${t.rated} ${t.liked > 1 ? 'ont' : 'a'} aimé.`}</p>
      {t.profile && (
        <>
          <p className="chart-title">Ce que la table a perçu</p>
          <ProfileChart profile={t.profile} who="La table" />
          {(agreed.length > 0 || split.length > 0) && (
            <p className="muted left">
              {agreed.length > 0 && `D'accord sur ${agreed.join(', ')}. `}
              {split.length > 0 && `Avis partagés sur ${split.join(', ')} : chacun son palais.`}
            </p>
          )}
        </>
      )}
      {t.grapes.length > 0 && <><p className="chart-title">Les cépages proposés</p><div className="chips">{list(t.grapes)}</div></>}
      {t.places.length > 0 && <><p className="chart-title">Les origines proposées</p><div className="chips">{list(t.places)}</div></>}
      <p className="muted left">Coché : la bonne réponse. Les pistes sont comptées, sans nom : on compare pour rire et apprendre, pas pour se classer.</p>
    </Card>
  )
}

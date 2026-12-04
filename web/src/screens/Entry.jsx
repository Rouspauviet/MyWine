// Fiche complète — souvenir de la bouteille + (en mode Aveugle) notes, hypothèses et comparaison
import { useEffect, useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { Pencil, Trash2, Heart, Users } from 'lucide-react'
import { Screen, Header, Body, Footer, Card, InfoRow, ConfirmModal, Loading, useAsync, ExitButtons } from '../components/Layout'
import { RATING_LABELS } from '../components/Inputs'
import { listFields } from '../components/Forms'
import { ComparisonTable, Insights, summarize, ShareResultButton, HostNote, Lesson, OriginMap, FlavorCard } from './Comparison'
import FacePage from '../components/FacePage'
import { lessonRecord } from '../utils/pedagogy'
import { TableShare, TableRecap } from '../components/Table'
import { LEVELS } from '../data/levels'
import * as db from '../db/db'
import { usePhotoUrls } from '../utils/photos'
import { formatDate, formatPrice, labelOf, labelsOf, recordTitle, recordSubtitle, hasReality } from '../utils/text'
import { WINE_TYPES, STYLE_OPTIONS, FEEL_OPTIONS, BODY_3, FINISH_3 } from '../data/wineData'
import { STRUCTURE } from '../data/formulaire'

// Lignes de la section Structure, par type : [libellé, clé, options, multi] — tirées du formulaire (data/formulaire.js)
const STRUCTURE_ROWS = {
  ...Object.fromEntries(Object.entries(STRUCTURE).map(([type, fields]) => [type, fields.map(f => [f.short ?? f.label, f.key, f.options, !!f.multi])])),
  default: [['Corps', 'body', BODY_3], ['Longueur', 'finish', FINISH_3], ['Notes', 'paletteFree']],
}

function StructureCard({ structure }) {
  const data = structure?.data ?? {}
  const rows = (STRUCTURE_ROWS[structure?.wineType] ?? STRUCTURE_ROWS.default)
    .map(([label, key, options, multi]) => ({
      label,
      value: !options ? data[key] : multi ? labelsOf(options, data[key]) : labelOf(options, data[key]),
    }))
    .filter(r => r.value)
  if (!rows.length) return null
  return (
    <Card title="Structure en bouche" tight>
      {rows.map(r => <InfoRow key={r.label} label={r.label} value={r.value} />)}
    </Card>
  )
}

export default function Entry() {
  const navigate = useNavigate()
  // Arrivée au bout d'un parcours (dégustation, souvenir, nouvelle fiche) : on propose la sortie
  const endOfFlow = !!useLocation().state?.endOfFlow
  const { id } = useParams()
  const { data: record, reload } = useAsync(() => db.getRecord(id), [id])
  // Le N° du vin : son rang d'arrivée au journal, comme dans la liste
  const { data: all } = useAsync(() => db.listRecords(), [id])
  // La lecture d'une étiquette peut finir après l'enregistrement (RecordEdit) : la fiche se recharge
  useEffect(() => {
    const onRecord = (e) => { if (e.detail === id) reload() }
    window.addEventListener('mywine:record', onRecord)
    return () => window.removeEventListener('mywine:record', onRecord)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])
  const photos = usePhotoUrls(id)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [zoom, setZoom] = useState(null)

  if (record === undefined) return <Loading />
  if (!record) {
    return (
      <Screen>
        <Header title="Fiche introuvable" onBack={() => navigate('/journal', { replace: true })} />
      </Screen>
    )
  }

  const r = record.reality || {}
  const style = record.style || {}
  const perc = record.perception || {}
  const isBlind = record.mode === 'blind'
  const number = all && [...all].sort((a, b) => (a.createdAt ?? '').localeCompare(b.createdAt ?? '')).findIndex(x => x.id === id) + 1
  const known = hasReality(r)
  const summary = summarize(record.comparison?.matches)
  const lesson = lessonRecord(record)

  const remove = async () => {
    await db.deleteRecord(id)
    navigate('/journal', { replace: true })
  }

  return (
    <Screen>
      {/* Le paysage et la feuille (lot 5) : le champ porte le N° et le nom, comme une étiquette ; la feuille, la fiche */}
      <div className="landscape entry-field">
        <Header
          title={number ? `N° ${number}` : 'Fiche'}
          onBack={() => navigate('/journal', { replace: true })}
          actions={<>
            <button className="icon-btn soft" onClick={() => navigate(`/entry/${id}/edit`)} aria-label="Modifier"><Pencil size={20} /></button>
            <button className="icon-btn soft" onClick={() => setConfirmDelete(true)} aria-label="Supprimer"><Trash2 size={20} /></button>
          </>}
        />
        <div className="land-body">
          <p className="land-say big entry-name">{recordTitle(record)}</p>
          <p className="land-say">{[recordSubtitle(record), record.session?.role === 'guest' ? `goûté à l'aveugle chez ${record.session.hostName}` : isBlind ? 'goûté à l\'aveugle' : 'un souvenir'].filter(Boolean).join(', ')}</p>
        </div>
      </div>
      <Body className="sheet-body-field">
        {photos.length > 0 && (
          <div className="photo-gallery">
            {photos.map(url => <img key={url} src={url} alt="Photo de la bouteille" onClick={() => setZoom(url)} />)}
          </div>
        )}

        {record.session?.role === 'host' && (
          <button className="btn btn-secondary block" onClick={() => navigate(`/host/${id}`)}>
            <Users size={18} /> Rouvrir l'invitation et le code
          </button>
        )}

        {record.readLater?.length > 0 && (
          <button className="banner success" onClick={() => navigate(`/entry/${id}/edit`)}>
            Lu sur la photo : {listFields(record.readLater)}. Vérifie, la lecture peut se tromper.
          </button>
        )}

        {/* Un souvenir pris vite (une photo, une note) : compléter la bouteille vient en premier */}
        {!(r.appellation || r.producer || r.cuvee) && (
          <button className="btn btn-secondary block" onClick={() => navigate(`/entry/${id}/edit`)}>
            <Pencil size={18} /> Compléter la bouteille
          </button>
        )}

        {known && (
          <Card title="La bouteille" tight>
            <InfoRow label="Type" value={labelOf(WINE_TYPES, r.type)} />
            <InfoRow label="Cuvée" value={r.cuvee} />
            <InfoRow label="Producteur" value={r.producer} />
            <InfoRow label="Vignerons" value={r.vignerons} />
            <InfoRow label="Appellation" value={r.appellation} />
            <InfoRow label="Région" value={r.region} />
            <InfoRow label="Pays" value={r.country} />
            <InfoRow label="Millésime" value={r.vintage} />
            <InfoRow label="Cépages" value={r.grapes?.join(', ')} />
            <InfoRow label="Alcool" value={r.abv ? `${r.abv} %` : null} />
            <InfoRow label="Prix" value={formatPrice(r.price) ?? r.price} />
            <InfoRow label="Lieu d'achat" value={r.purchasePlace} />
          </Card>
        )}

        <HostNote record={record} />
        <TableRecap record={record} />
        {isBlind && known && <TableShare record={record} />}

        <Card title="Mon impression" tight>
          <InfoRow label="Date" value={formatDate(record.tastedAt || record.createdAt, true)} />
          {style.rating ? (
            <InfoRow label="Note">
              <span className="rating-text">{'★'.repeat(style.rating)}{'☆'.repeat(5 - style.rating)}</span> {RATING_LABELS[style.rating]}
            </InfoRow>
          ) : null}
          {style.favorite && (
            <InfoRow label="Coup de cœur"><Heart size={16} className="fav" fill="currentColor" /></InfoRow>
          )}
          <InfoRow label="Impression" value={style.overallImpression} />
          <InfoRow label="Ressenti" value={labelsOf(FEEL_OPTIONS, style.feel)} />
          {/* Ancien champ « Style », gardé pour les fiches d'avant le Ressenti */}
          <InfoRow label="Style" value={labelOf(STYLE_OPTIONS, style.category)} />
          <InfoRow label="Occasion" value={style.context} />
          <InfoRow label="Accords" value={style.pairings?.join(', ')} />
        </Card>

        {isBlind && (
          <>
            <FacePage record={lesson} />
            <FlavorCard record={lesson} />
            {summary && (
              <section className="card summary">
                <p className="summary-main">{summary}</p>
                <p className="summary-sub">Confiance annoncée : {record.hypotheses?.confidence}/5</p>
              </section>
            )}
            <ComparisonTable record={record} />
            {summary && <ShareResultButton record={record} />}
            <OriginMap record={record} />
            <Lesson record={lesson} />
            <Insights record={record} />

            <Card title="Perception sensorielle" tight>
              <InfoRow label="Niveau" value={labelOf(LEVELS, record.level)} />
              <InfoRow label="Indices demandés" value={record.cluesUsed ? String(record.cluesUsed) : null} />
              <InfoRow label="Aide au raisonnement" value={record.reasoningUsed ? 'Oui' : null} />
              <InfoRow label="Type supposé" value={labelOf(WINE_TYPES, record.wineType)} />
              <InfoRow label="Robe" value={perc.robe?.join(', ')} />
              <InfoRow label="Intensité" value={perc.aromaIntensity ? `${perc.aromaIntensity}/5` : null} />
              <InfoRow label="Arômes" value={perc.aromaFamilies?.join(', ')} />
              <InfoRow label="Arômes précis" value={perc.aromaNotes?.join(', ')} />
              <InfoRow label="Notes" value={perc.notes} />
            </Card>
            <StructureCard structure={record.structure} />
          </>
        )}

        {/* Souvenir sans dégustation à l'aveugle : la fiche pédagogique seule */}
        {!isBlind && <OriginMap record={record} />}
        {!isBlind && <FlavorCard record={lesson} />}
        {!isBlind && <Lesson record={lesson} />}
      </Body>
      {endOfFlow && <Footer><ExitButtons /></Footer>}

      <ConfirmModal
        open={confirmDelete}
        title="Supprimer cette fiche ?"
        text="Cette action est irréversible. La fiche et ses photos seront supprimées du journal."
        confirmLabel="Supprimer"
        danger
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      />
      {zoom && (
        <div className="lightbox" onClick={() => setZoom(null)}>
          <img src={zoom} alt="Photo de la bouteille" />
        </div>
      )}
    </Screen>
  )
}

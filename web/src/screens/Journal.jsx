// Journal — toutes les fiches (Aveugle + Mémoire), recherche et filtres
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Search, X, Heart, ChartNoAxesColumn } from 'lucide-react'
import { Screen, Header, Body, useAsync } from '../components/Layout'
import { ChipGroup } from '../components/Inputs'
import * as db from '../db/db'
import { normalize, formatDate, formatPrice, recordTitle, recordSubtitle } from '../utils/text'

const FILTERS = [
  { value: 'blind', label: 'À l\'aveugle' },
  { value: 'memory', label: 'Mémoire' },
  { value: 'favorite', label: 'Coups de cœur' },
]

function matchesSearch(record, query) {
  const q = normalize(query)
  if (!q) return true
  const r = record.reality || {}
  const haystack = [
    r.cuvee, r.producer, r.vignerons, r.appellation, r.region, r.country, r.vintage,
    r.purchasePlace, ...(r.grapes || []), record.style?.context, record.style?.overallImpression,
  ]
  return haystack.some(v => v && normalize(v).includes(q))
}

function matchesFilter(record, filter) {
  if (filter === 'blind') return record.mode === 'blind'
  if (filter === 'memory') return record.mode === 'memory'
  if (filter === 'favorite') return !!record.style?.favorite
  return true
}

export default function Journal() {
  const navigate = useNavigate()
  const { data: records } = useAsync(() => db.listRecords(), [])
  // `?q=` : recherche demandée depuis "Mon palais" (bouteilles d'une région)
  const [params] = useSearchParams()
  const [search, setSearch] = useState(params.get('q') ?? '')
  const [filter, setFilter] = useState(null)

  const filtered = (records ?? []).filter(r => matchesSearch(r, search) && matchesFilter(r, filter))
  // le numéro de chaque vin : son rang d'arrivée au journal (le premier est le N° 1)
  const numbers = new Map([...(records ?? [])].sort((a, b) => (a.createdAt ?? '').localeCompare(b.createdAt ?? '')).map((r, i) => [r.id, i + 1]))

  return (
    <Screen>
      <Header title="Journal" label={records?.length ? `${records.length} ${records.length > 1 ? 'vins' : 'vin'}` : undefined} onBack={() => navigate('/', { replace: true })}
        actions={records?.length > 0 && (
          <button className="icon-btn" onClick={() => navigate('/palate')} aria-label="Mon palais"><ChartNoAxesColumn size={20} /></button>
        )}
      />

      {records?.length > 0 && (
        <div className="toolbar">
          <div className="search-bar">
            <Search size={16} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher…" aria-label="Rechercher" />
            {search && (
              <button className="hint-btn" onClick={() => setSearch('')} aria-label="Effacer la recherche"><X size={16} /></button>
            )}
          </div>
          <ChipGroup options={FILTERS} value={filter} onChange={setFilter} scroll />
        </div>
      )}

      {records === undefined ? (
        <div className="loading">Chargement…</div>
      ) : records.length === 0 ? (
        <div className="empty">
          <p className="empty-title">Ton journal commence au premier vin</p>
          <p className="empty-text">Chaque bouteille, goûtée à l'aveugle ou gardée en souvenir, prend ici son numéro.</p>
          <div className="empty-actions">
            <button className="btn btn-primary block" onClick={() => navigate('/sleep')}>Déguster à l'aveugle</button>
            <button className="btn btn-secondary block" onClick={() => navigate('/memory/new')}>Me souvenir d'un vin</button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty">
          <p className="empty-title">Aucun résultat</p>
          <p className="empty-text">Aucune fiche ne correspond à ta recherche.</p>
        </div>
      ) : (
        <Body>
          <div className="list">
            {filtered.map(record => {
              const rating = record.style?.rating
              const price = formatPrice(record.reality?.price)
              return (
                // une rangée du livre de cave : le numéro du vin, son nom, ce qu'on en garde ; la photo à droite si elle existe
                <button key={record.id} className="record-row" onClick={() => navigate(`/entry/${record.id}`)}
                  style={{ '--wine-tone': `var(--wine-${record.reality?.type || record.wineType || 'autre'})` }}>
                  <span className="record-no">N° {numbers.get(record.id)}</span>
                  <span className="record-main">
                    <span className="record-top">
                      <span className="record-title">{recordTitle(record)}</span>
                      {record.style?.favorite && <Heart size={14} className="fav" fill="currentColor" aria-label="Coup de cœur" />}
                    </span>
                    {recordSubtitle(record) && <span className="record-sub">{recordSubtitle(record)}</span>}
                    <span className="record-meta">
                      {[formatDate(record.tastedAt || record.createdAt), price, record.mode === 'blind' && 'à l\'aveugle'].filter(Boolean).join(', ')}
                      {rating ? <span className="rating-text" aria-label={`${rating} sur 5`}>{'★'.repeat(rating)}</span> : null}
                    </span>
                  </span>
                  {record.thumb && <span className="record-thumb"><img src={record.thumb} alt="" /></span>}
                </button>
              )
            })}
          </div>
        </Body>
      )}
    </Screen>
  )
}

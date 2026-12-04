// Journal — toutes les fiches (Aveugle + Mémoire), recherche et filtres.
// Le paysage et la feuille (plan du chantier design, point 3) : en haut, sur le champ, la carte de tes vins (un point
// par région, sa taille suit le nombre de bouteilles ; toucher une région ne garde qu'elle) ; dessous, sur la feuille,
// la recherche et le livre de cave numéroté.
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Search, X, Heart } from 'lucide-react'
import { Screen, Header, Body, useAsync } from '../components/Layout'
import { ChipGroup } from '../components/Inputs'
import * as db from '../db/db'
import FranceMap from '../components/FranceMap'
import { MAP_REGIONS } from '../data/franceMap'
import { RobeStain } from '../components/Sensory'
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
  const [region, setRegion] = useState(null)

  // Région de chaque vin sur la carte (son nom tel que la carte l'écrit), s'il y figure
  const regionOf = (r) => MAP_REGIONS.find(m => normalize(m.name) === normalize(r.reality?.region ?? ''))?.name ?? null
  const counts = {}
  ;(records ?? []).forEach(r => { const n = regionOf(r); if (n) counts[n] = (counts[n] ?? 0) + 1 })
  const placed = Object.values(counts).reduce((a, b) => a + b, 0)
  const elsewhere = (records ?? []).length - placed

  const [folded, setFolded] = useState(false)  // la carte repliée pendant qu'on parcourt la liste
  const filtered = (records ?? []).filter(r => matchesSearch(r, search) && matchesFilter(r, filter) && (!region || regionOf(r) === region))
  // le numéro de chaque vin : son rang d'arrivée au journal (le premier est le N° 1)
  const numbers = new Map([...(records ?? [])].sort((a, b) => (a.createdAt ?? '').localeCompare(b.createdAt ?? '')).map((r, i) => [r.id, i + 1]))

  return (
    <Screen>
      <div className={`landscape journal-field ${folded ? 'folded' : ''}`}>
        <Header title="Journal" onBack={() => navigate('/', { replace: true })}
          actions={records?.length > 0 && <button className="land-link" onClick={() => navigate('/palate')}>Mon palais</button>} />
        {records !== undefined && (
          <div className="land-body">
            <FranceMap counts={counts} selected={region} onPick={name => setRegion(r => (r === name ? null : name))} />
            <p className="land-say" aria-live="polite">{fieldSay(records.length, Object.keys(counts).length, elsewhere, region, counts)}</p>
          </div>
        )}
      </div>

      {records?.length > 0 && (
        <div className="toolbar sheet-top">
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
        <Body className="journal-sheet" onScroll={e => {
          // La carte se replie quand on descend dans la liste, et revient en haut de la liste
          const y = e.currentTarget.scrollTop
          if (y > 24 && !folded) setFolded(true)
          else if (y <= 0 && folded) setFolded(false)
        }}>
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
                    {/* Page du verre, lot 5 : le carnet ; chaque rangée garde la trace de sa page (la robe, tes premiers mots) */}
                    {trace(record) && (
                      <span className="record-trace">
                        {record.perception?.robe?.[0] && <RobeStain name={record.perception.robe[0]} />}
                        <span className="trace-text">{trace(record)}</span>
                      </span>
                    )}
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

// La trace de la page : la robe et les trois premiers mots du nez (« grenat, fruits noirs, épices »)
function trace(record) {
  const p = record.perception ?? {}
  const words = [...(p.aromaNotes?.length ? p.aromaNotes : p.aromaFamilies ?? [])].slice(0, 3).map(w => w.toLowerCase())
  return [p.robe?.[0]?.toLowerCase(), ...words].filter(Boolean).join(', ') || null
}

// Ce que dit la carte, sous elle : le compte, ou la région touchée
function fieldSay(total, regions, elsewhere, region, counts) {
  if (!total) return 'Chaque vin y posera son point.'
  if (region) return `${region} : ${counts[region]} ${counts[region] > 1 ? 'vins' : 'vin'}. Touche-la encore pour tout revoir.`
  const wines = `${total} ${total > 1 ? 'vins' : 'vin'}`
  const where = regions ? `, dans ${regions} ${regions > 1 ? 'régions' : 'région'} de France` : ''
  const out = elsewhere ? ` ${elsewhere} hors de cette carte.` : ''
  return `${wines}${where}.${out}`
}


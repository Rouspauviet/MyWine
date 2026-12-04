// Mon palais — ce que tu aimes (et pourquoi), ton palais à l'aveugle, ce que tu bois — décision
// 2026-12-06-mon-palais-ce-que-tu-aimes. Un portrait, pas un bulletin : ni score, ni niveau, ni comparaison avec d'autres.
// Design, lot 4 : une carte par type de vin, sous un brouillard que chaque bouteille lève ; « à essayer » à son bord.
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lightbulb, GraduationCap } from 'lucide-react'
import { Screen, Header, Body, Footer, Card, Loading, useAsync } from '../components/Layout'
import { StackBar, BarList } from '../components/Charts'
import FranceMap from '../components/FranceMap'
import * as db from '../db/db'
import { buildPalate, yourWords } from '../utils/palate'
import FlavorMap from '../components/FlavorMap'
import { RobeStain } from '../components/Sensory'
import { ROBE_OPTIONS_BY_TYPE } from '../data/wineData'
import { recordTitle } from '../utils/text'
import { grapePath } from './Grape'

// Noms des types de vin, au singulier et au pluriel
const WINE_WORDS = { rouge: ['rouge', 'rouges'], blanc: ['blanc', 'blancs'], rose: ['rosé', 'rosés'], petillant: ['vin à bulles', 'vins à bulles'] }
const stars = (value) => `${value.toFixed(1).replace('.', ',')} ★`

export default function Palate() {
  const navigate = useNavigate()
  const { data: records } = useAsync(() => db.listRecords(), [])
  const [region, setRegion] = useState(null)

  if (records === undefined) return <Loading />
  const palate = buildPalate(records)
  const back = () => navigate(-1)

  if (palate.total === 0) {
    return (
      <Screen>
        <Header title="Mon palais" onBack={back} />
        <div className="empty">
          <p className="empty-title">Ton palais se dessine au fil des bouteilles</p>
          <p className="empty-text">Après quelques vins, tu verras ici ce que tu bois, ce que tu aimes et ce que tu reconnais à l'aveugle.</p>
          <button className="btn btn-primary" onClick={() => navigate('/', { replace: true })}>Retour à l'accueil</button>
        </div>
      </Screen>
    )
  }

  const regionNames = Object.keys(palate.regionCounts)
  const mots = yourWords(records)

  return (
    <Screen>
      <div className="landscape">
        <Header title="Mon palais" onBack={back} />
      </div>
      <Body className="sheet-body-field">
        {/* Ce qui se lit d'abord (audit main contre design) : ce que tu bois, tes robes, tes cépages ; les cartes ensuite */}
        {/* Page du verre, lot 5 : tes pages superposées ; un mot grandit chaque fois qu'il revient */}
        {mots.words.length > 0 && (
          <Card title="Tes mots">
            <p className="your-words">
              {mots.words.map(w => <span key={w.word} className={`yw s${w.size}`}>{w.word}</span>)}
            </p>
            <p className="muted left">
              {mots.top
                ? `« ${mots.top.word.replace(/^« | »$/g, '')} » revient dans ${mots.top.count} de tes ${mots.pages} pages.`
                : `Tes mots de ${mots.pages} ${mots.pages > 1 ? 'pages' : 'page'}. Ceux qui reviennent grandiront.`}
            </p>
          </Card>
        )}

        <Card title="Ce que tu bois">
          <StackBar label="Répartition par type" segments={palate.types} />
          <Nuancier records={records} total={palate.total} onOpen={id => navigate(`/entry/${id}`)} />
          {palate.grapes.length > 0 && (
            <>
              <p className="chart-title">Cépages les plus goûtés</p>
              <BarList items={palate.grapes} />
            </>
          )}
        </Card>

        {palate.tastes.map(t => {
          const [one, many] = WINE_WORDS[t.type]
          return (
            <Card key={t.type} title={`Tes ${many}`}>
              <p className="lesson-text">
                {t.zone
                  ? <><strong>{t.sentence}</strong>{t.likedGrapes.length > 0 && ` Tes vins aimés : ${t.likedGrapes.join(', ')}.`}</>
                  : <>Chaque bouteille lève un peu de brouillard. {t.liked ? `${t.liked} ${t.liked > 1 ? `${many} aimés` : `${one} aimé`}` : `Aucun ${one} aimé pour l'instant`} : encore {t.missing} pour dessiner tes {many} préférés.</>}
              </p>
              <FlavorMap color={t.type} fog likedZone={t.zone ?? null} mine={t.mine} named={t.toTry} onPick={name => navigate(grapePath(name))} />
              <div className={`legend zone-colors type-${t.type}`}>
                {t.zone && <span><span className="legend-mark zone" /> Ce que tu aimes</span>}
                {t.mine.some(b => b.liked) && <span><span className="legend-mark you-map" /> Tes bouteilles aimées</span>}
                {t.mine.some(b => !b.liked) && <span><span className="legend-mark mine-other" /> les autres</span>}
              </div>
              {t.toTry.length > 0 && (
                <p className="insight"><Lightbulb size={16} /><span>À essayer, {t.edge ? 'au bord de ce que tu connais' : 'au cœur de ce que tu aimes'} :{' '}
                  {t.toTry.map((g, i) => <span key={g}>{i > 0 && ', '}<button type="button" className="text-link strong" onClick={() => navigate(grapePath(g))}>{g}</button></span>)}.
                </span></p>
              )}
              <p className="muted left">Tu as goûté {t.explored} {t.explored > 1 ? 'cépages' : 'cépage'} sur les {t.onMap} de cette carte.{t.feels?.length > 0 && ` Tes mots pour tes préférés : ${t.feels.join(', ')}.`}</p>
            </Card>
          )
        })}

        {(!palate.tastes.length || palate.likedRegions.length > 0 || palate.favorites > 0) && (
          <Card title="Ce que tu aimes">
            {!palate.tastes.length && (
              <p className="muted left">Note tes vins (4 ou 5 étoiles, ou coup de cœur) : dès trois vins aimés d'un même type, tu verras ici le style que tu préfères.</p>
            )}
            {palate.likedRegions.length > 0 && (
              <>
                <p className="chart-title">Régions les mieux notées</p>
                <BarList items={palate.likedRegions.map(r => ({ ...r, note: stars(r.value) }))} />
              </>
            )}
            {palate.favorites > 0 && <p className="muted left">{palate.favorites} {palate.favorites > 1 ? 'coups de cœur' : 'coup de cœur'} au journal.</p>}
          </Card>
        )}

        <Card title="Ton palais à l'aveugle">
          {palate.blind.length > 0 ? (
            <>
              {palate.blind.map(field => (
                <div key={field.key} className="chart-block">
                  <p className="chart-title">{field.label}</p>
                  <StackBar label={field.label} segments={[
                    { key: 'exact', label: field.exact > 1 ? 'justes' : 'juste', value: field.exact, tone: 'match' },
                    { key: 'close', label: field.close > 1 ? 'proches' : 'proche', value: field.close, tone: 'close' },
                    { key: 'miss', label: 'à revoir', value: field.miss, tone: 'miss' },
                  ]} />
                </div>
              ))}
              <p className="muted left">Sur {palate.blindCount} {palate.blindCount > 1 ? 'dégustations' : 'dégustation'} à l'aveugle. Un repère pour toi, pas une note.</p>
            </>
          ) : (
            <p className="muted left">Fais une dégustation à l'aveugle jusqu'à la révélation : tu verras ici ce que tu reconnais le mieux.</p>
          )}
          <p className="chart-title">Tes penchants</p>
          {palate.leanings.length > 0 ? (
            <>
              {palate.leanings.map(l => (
                <p key={l.key} className="insight"><Lightbulb size={16} /><span>Tu perçois souvent {l.text} que la plupart des vins dégustés ({l.count} dégustations).</span></p>
              ))}
              <p className="muted left">Ce n'est pas une erreur, c'est ton palais. Le savoir aide à ajuster tes hypothèses.</p>
            </>
          ) : (
            <p className="muted left">
              {palate.profiled >= 3
                ? 'Aucun penchant net : ta perception suit de près les profils typiques.'
                : 'Après trois dégustations à l\'aveugle, tu verras ici si tu perçois les tanins, le corps ou l\'acidité plus ou moins que la moyenne.'}
            </p>
          )}
        </Card>

        {(regionNames.length > 0 || palate.countries.length > 0) && (
          <Card title="Ton tour de France">
            <FranceMap counts={palate.regionCounts} selected={region} onPick={name => setRegion(r => (r === name ? null : name))} />
            <p className="muted">
              {region
                ? `${region} : ${palate.regionCounts[region]} ${palate.regionCounts[region] > 1 ? 'bouteilles' : 'bouteille'}`
                : `${regionNames.length} ${regionNames.length > 1 ? 'régions goûtées' : 'région goûtée'} sur 14`}
            </p>
            {region && (
              <button className="btn btn-ghost block" onClick={() => navigate(`/journal?q=${encodeURIComponent(region)}`)}>
                Voir ces bouteilles dans le journal
              </button>
            )}
            {palate.countries.length > 0 && (
              <>
                <p className="chart-title">Hors de France</p>
                <BarList items={palate.countries} />
              </>
            )}
          </Card>
        )}
      </Body>
      <Footer>
        <button className="btn btn-secondary grow" onClick={() => navigate('/quiz')}>
          <GraduationCap size={18} /> M'entraîner à reconnaître les cépages
        </button>
      </Footer>
    </Screen>
  )
}

// Le nuancier (point 4 du plan du chantier design) : une goutte par vin dont tu as noté la robe, rangées par type
// puis du plus clair au plus évolué ; toucher une goutte ouvre sa fiche. Sur une plaque de lin : les robes sombres
// ne se liraient pas sur la terre cuite.
const TYPE_ORDER = ['blanc', 'orange', 'petillant', 'rose', 'clairet', 'rouge']
function Nuancier({ records, total, onOpen }) {
  const drops = records
    .map(r => ({ r, type: r.reality?.type || r.wineType, robe: r.perception?.robe?.[0] }))
    .filter(d => d.robe)
    .map(d => ({ ...d, rank: [TYPE_ORDER.indexOf(d.type), (ROBE_OPTIONS_BY_TYPE[d.type] ?? []).indexOf(d.robe)] }))
    .sort((a, b) => a.rank[0] - b.rank[0] || a.rank[1] - b.rank[1])
  const wines = `${total} ${total > 1 ? 'vins' : 'vin'} au journal`
  return (
    <div className="nuancier-wrap">
      {drops.length > 0 && (
        <div className="nuancier" role="list" aria-label="Les robes de tes vins">
          {drops.map(({ r, robe }) => (
            <button type="button" role="listitem" key={r.id} className="nuance" onClick={() => onOpen(r.id)} aria-label={`${recordTitle(r)}, robe ${robe.toLowerCase()}`}>
              <RobeStain name={robe} />
            </button>
          ))}
        </div>
      )}
      <p className="muted left">
        {drops.length ? `${wines}, ${drops.length} ${drops.length > 1 ? 'robes notées' : 'robe notée'}, de ${drops[0].robe.toLowerCase()} à ${drops.at(-1).robe.toLowerCase()}.` : `${wines}. Note la robe à ta prochaine dégustation : elle viendra se ranger ici.`}
      </p>
    </div>
  )
}


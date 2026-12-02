// Mon palais — ce que tu aimes (et pourquoi), ton palais à l'aveugle, ce que tu bois — décision
// 2026-12-06-mon-palais-ce-que-tu-aimes. Un portrait, pas un bulletin : ni score, ni niveau, ni comparaison avec d'autres.
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Lightbulb, GraduationCap } from 'lucide-react'
import { Screen, Header, Body, Footer, Card, Loading, useAsync } from '../components/Layout'
import { StackBar, BarList } from '../components/Charts'
import FranceMap from '../components/FranceMap'
import * as db from '../db/db'
import { buildPalate } from '../utils/palate'
import FlavorMap from '../components/FlavorMap'
import { grapePath } from './Grape'
import PalateProto, { PROTO_NAMES } from '../components/PalateProto'   // PROTOTYPES (2026-12-02), à retirer

// Noms des types de vin, au singulier et au pluriel
const WINE_WORDS = { rouge: ['rouge', 'rouges'], blanc: ['blanc', 'blancs'], rose: ['rosé', 'rosés'], petillant: ['vin à bulles', 'vins à bulles'] }
const stars = (value) => `${value.toFixed(1).replace('.', ',')} ★`

export default function Palate() {
  const navigate = useNavigate()
  const { data: records } = useAsync(() => db.listRecords(), [])
  const [region, setRegion] = useState(null)
  const vue = useSearchParams()[0].get('vue')   // PROTOTYPES : ?vue=tache|constellation|taches|familles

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
  // Ce que tu aimes, par type : complet dès trois vins aimés, sinon ce qu'il manque
  const complete = palate.tastes.filter(t => t.zone)
  const partial = palate.tastes.filter(t => !t.zone && t.count > 0)

  return (
    <Screen>
      <Header title="Mon palais" label={`${palate.total} ${palate.total > 1 ? 'vins' : 'vin'} au journal`} onBack={back} />
      <Body>
        <Card title="Ce que tu aimes">
          {vue === 'tache' && <p className="proto-banner">Prototype — {PROTO_NAMES.tache}</p>}
          {PROTO_NAMES[vue] && vue !== 'tache' ? <PalateProto view={vue} records={records} /> : complete.map(t => (
            <div key={t.type} className="chart-block">
              <p className="lesson-text"><strong>{t.sentence}</strong>{t.likedGrapes.length > 0 && ` Tes vins aimés : ${t.likedGrapes.join(', ')}.`}</p>
              <FlavorMap color={t.type} likedZone={t.zone} mine={t.mine} named={t.toTry} onPick={name => navigate(grapePath(name))} />
              <div className={`legend zone-colors type-${t.type}`}>
                <span><span className="legend-mark zone" /> Ce que tu aimes</span>
                <span><span className="legend-mark you-map" /> Tes bouteilles aimées</span>
                {t.mine.some(b => !b.liked) && <span><span className="legend-mark mine-other" /> les autres</span>}
              </div>
              {t.toTry.length > 0 && (
                <p className="insight"><Lightbulb size={16} /><span>À essayer, au cœur de ce que tu aimes :{' '}
                  {t.toTry.map((g, i) => <span key={g}>{i > 0 && ', '}<button type="button" className="text-link strong" onClick={() => navigate(grapePath(g))}>{g}</button></span>)}.
                </span></p>
              )}
              {t.feels.length > 0 && <p className="muted left">Tes mots pour ces vins : {t.feels.join(', ')}.</p>}
            </div>
          ))}
          {partial.map(t => {
            const [one, many] = WINE_WORDS[t.type]
            return (
              <p key={t.type} className="muted left">
                {t.liked ? `${t.liked} ${t.liked > 1 ? `${many} aimés` : `${one} aimé`}` : `Aucun ${one} aimé pour l'instant`} : encore {t.missing} pour dessiner tes {many} préférés.
              </p>
            )
          })}
          {!complete.length && !partial.length && (
            <p className="muted left">Note tes vins (4 ou 5 étoiles, ou coup de cœur) : dès trois vins aimés d'un même type, tu verras ici le style que tu préfères.</p>
          )}
          {palate.likedRegions.length > 0 && (
            <>
              <p className="chart-title">Régions les mieux notées</p>
              <BarList items={palate.likedRegions.map(r => ({ ...r, note: stars(r.value) }))} />
            </>
          )}
          {palate.favorites > 0 && <p className="muted left">{palate.favorites} {palate.favorites > 1 ? 'coups de cœur' : 'coup de cœur'} au journal.</p>}
        </Card>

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

        <Card title="Ce que tu bois">
          <StackBar label="Répartition par type" segments={palate.types} />
          {palate.grapes.length > 0 && (
            <>
              <p className="chart-title">Cépages les plus goûtés</p>
              <BarList items={palate.grapes} />
            </>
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

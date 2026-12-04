// Révélation (décision 2026-12-10-revelation-bandes-et-zoom) : on arrache les bandes de la bouteille masquée, du
// plus large au plus précis. Sous chaque bande, la vraie réponse s'écrit sur l'étiquette ; sur la feuille, elle
// s'ajoute en tête avec ce que tu pensais. La carte de France zoome sur la région, la carte des saveurs s'allume
// au cépage. Rien de réel n'est rendu avant que sa bande soit arrachée (règle 5).
// Jouée une seule fois, à la sortie de l'écran Révélation ; « Tout révéler » saute la séquence.
import { useEffect, useRef, useState } from 'react'
import { Screen, Header, Body, Footer } from './Layout'
import FlavorMap from './FlavorMap'
import FranceMap from './FranceMap'
import { MAP_REGIONS } from '../data/franceMap'
import { matchBadge } from '../utils/comparison'
import { recordTitle, normalize } from '../utils/text'

// Ordre d'arrachage, et nom de la bande (ce qu'elle cache)
const TEAR = [
  { key: 'country', tape: 'Le pays' },
  { key: 'region', tape: 'La région' },
  { key: 'appellation', tape: 'L\'appellation' },
  { key: 'grapes', tape: 'Le cépage' },
  { key: 'vintage', tape: 'Le millésime' },
  { key: 'producer', tape: 'Le producteur' },
]
// Place sur l'étiquette, de haut en bas, comme une vraie étiquette
const ON_LABEL = ['name', 'appellation', 'region', 'country', 'grapes', 'vintage', 'producer']
const TEAR_MS = 460

export default function RevealSequence({ record, map, fields, photo, onDone }) {
  const name = recordTitle(record)
  const steps = [
    ...TEAR.map(t => ({ ...t, field: fields.find(f => f.key === t.key) }))
      .filter(t => t.field && t.field.real(record))
      .map(t => ({ key: t.key, tape: t.tape, label: t.field.label, hypo: t.field.hypo(record) || null, real: t.field.real(record) })),
    { key: 'name', tape: 'Le nom', label: 'La bouteille', real: name, hypo: null },
  ]
    // Le nom dit déjà le producteur ; s'il n'est que l'appellation, l'appellation devient le nom de l'étiquette
    .filter(s => s.key !== 'producer' || normalize(s.real) !== normalize(name))
    .filter((s, _, all) => s.key !== 'name' || !all.some(o => o.key === 'appellation' && normalize(o.real) === normalize(name)))
  const [shown, setShown] = useState(0)        // bandes arrachées
  const [tearing, setTearing] = useState(null) // la bande qui s'envole
  const done = shown >= steps.length
  const sheetRef = useRef(null)
  // À la fin, la feuille remonte : le nom de la bouteille d'abord
  useEffect(() => { if (done) sheetRef.current?.scrollTo({ top: 0, behavior: 'smooth' }) }, [done])
  const matches = record.comparison?.matches ?? {}
  const revealed = (key) => steps.findIndex(s => s.key === key) < shown && steps.some(s => s.key === key)

  const tear = () => {
    if (done) return  // une bande encore en vol s'efface d'un coup si l'on va vite
    setTearing(steps[shown].key)
    setShown(n => n + 1)
  }
  useEffect(() => {
    if (!tearing) return
    const t = setTimeout(() => setTearing(null), TEAR_MS)
    return () => clearTimeout(t)
  }, [tearing])

  // Carte de France : dès que la région est révélée, si elle y figure
  const onMap = (n) => MAP_REGIONS.some(r => normalize(r.name) === normalize(n ?? ''))
  const region = record.reality?.region
  const showFrance = revealed('region') && onMap(region)
  const guessRegion = record.hypotheses?.region && normalize(record.hypotheses.region) !== normalize(region) ? record.hypotheses.region : null
  const grapeShown = map && revealed('grapes')
  const answers = steps.slice(0, shown).filter(s => s.key !== 'name').reverse()

  const ordered = ON_LABEL.map(k => steps.find(s => s.key === k)).filter(Boolean)
  const next = steps[shown]

  return (
    <Screen>
      <div className={`landscape on-field reveal-field ${done ? 'done' : ''}`}>
        <Header title="La révélation" />
        <div className="rv-stage">
          <div className={`rv-bottle ${done ? 'done' : ''}`}>
            <BottleGlass />
            <ol className="rv-label">
              {ordered.map(s => {
                const i = steps.indexOf(s)
                const open = i < shown
                const isNext = i === shown
                return (
                  <li key={s.key} className={`rv-line ${s.real === name ? 'name' : ''}`}>
                    {open && <span className="rv-real">{s.real}</span>}
                    {(!open || tearing === s.key) && (
                      <button type="button" className={`rv-tape ${isNext ? 'next' : ''} ${tearing === s.key ? 'torn' : ''}`}
                        disabled={!isNext} onClick={tear} aria-label={isNext ? `Arracher la bande : ${s.tape.toLowerCase()}` : s.tape}>
                        {s.tape}
                      </button>
                    )}
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </div>
      <Body innerRef={sheetRef} className="sheet-body-field rv-sheet">
        {shown === 0 && <p className="rv-invite">Arrache les bandes une à une, du pays jusqu'au nom.</p>}
        {done && <h2 className="rv-name">{name}</h2>}
        {done && photo && <img className="rv-photo" src={photo} alt="Étiquette de la bouteille" />}
        {answers.length > 0 && <Answer step={answers[0]} matches={matches} />}
        {showFrance && (
          <div className="rv-france">
            <FranceMap real={region} guess={guessRegion} zoom />
            {guessRegion && <p className="rv-map-say">Tu pensais {guessRegion}. Le trait relie ton idée au vrai lieu.</p>}
          </div>
        )}
        {map && (map.you || map.guess) && revealed('grapes') && (
          <div className={`reveal-map ${grapeShown ? 'lit' : ''}`}>
            <FlavorMap color={map.type} you={map.you} guess={map.guess} real={grapeShown ? map.grape : null} />
          </div>
        )}
        {answers.slice(1).map(s => <Answer key={s.key} step={s} matches={matches} />)}
      </Body>
      <Footer>
        {done ? (
          <button className="btn btn-primary grow" onClick={onDone}>Voir ce que ça m'apprend</button>
        ) : (
          <>
            <button className="link-btn" onClick={onDone}>Tout révéler</button>
            <button className="btn btn-primary grow" onClick={tear}>Arracher : {next.tape.toLowerCase()}</button>
          </>
        )}
      </Footer>
    </Screen>
  )
}

// Une réponse révélée : la vraie valeur, ce que tu pensais, et juste, proche ou à revoir
function Answer({ step, matches }) {
  const badge = step.hypo ? matchBadge(matches[step.key]) : null
  return (
    <div className="rv-answer" aria-live="polite">
      <span className="rv-answer-real">{step.real}</span>
      <span className="rv-answer-hypo">{step.hypo ? `${step.label} : tu pensais ${step.hypo}` : `${step.label} : tu n'avais rien proposé`}</span>
      {badge && <span className={`badge ${badge.color}`}>{badge.label}</span>}
    </div>
  )
}

// La bouteille, façon bordelaise : col long et capsule, épaules franches, un reflet de verre, son ombre au sol.
// L'étiquette (HTML, posée par-dessus) occupe le corps : de 50 % à 90 % de la hauteur, 14 % de marge de chaque côté.
function BottleGlass() {
  return (
    <svg className="rv-glass" viewBox="0 0 160 410" aria-hidden="true">
      <defs>
        <linearGradient id="rv-glass-shade" x1="0" x2="1">
          <stop offset="0" className="rv-shade-edge" />
          <stop offset="0.3" className="rv-shade-mid" />
          <stop offset="1" className="rv-shade-edge" />
        </linearGradient>
      </defs>
      <ellipse className="rv-ground" cx="80" cy="398" rx="70" ry="8" />
      <path className="rv-body" d="M67 8h26v104c0 30 53 36 53 62v210c0 6-4 10-10 10H24c-6 0-10-4-10-10V174c0-26 53-32 53-62z" />
      <path className="rv-body-shade" d="M67 8h26v104c0 30 53 36 53 62v210c0 6-4 10-10 10H24c-6 0-10-4-10-10V174c0-26 53-32 53-62z" />
      <path className="rv-glint" d="M24 186c0-10 8-16 16-20v214c-8 0-16-2-16-8z" />
      <path className="rv-glint soft" d="M71 20h4v88c0 8-2 14-4 18z" />
      <path className="rv-capsule" d="M65 0h30v74H65z" />
      <path className="rv-capsule-lip" d="M63 70h34v6H63z" />
      <path className="rv-capsule-line" d="M65 12h30" />
    </svg>
  )
}


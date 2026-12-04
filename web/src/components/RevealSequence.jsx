// Révélation en énigme (décision 2026-12-10-la-page-du-verre) : l'écran passe en terre cuite, le seul champ de couleur
// de la dégustation. On touche l'écran, un indice s'écrit, l'encre monte depuis le doigt ; du plus vague au plus
// précis, le nom en dernier. Sous chaque indice, ce que tu pensais : juste, proche ou à revoir.
// Rien de réel n'est rendu avant son indice (règle 5). « Tout voir » montre l'énigme entière d'un coup.
import { useEffect, useRef, useState } from 'react'
import { Screen, Body, Footer } from './Layout'
import { matchBadge } from '../utils/comparison'
import { recordTitle } from '../utils/text'
import { cluesFor } from '../utils/enigme'

export default function RevealSequence({ record, fields, photo, onDone }) {
  const name = recordTitle(record)
  const clues = cluesFor(record, fields, name)
  const [shown, setShown] = useState(0)
  const [ink, setInk] = useState(null)     // d'où monte l'encre du dernier indice (le doigt), en px
  const done = shown >= clues.length
  const bodyRef = useRef(null)
  const lastRef = useRef(null)

  const next = (e) => {
    if (done) return
    const box = bodyRef.current?.getBoundingClientRect()
    setInk(e?.clientX && box ? { x: e.clientX - box.left } : null)
    setShown(n => n + 1)
  }
  // Le nouvel indice vient se placer sous les yeux
  useEffect(() => { lastRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [shown])

  const hypoLine = (c) => {
    if (!c.hypo) return null
    const badge = matchBadge(c.match)
    return `Tu pensais ${c.hypo}${badge ? ` : ${badge.label.toLowerCase()}` : ''}.`
  }

  return (
    <Screen className="enigma">
      <Body innerRef={bodyRef} className="eg-body">
        <button type="button" className="eg-page" onClick={next} disabled={done}
          aria-label={done ? undefined : 'Toucher pour faire apparaître l\'indice suivant'}>
          {shown === 0 && <span className="eg-invite">Touche la page : un indice apparaît.</span>}
          <ol className="eg-clues" aria-live="polite">
            {clues.slice(0, shown).map((c, i) => {
              const last = i === shown - 1
              return (
                <li key={c.key} ref={last ? lastRef : null} className={`eg-clue ${c.isName ? 'name' : ''} ${last ? 'fresh' : ''}`}
                  style={last && ink ? { '--ink-x': `${ink.x}px` } : undefined}>
                  <span className="eg-text">{c.text}</span>
                  {hypoLine(c) && <span className="eg-hypo">{hypoLine(c)}</span>}
                </li>
              )
            })}
          </ol>
          {done && photo && <img className="eg-photo" src={photo} alt="Étiquette de la bouteille" />}
        </button>
      </Body>
      <Footer className="bare eg-foot">
        {done ? (
          <button className="btn btn-primary grow" onClick={onDone}>Voir ce que ça m'apprend</button>
        ) : (
          <>
            <button className="link-btn" onClick={() => { setInk(null); setShown(clues.length) }}>Tout voir</button>
            <button className="btn btn-primary grow" onClick={next}>{shown === clues.length - 1 ? 'Le nom' : 'Indice suivant'}</button>
          </>
        )}
      </Footer>
    </Screen>
  )
}

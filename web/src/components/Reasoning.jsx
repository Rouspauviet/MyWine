// Guidage de l'écran Hypothèses à partir des notes du joueur (utils/reasoning.js).
// Amateur : trois marches — climat, style, cépage. Le climat saute quand l'origine choisie le donne
// déjà ; les cépages typiques de cette origine remontent en tête (décision 2026-12-01-hypotheses-qui-raisonnent).
// Anti-révélation : tout part de ce que le joueur a noté, jamais de la vraie bouteille.
import { useState } from 'react'
import { Lightbulb, Check } from 'lucide-react'
import { Field, ChipGroup } from './Inputs'
import { CLIMATE_OPTIONS } from '../data/wineData'
import { STYLE_LABELS, findGrape } from '../data/vues'
import { listInWords } from '../utils/reasoning'
import FlavorMap from './FlavorMap'

const SOLO_CHOICES = 4 // en solo, nombre de cépages proposés d'abord (les plus compatibles avec les notes)

// Ajoute ou retire un cépage ; sans choix multiple, il remplace le précédent
export function toggleGrape(list, name, multi) {
  if (list.includes(name)) return list.filter(g => g !== name)
  return multi ? [...list, name] : [name]
}

export function Insight({ children }) {
  return <p className="insight"><Lightbulb size={16} /><span>{children}</span></p>
}

// Une proposition de cépage : son style, et en quoi elle colle ou non avec les notes du joueur
// multi : plusieurs cépages possibles (assemblage) → case à cocher plutôt que bouton radio
export function GrapeChoice({ name, fit, typicalOf, selected, onPick, multi = false }) {
  const grape = findGrape(name)
  return (
    <button type="button" role={multi ? 'checkbox' : 'radio'} aria-checked={selected} className={`level-card ${selected ? 'active' : ''}`} onClick={onPick}>
      <span className="level-label">{name}</span>
      {typicalOf && <span className="level-desc fit">Fréquent en {typicalOf}</span>}
      {grape && <span className="level-desc">{STYLE_LABELS[grape.style]} · {grape.aromas.slice(0, 2).join(', ').toLowerCase()}</span>}
      {fit?.fits.length > 0 && <span className="level-desc fit"><Check size={14} /> Colle avec tes notes : {fit.fits.join(', ')}</span>}
      {fit?.gaps.length > 0 && <span className="level-desc">S'en écarte : {fit.gaps.join(', ')}</span>}
    </button>
  )
}

// `grapeOptions` : propositions de l'invitation (à plusieurs), sinon null (solo)
// `knownClimate` : { value, from } quand l'origine choisie donne le climat — la 1ʳᵉ marche saute
// `typical` : { place, grapes } — cépages typiques de l'origine choisie, remontés en tête en solo
// `moreOptions` : à plusieurs, la seconde série de l'hôte, montrée après un premier choix (assemblage)
export function GuidedGrape({ reasoning, grapeOptions, moreOptions = null, fallbackGrapes, value, onChange, knownClimate = null, typical = null }) {
  const set = (patch) => onChange(prev => ({ ...prev, ...patch }))
  const [showAll, setShowAll] = useState(false)
  const { noted, climate, styles, candidates, color } = reasoning
  const styleOptions = Object.entries(STYLE_LABELS).filter(([key]) => key.startsWith(color)).map(([key, label]) => ({ value: key, label }))
  const chosen = value.grapes ?? []
  const picked = chosen[0] ?? null

  // À plusieurs : les propositions de l'hôte. En solo : les cépages les plus compatibles, puis tous.
  const solo = !grapeOptions
  const isTypical = (name) => !!typical?.grapes.some(g => g.toLowerCase() === name.toLowerCase())
  // Classement du moteur de pistes : notes, fréquence du cépage, et sa part dans la région choisie
  const suggested = candidates.slice(0, SOLO_CHOICES + (typical ? 1 : 0)).map(c => c.grape.name)
  const names = !solo ? [...new Set([...grapeOptions, ...(chosen.length && moreOptions ? moreOptions : [])])]
    : showAll || !suggested.length ? [...new Set([...suggested, ...fallbackGrapes])]
    : [...new Set([...suggested, ...chosen])]

  return (
    <>
      {noted.length > 0
        ? <p className="banner">Tu as noté {listInWords(noted)}. On part de là, en trois questions.</p>
        : <p className="banner">Tu n'as pas encore noté grand-chose aux étapes précédentes : reviens-y si tu veux que l'app t'aide à raisonner.</p>}

      {knownClimate ? (
        // Le climat est déjà affiché comme déduit de l'origine : on ne le redit que si les notes s'en écartent
        climate && climate.value !== knownClimate.value && (
          <Insight>Tes notes penchaient vers un climat {climate.label}, alors que {knownClimate.from} est plutôt {CLIMATE_OPTIONS.find(c => c.value === knownClimate.value)?.label.toLowerCase()} : un vin peut s'écarter de sa région.</Insight>
        )
      ) : (
        <Field label="1 · Un climat frais ou chaud ?" optional hintOpen
          hint="Au frais, le raisin mûrit lentement : le vin est léger et fait saliver. Au soleil, il est plus ample, plus rond, plus chaleureux.">
          {climate && <Insight>Tes notes penchent vers un climat {climate.label} ({listInWords(climate.reasons)}).</Insight>}
          <ChipGroup options={CLIMATE_OPTIONS} value={value.climate} onChange={v => set({ climate: v, deduced: (value.deduced ?? []).filter(d => d !== 'climate') })} />
        </Field>
      )}

      <Field label={`${knownClimate ? 1 : 2} · Quel style de vin ?`} optional hintOpen hint="Oublie les noms : comment décrirais-tu ce vin à un ami ?">
        {styles.length > 0 && <Insight>Tes notes font penser à un vin {listInWords(styles.map(s => STYLE_LABELS[s].toLowerCase()))}.</Insight>}
        <ChipGroup options={styleOptions} value={value.styleGuess ?? null} onChange={v => set({ styleGuess: v })} />
      </Field>

      <Field label={`${knownClimate ? 2 : 3} · Quel cépage ?`} optional hintOpen
        hint={solo
          ? typical
            ? `Le cépage est la variété de raisin. Classés d'après tes notes (robe, bouche, arômes) et ce qu'on trouve en ${typical.place}.`
            : 'Le cépage est la variété de raisin. Voici ceux qui collent le mieux avec ce que tu as noté.'
          : 'Le cépage est la variété de raisin. Une seule proposition est la bonne : regarde laquelle colle le mieux avec ce que tu as noté.'}>
        {reasoning.point && (
          <>
            <Insight>Voici où tes notes te placent. Les cépages proches de toi sont de bonnes pistes{solo ? ' : touche-en un sur la carte pour le choisir' : ''}.</Insight>
            <FlavorMap color={color} you={reasoning.point} near={names}
              onPick={solo ? (name) => { if (!chosen.includes(name)) set({ grapes: toggleGrape(chosen, name, true) }) } : undefined} />
          </>
        )}
        <p className="muted left">{solo || !moreOptions
          ? 'Plusieurs choix possibles : beaucoup de vins sont des assemblages.'
          : 'Commence par le cépage principal ; si tu penses à un assemblage, d\'autres propositions apparaissent.'}</p>
        <div className="level-list" role="group" aria-label="Cépage">
          {names.map(name => (
            <GrapeChoice
              key={name}
              multi
              name={name}
              fit={reasoning.fitOf(name)}
              typicalOf={solo && isTypical(name) ? typical.place : null}
              selected={chosen.includes(name)}
              // Toujours plusieurs cépages possibles : beaucoup de vins sont des assemblages
              onPick={() => set({ grapes: toggleGrape(chosen, name, true) })}
            />
          ))}
        </div>
        {solo && !showAll && suggested.length > 0 && (
          <button type="button" className="link-btn" onClick={() => setShowAll(true)}>Voir d'autres cépages</button>
        )}
      </Field>
    </>
  )
}

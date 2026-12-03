// Choix du niveau de dégustateur — adapte le formulaire, ne juge pas.
// Une échelle ordonnée (de Débutant à Expert) : un contrôle segmenté, puis ce que le niveau choisi change.
import { LEVELS } from '../data/levels'

export default function LevelPicker({ value, onChange }) {
  const chosen = LEVELS.find(l => l.value === value) ?? LEVELS[0]
  return (
    <div className="level-picker">
      <p className="level-picker-title" id="level-title">Ton niveau</p>
      <div className="level-seg" role="radiogroup" aria-labelledby="level-title">
        {LEVELS.map(level => (
          <button type="button" key={level.value} role="radio" aria-checked={value === level.value}
            className={value === level.value ? 'on' : ''} onClick={() => onChange(level.value)}>
            {level.label}
          </button>
        ))}
      </div>
      <p className="level-picker-desc" aria-live="polite">{chosen.description}</p>
    </div>
  )
}

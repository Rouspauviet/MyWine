// Dessins de l'accueil (décision 2026-12-09-explorer-ce-que-tu-degustes) : l'étiquette de vin gardée (me souvenir).
// La bouteille masquée a disparu avec la révélation en énigme (décision 2026-12-10-la-page-du-verre).
// Couleurs : jetons de tokens.css, appliqués par les classes de app.css.

// Petit château gravé au trait : deux tours, un corps de logis, une porte, deux arbres
function Chateau() {
  return (
    <svg className="label-vignette" viewBox="0 0 74 34" aria-hidden="true">
      <g className="lv-ink">
        <path d="M3 32h68M22 32V17h30v15M20 17l17-7 17 7M34 10V6h6v4M37 6V3M12 32V14h10v18M52 32V14h10v18" />
        <path d="M11 14l6-8 6 8M51 14l6-8 6 8M17 6V4M57 6V4M33 32v-7a4 4 0 0 1 8 0v7" />
        <path d="M26 21h3v4h-3zM45 21h3v4h-3zM15 19h4v4h-4zM55 19h4v4h-4z" />
      </g>
      <path className="lv-red" d="M5 32c0-5 2-8 4-8s3 4 3 8M62 32c0-5 2-8 4-8s3 4 3 8" />
    </svg>
  )
}

function Ornament({ side }) {
  return (
    <svg className={`label-orn ${side}`} viewBox="0 0 34 8" aria-hidden="true">
      <path className="lo-line" d="M2 4h10M22 4h10" />
      <path className="lo-dot" d="M17 1l3 3-3 3-3-3z" />
    </svg>
  )
}

// L'étiquette : numéro du prochain vin du journal, vignette, grand nom, ligne rouge
export function WineLabel({ number, title, line }) {
  return (
    <span className="wine-label">
      <Ornament side="top" />
      <Ornament side="bottom" />
      <span className="wl-number">N° {number}</span>
      <Chateau />
      <span className="wl-title">{title}</span>
      <span className="wl-line">{line}</span>
    </span>
  )
}

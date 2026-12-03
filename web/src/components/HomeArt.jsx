// Dessins de l'accueil (décision 2026-12-09-explorer-ce-que-tu-degustes) : la bouteille dont l'étiquette est masquée
// par des bandes de papier (déguster à l'aveugle) et l'étiquette de vin gardée (me souvenir).
// Couleurs : jetons de tokens.css, appliqués par les classes de app.css.

export function MaskedBottle() {
  return (
    <svg className="home-bottle" viewBox="0 0 100 300" aria-hidden="true">
      <path className="hb-glass" d="M40 0h20v62c0 22 26 32 26 64v174H14V126c0-32 26-42 26-64z" />
      <path className="hb-neck" d="M40 0h20v14H40z" />
      <rect className="hb-label" x="22" y="160" width="56" height="84" />
      <rect className="hb-frame" x="25" y="163" width="50" height="78" />
      <path className="hb-text" d="M34 214h32M30 200h40" />
      <path className="hb-tape" d="M8 186 92 172 96 196 12 210z" />
      <path className="hb-tape-edge" d="M8 186 92 172" />
      <path className="hb-tape" d="M14 222 90 230 88 246 12 238z" />
    </svg>
  )
}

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

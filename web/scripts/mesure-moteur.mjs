// Mesure du moteur de pistes (mode projet, jamais chargé dans l'app) — chantier « modèle probabiliste ».
// Rejoue les vins de référence (knowledge/tests/references/) avec différents réglages du moteur (PARAMS)
// et dit, pour chaque tâche, si la bonne réponse sort en tête, et surtout si les probabilités affichées
// (« piste forte », « piste possible ») sont honnêtes.
//
// Usage : npm run mesure:moteur            (V0 + recherche des réglages + validation croisée)
//         npm run mesure:moteur -- --vite  (seulement V0, les réglages de l'app)
//
// Méthode (docs/decisions/2026-12-04-moteur-mesure-et-vagues.md) :
//   - les cas de knowledge/tests/cas.yaml ne servent pas : ils ont été ajustés pour passer, ils sont biaisés ;
//   - la probabilité de la bonne réponse est calculée sur TOUTES les pistes (pas sur les premières) ;
//   - les réglages sont choisis sur des régions et jugés sur d'autres (validation croisée par lieu d'origine),
//     pour ne pas récompenser un réglage qui colle à une région ; l'incertitude vient d'un bootstrap par lieu.
import { readFileSync, readdirSync } from 'node:fs'
import YAML from 'yaml'

const { observableOf, optionOf, WINE_COLORS } = await import('../src/data/vocabulary.js')
const { BEGINNER_FIELDS } = await import('../src/data/formulaire.js')
const engine = await import('../src/utils/engine.js')
const { appellationNamed, grapeNamed } = await import('../src/data/knowledgeBase.js')
const { PARAMS, resetEngine } = engine

const DIR = new URL('../knowledge/tests/references/', import.meta.url)
const norm = (v) => String(v ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
const EPS = 1e-4   // probabilité plancher d'une bonne réponse absente des pistes (log-loss bornée)

// ── Les vins de référence → des fiches, comme si le dégustateur avait rempli le formulaire ──
function recordOf(notes, keep = null) {
  const color = notes?.type
  if (!WINE_COLORS.includes(color)) return null
  const record = { wineType: color, perception: {}, structure: { v: 2, data: {} } }
  for (const [cle, written] of Object.entries(notes)) {
    if (cle === 'type' || (keep && !keep.includes(cle))) continue
    const field = observableOf(color, cle)
    if (!field) return null
    const values = (Array.isArray(written) ? written : [written]).map(v => optionOf(field, v))
    if (values.some(v => !v)) return null
    const stored = field.multi ? values.map(v => field.where[0] === 'perception' ? v.label : v.value) : (field.where[0] === 'perception' ? [values[0].label] : values[0].value)
    if (field.where[0] === 'perception') record.perception[field.where[1]] = stored
    else record.structure.data[field.where[1]] = stored
  }
  return record
}

const wines = []
for (const file of readdirSync(DIR).filter(f => f.endsWith('.yaml')).sort()) {
  for (const v of YAML.parse(readFileSync(new URL(file, DIR), 'utf8')) ?? []) {
    const app = appellationNamed(v.appellation)
    if (!app) continue
    const foreign = norm(app.pays) !== norm('France')
    const place = foreign ? app.pays : app.region
    const full = recordOf(v.notes)
    if (!place || !full) continue
    wines.push({ name: v.vin, app: app.nom, place, foreign, color: full.wineType, full, beginner: recordOf(v.notes, BEGINNER_FIELDS[full.wineType]),
      grape: v.cepages?.length ? (grapeNamed(v.cepages[0])?.nom ?? v.cepages[0]) : null, sucre: v.notes?.sucrosite ?? null })
  }
}

// ── Les tâches : ce que l'app demande au moteur, niveau par niveau ──
const ALL = 100000
const TASKS = [
  { key: 'debutant', label: 'Débutant · origine (ses champs)', run: (w) => placeRank(w.beginner, w), truth: (w) => w.place },
  { key: 'origine', label: 'Toutes les notes · origine', run: (w) => placeRank(w.full, w), truth: (w) => w.place },
  { key: 'cepage', label: 'Origine choisie · cépage principal', when: (w) => w.grape && ['rouge', 'blanc'].includes(w.color),
    run: (w) => engine.rankGrapes(w.full, { region: w.place, max: ALL }), truth: (w) => w.grape },
  { key: 'appellation', label: 'Origine choisie · appellation', run: (w) => engine.rankAppellations(w.full, { region: w.place, max: ALL }), truth: (w) => w.app },
]
function placeRank(record, w) {
  return w.foreign ? engine.rankCountries(record, { max: ALL }) : engine.rankRegions(record, { max: ALL })
}

// Les scores bruts de toutes les pistes, pour chaque vin et chaque tâche, avec des réglages donnés.
// La température s'applique ensuite (elle ne change que les probabilités, pas l'ordre).
function scoresWith(params) {
  Object.assign(PARAMS, params, { temperature: 1, wholeList: true })
  resetEngine()
  const out = []
  for (const w of wines) {
    for (const t of TASKS) {
      if (t.when && !t.when(w)) continue
      const ranked = t.run(w)
      out.push({ wine: w, task: t.key, place: w.place, truth: norm(t.truth(w)), names: ranked.map(r => norm(r.name)), scores: ranked.map(r => r.score) })
    }
  }
  return out
}

// Pour une ligne et une température : probabilité de la bonne réponse, rang, part de la première piste
function judgeRow(row, T) {
  const best = row.scores[0] ?? 0
  const e = row.scores.map(s => Math.exp((s - best) / T))
  const Z = e.reduce((a, b) => a + b, 0) || 1
  const i = row.names.indexOf(row.truth)
  // ce que l'app affiche aujourd'hui : la part calculée sur les 9 premières pistes seulement (max 3 × 3)
  const shown = e[0] / (e.slice(0, 9).reduce((a, b) => a + b, 0) || 1)
  return { p: i >= 0 ? e[i] / Z : 0, rank: i >= 0 ? i + 1 : Infinity, top: e[0] / Z, shown }
}

function metrics(rows, T) {
  const j = rows.map(r => judgeRow(r, T))
  const n = j.length || 1
  const strong = j.filter(x => x.top >= 0.35)
  const shown = j.filter(x => x.shown >= 0.35)
  // calibration : la confiance de la première piste face à sa justesse, en 5 tranches (ECE)
  const bins = Array.from({ length: 5 }, () => ({ n: 0, conf: 0, ok: 0 }))
  for (const x of j) { const b = bins[Math.min(4, Math.floor(x.top * 5))]; b.n++; b.conf += x.top; b.ok += x.rank === 1 ? 1 : 0 }
  return {
    n: j.length,
    top1: j.filter(x => x.rank === 1).length / n,
    top3: j.filter(x => x.rank <= 3).length / n,
    logloss: j.reduce((s, x) => s - Math.log(Math.max(x.p, EPS)), 0) / n,
    absent: j.filter(x => x.rank === Infinity).length,
    forte: strong.length ? strong.filter(x => x.rank === 1).length / strong.length : null,
    forteN: strong.length,
    shownForte: shown.length ? shown.filter(x => x.rank === 1).length / shown.length : null,
    shownN: shown.length,
    ece: bins.reduce((s, b) => s + (b.n ? Math.abs(b.conf / b.n - b.ok / b.n) * b.n : 0), 0) / n,
  }
}
const lossOf = (rows, T) => rows.reduce((s, r) => s - Math.log(Math.max(judgeRow(r, T).p, EPS)), 0)

const pct = (x) => x == null ? '  —  ' : `${(x * 100).toFixed(0).padStart(3)} %`
function table(title, rowsByTask, T) {
  console.log(`\n${title}`)
  console.log('  tâche                                  n    top1   top3   log-loss   « piste forte » juste   écart de calibration   (affiché aujourd\'hui)')
  for (const t of TASKS) {
    const m = metrics(rowsByTask.filter(r => r.task === t.key), T)
    console.log(`  ${t.label.padEnd(36)} ${String(m.n).padStart(4)}  ${pct(m.top1)}  ${pct(m.top3)}   ${m.logloss.toFixed(2).padStart(6)}     ${pct(m.forte)} (sur ${m.forteN})`.padEnd(100) + `   ${(m.ece * 100).toFixed(0)} pts`.padEnd(24) + `${pct(m.shownForte)} (sur ${m.shownN})`)
  }
}

// ── V0 : les réglages de l'app ──
const DEFAULTS = { ...PARAMS }
const v0 = scoresWith({ base: DEFAULTS.base, clip: DEFAULTS.clip })
console.log(`${wines.length} vins de référence, ${v0.length} questions posées au moteur`)
table('V0 — réglages actuels (base 0,3 · plancher 0,01 · température 1)', v0, 1)
if (process.argv.includes('--v0')) process.exit(0)

// ── Grille : base × plancher (rejoués), température (appliquée après) ──
const BASES = [0.1, 0.2, 0.3, 0.45, 0.6]
const CLIPS = [0.01, 0.03, 0.06]
const TEMPS = [0.6, 0.8, 1, 1.3, 1.7, 2.2, 3]
const grid = []
for (const base of BASES) for (const clip of CLIPS) {
  const rows = scoresWith({ base, clip })
  for (const T of TEMPS) grid.push({ base, clip, T, rows })
}
const best = (rows) => grid.reduce((b, g) => { const l = lossOf(rows(g), g.T); return l < b.l ? { g, l } : b }, { g: null, l: Infinity }).g
const all = best(g => g.rows)
console.log(`\nMeilleurs réglages sur tous les vins : base ${all.base} · plancher ${all.clip} · température ${all.T}`)
table('Avec ces réglages (optimiste : choisis et jugés sur les mêmes vins)', all.rows, all.T)

// ── Validation croisée par lieu : réglages choisis sur 4/5 des lieux, jugés sur le 5e ──
const places = [...new Set(wines.map(w => w.place))].sort()
const foldOf = new Map(places.map((p, i) => [p, i % 5]))
const perRow = []   // pour chaque question : perte V0 et perte avec les réglages choisis sans son lieu
const chosen = []
for (let k = 0; k < 5; k++) {
  const g = best(c => c.rows.filter(r => foldOf.get(r.place) !== k))
  chosen.push(`${g.base}/${g.clip}/${g.T}`)
  g.rows.forEach((r, i) => {
    if (foldOf.get(r.place) !== k) return
    perRow.push({ place: r.place, task: r.task, v0: -Math.log(Math.max(judgeRow(v0[i], 1).p, EPS)), cv: -Math.log(Math.max(judgeRow(r, g.T).p, EPS)) })
  })
}
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / (xs.length || 1)
console.log(`\nValidation croisée par lieu (5 groupes) — réglages choisis : ${chosen.join(' · ')} (base/plancher/température)`)
for (const t of TASKS) {
  const rows = perRow.filter(r => r.task === t.key)
  console.log(`  ${t.label.padEnd(36)} log-loss V0 ${mean(rows.map(r => r.v0)).toFixed(2)} → ${mean(rows.map(r => r.cv)).toFixed(2)}`)
}
// Bootstrap par lieu : on retire des lieux au hasard (avec remise) pour voir si le gain tient
const byPlace = new Map(places.map(p => [p, perRow.filter(r => r.place === p)]))
let seed = 7
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648)
const gains = []
for (let b = 0; b < 1000; b++) {
  const rows = Array.from({ length: places.length }, () => byPlace.get(places[Math.floor(rand() * places.length)])).flat()
  gains.push(mean(rows.map(r => r.v0 - r.cv)))
}
gains.sort((a, b) => a - b)
console.log(`  Gain moyen de log-loss (V0 − réglé) : ${mean(perRow.map(r => r.v0 - r.cv)).toFixed(3)} · intervalle à 95 % : [${gains[25].toFixed(3)} ; ${gains[974].toFixed(3)}]`)
console.log('  (un intervalle qui contient 0 : le gain n\'est pas établi)')

// ── Point 3 : la fiche d'un cépage en crans, en cloche ou en vague (PARAMS.kernel) ──
// Mêmes base, plancher et température qu'en V0 : seule la façon de lire la fiche change.
// Seule la tâche « cépage » dépend directement des fiches ; les autres en dépendent quand une signature manque.
const families = {
  crans: [{ kernel: 'crans' }],
  cloche: [0.7, 1, 1.3, 1.7, 2.2].flatMap(spread => [0.5, 0.6, 0.75].map(peak => ({ kernel: 'cloche', spread, peak }))),
  vagues: [0.45, 0.6, 0.75].map(peak => ({ kernel: 'vagues', peak })),
}
const configs = Object.entries(families).flatMap(([family, list]) => list.map(c => ({ family, c, rows: scoresWith({ ...DEFAULTS, ...c }) })))
Object.assign(PARAMS, DEFAULTS); resetEngine()
const lossFor = (rows, keep) => rows.reduce((s, r) => keep(r) ? s - Math.log(Math.max(judgeRow(r, 1).p, EPS)) : s, 0)
const label = (c) => c.kernel + (c.spread ? ` σ ${c.spread}` : '') + (c.peak ? ` sommet ${c.peak}` : '')
for (const [family] of Object.entries(families)) {
  const fam = configs.filter(x => x.family === family)
  const pick = fam.reduce((b, x) => (lossFor(x.rows, () => true) < lossFor(b.rows, () => true) ? x : b))
  table(`Noyau « ${family} » — meilleur réglage sur tous les vins : ${label(pick.c)}`, pick.rows, 1)
}
// Validation croisée par lieu, noyau et réglage choisis sur 4/5 des lieux
for (const family of ['cloche', 'vagues']) {
  const fam = configs.filter(x => x.family === family)
  const rowsCV = []
  for (let k = 0; k < 5; k++) {
    const train = (r) => foldOf.get(r.place) !== k
    const pick = fam.reduce((b, x) => (lossFor(x.rows, train) < lossFor(b.rows, train) ? x : b))
    pick.rows.forEach((r, i) => { if (!train(r)) rowsCV.push({ place: r.place, task: r.task, v0: -Math.log(Math.max(judgeRow(v0[i], 1).p, EPS)), cv: -Math.log(Math.max(judgeRow(r, 1).p, EPS)) }) })
  }
  console.log(`\nValidation croisée — « ${family} » face aux crans (V0)`)
  for (const t of TASKS) {
    const rows = rowsCV.filter(r => r.task === t.key)
    console.log(`  ${t.label.padEnd(36)} log-loss ${mean(rows.map(r => r.v0)).toFixed(2)} → ${mean(rows.map(r => r.cv)).toFixed(2)}`)
  }
  const grouped = new Map(places.map(p => [p, rowsCV.filter(r => r.place === p)]))
  const boot = []
  for (let b = 0; b < 1000; b++) boot.push(mean(Array.from({ length: places.length }, () => grouped.get(places[Math.floor(rand() * places.length)])).flat().map(r => r.v0 - r.cv)))
  boot.sort((a, b) => a - b)
  const cep = rowsCV.filter(r => r.task === 'cepage')
  const bootC = []
  const groupedC = new Map(places.map(p => [p, cep.filter(r => r.place === p)]))
  for (let b = 0; b < 1000; b++) bootC.push(mean(Array.from({ length: places.length }, () => groupedC.get(places[Math.floor(rand() * places.length)])).flat().map(r => r.v0 - r.cv)))
  bootC.sort((a, b) => a - b)
  console.log(`  Gain moyen (toutes tâches) : ${mean(rowsCV.map(r => r.v0 - r.cv)).toFixed(3)} [${boot[25].toFixed(3)} ; ${boot[974].toFixed(3)}] · tâche cépage : ${mean(cep.map(r => r.v0 - r.cv)).toFixed(3)} [${bootC[25].toFixed(3)} ; ${bootC[974].toFixed(3)}]`)
}

// ── Point 4 : régions, pays et appellations — le débordement d'une signature sur les réponses voisines ──
// Une signature écrit « acidité : souvent vive » ; « fraîche » (un cran plus bas) reçoit souvent × decay.
// C'est la « largeur » des vagues des lieux : petite = signatures tranchées, grande = tolérantes.
{
  const decays = [0.25, 0.35, 0.45, 0.6, 0.75].map(decay => ({ decay, rows: scoresWith({ ...DEFAULTS, decay }) }))
  Object.assign(PARAMS, DEFAULTS); resetEngine()
  console.log('\nDébordement des signatures (V0 : 0,45) — log-loss sur tous les vins')
  for (const d of decays) console.log(`  ${String(d.decay).padEnd(5)} ` + TASKS.map(t => `${t.label.split(' · ')[1]} ${metrics(d.rows.filter(r => r.task === t.key), 1).logloss.toFixed(3)}`).join(' · '))
  const rowsCV = []
  const picks = []
  for (let k = 0; k < 5; k++) {
    const train = (r) => foldOf.get(r.place) !== k
    const pick = decays.reduce((b, x) => (lossFor(x.rows, train) < lossFor(b.rows, train) ? x : b))
    picks.push(pick.decay)
    pick.rows.forEach((r, i) => { if (!train(r)) rowsCV.push({ place: r.place, v0: -Math.log(Math.max(judgeRow(v0[i], 1).p, EPS)), cv: -Math.log(Math.max(judgeRow(r, 1).p, EPS)) }) })
  }
  const grouped = new Map(places.map(p => [p, rowsCV.filter(r => r.place === p)]))
  const boot = []
  for (let b = 0; b < 1000; b++) boot.push(mean(Array.from({ length: places.length }, () => grouped.get(places[Math.floor(rand() * places.length)])).flat().map(r => r.v0 - r.cv)))
  boot.sort((a, b) => a - b)
  console.log(`  Validation croisée — réglages choisis : ${picks.join(' · ')} · gain moyen ${mean(rowsCV.map(r => r.v0 - r.cv)).toFixed(3)} [${boot[25].toFixed(3)} ; ${boot[974].toFixed(3)}]`)
}

// Deux largeurs : lieux (régions, pays) et appellations / cépages
{
  const combos = [0.45, 0.6, 0.75].flatMap(decayPlace => [0.3, 0.35, 0.45].map(decay => ({ decayPlace, decay, rows: scoresWith({ ...DEFAULTS, decayPlace, decay }) })))
  Object.assign(PARAMS, DEFAULTS); resetEngine()
  console.log('\nDeux largeurs (lieux / appellations et cépages) — log-loss sur tous les vins')
  for (const c of combos) console.log(`  ${c.decayPlace} / ${c.decay}   ` + TASKS.map(t => `${t.label.split(' · ')[1]} ${metrics(c.rows.filter(r => r.task === t.key), 1).logloss.toFixed(3)}`).join(' · '))
  const rowsCV = [], picks = []
  for (let k = 0; k < 5; k++) {
    const train = (r) => foldOf.get(r.place) !== k
    const pick = combos.reduce((b, x) => (lossFor(x.rows, train) < lossFor(b.rows, train) ? x : b))
    picks.push(`${pick.decayPlace}/${pick.decay}`)
    pick.rows.forEach((r, i) => { if (!train(r)) rowsCV.push({ place: r.place, task: r.task, v0: -Math.log(Math.max(judgeRow(v0[i], 1).p, EPS)), cv: -Math.log(Math.max(judgeRow(r, 1).p, EPS)) }) })
  }
  const grouped = new Map(places.map(p => [p, rowsCV.filter(r => r.place === p)]))
  const boot = []
  for (let b = 0; b < 1000; b++) boot.push(mean(Array.from({ length: places.length }, () => grouped.get(places[Math.floor(rand() * places.length)])).flat().map(r => r.v0 - r.cv)))
  boot.sort((a, b) => a - b)
  console.log(`  Validation croisée — choisis : ${picks.join(' · ')} · gain moyen ${mean(rowsCV.map(r => r.v0 - r.cv)).toFixed(3)} [${boot[25].toFixed(3)} ; ${boot[974].toFixed(3)}]`)
  for (const t of TASKS) { const rows = rowsCV.filter(r => r.task === t.key); console.log(`    ${t.label.padEnd(36)} ${mean(rows.map(r => r.v0)).toFixed(3)} → ${mean(rows.map(r => r.cv)).toFixed(3)}`) }
}

// Le seul changement retenu à l'essai : des lieux plus tolérants (decayPlace 0,6), le reste comme V0
{
  const rows = scoresWith({ ...DEFAULTS, decayPlace: 0.6 })
  Object.assign(PARAMS, DEFAULTS); resetEngine()
  table('Lieux plus tolérants (decayPlace 0,6), le reste comme V0', rows, 1)
  for (const t of TASKS.filter(t => ['debutant', 'origine'].includes(t.key))) {
    const per = rows.map((r, i) => ({ r, i })).filter(x => x.r.task === t.key)
      .map(({ r, i }) => ({ place: r.place, d: Math.log(Math.max(judgeRow(r, 1).p, EPS)) - Math.log(Math.max(judgeRow(v0[i], 1).p, EPS)) }))
    const grouped = new Map(places.map(p => [p, per.filter(x => x.place === p)]))
    const boot = []
    for (let b = 0; b < 1000; b++) boot.push(mean(Array.from({ length: places.length }, () => grouped.get(places[Math.floor(rand() * places.length)])).flat().map(x => x.d)))
    boot.sort((a, b) => a - b)
    console.log(`  ${t.label} : gain de log-loss ${mean(per.map(x => x.d)).toFixed(3)} [${boot[25].toFixed(3)} ; ${boot[974].toFixed(3)}]`)
  }
}

// ── Cépages en vins doux (PARAMS.sweet) : sur tous les vins, et sur les seuls vins notés moelleux, liquoreux ou doux ──
{
  const sweetWine = (w) => ['Moelleux', 'Liquoreux', 'Doux'].includes(w.sucre)
  const modes = ['non', 'sucre', 'gradue', 'complet'].map(sweet => ({ sweet, rows: scoresWith({ ...DEFAULTS, sweet }) }))   // « non » : le moteur d'avant la décision cépages-doux
  Object.assign(PARAMS, DEFAULTS); resetEngine()
  for (const m of modes) {
    table(`Cépages et sucre : « ${m.sweet} » — tous les vins`, m.rows, 1)
    table(`Cépages et sucre : « ${m.sweet} » — vins doux seulement (${wines.filter(sweetWine).length})`, m.rows.filter(r => sweetWine(r.wine)), 1)
  }
  for (const m of modes.slice(1)) {
    for (const [label, keep] of [['tous les vins', () => true], ['vins doux', (r) => sweetWine(r.wine)]]) {
      const per = m.rows.map((r, i) => ({ r, i })).filter(x => x.r.task === 'cepage' && keep(x.r))
        .map(({ r, i }) => ({ place: r.place, d: Math.log(Math.max(judgeRow(r, 1).p, EPS)) - Math.log(Math.max(judgeRow(modes[0].rows[i], 1).p, EPS)) }))
      const grouped = new Map(places.map(p => [p, per.filter(x => x.place === p)]))
      const boot = []
      for (let b = 0; b < 1000; b++) boot.push(mean(Array.from({ length: places.length }, () => grouped.get(places[Math.floor(rand() * places.length)])).flat().map(x => x.d)))
      boot.sort((a, b) => a - b)
      console.log(`  « ${m.sweet} » face à « non », tâche cépage, ${label} : gain ${mean(per.map(x => x.d)).toFixed(3)} [${boot[25].toFixed(3)} ; ${boot[974].toFixed(3)}]`)
    }
  }
}

// ── Régions et pays : sucre binaire ou gradué (PARAMS.sweetPlace) ──
{
  const sweetWine = (w) => ['Moelleux', 'Liquoreux', 'Doux'].includes(w.sucre)
  const base = scoresWith({ ...DEFAULTS, sweetPlace: 'binaire' })
  const graded = scoresWith({ ...DEFAULTS, sweetPlace: 'gradue' })
  Object.assign(PARAMS, DEFAULTS); resetEngine()
  table('Régions et pays, sucre gradué — vins doux seulement', graded.filter(r => sweetWine(r.wine)), 1)
  for (const task of ['debutant', 'origine', 'appellation']) for (const [label, keep] of [['tous les vins', () => true], ['vins doux', (r) => sweetWine(r.wine)]]) {
    const per = graded.map((r, i) => ({ r, i })).filter(x => x.r.task === task && keep(x.r))
      .map(({ r, i }) => ({ place: r.place, d: Math.log(Math.max(judgeRow(r, 1).p, EPS)) - Math.log(Math.max(judgeRow(base[i], 1).p, EPS)) }))
    const grouped = new Map(places.map(p => [p, per.filter(x => x.place === p)]))
    const boot = []
    for (let b = 0; b < 1000; b++) boot.push(mean(Array.from({ length: places.length }, () => grouped.get(places[Math.floor(rand() * places.length)])).flat().map(x => x.d)))
    boot.sort((a, b) => a - b)
    console.log(`  gradué face à binaire, ${task}, ${label} : gain ${mean(per.map(x => x.d)).toFixed(3)} [${boot[25].toFixed(3)} ; ${boot[974].toFixed(3)}]`)
  }
}

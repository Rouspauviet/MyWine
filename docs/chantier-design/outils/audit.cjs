// Audit design (phase 1) : parcourt les écrans en taille iPhone avec deux journaux fictifs,
// capture chaque écran et mesure ce qui se mesure (contraste, cibles tactiles, tailles de texte, tics visuels).
// Usage : cd web && npm run build && node ../docs/chantier-design/outils/audit.cjs <dossier de sortie>
// Données : personas fictifs (appellations publiques, aucun producteur, aucune donnée d'utilisateur).
const { chromium } = require('playwright')
const { spawn } = require('child_process')
const fs = require('fs')
const path = require('path')
const personas = require('./personas.cjs')

const WEB = path.resolve(__dirname, '../../../web')
const OUT = path.resolve(process.argv[2] || path.join(__dirname, 'sortie'))
fs.mkdirSync(OUT, { recursive: true })
const PORT = 4997
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { cwd: WEB, stdio: 'ignore' })
const B = `http://localhost:${PORT}/`  // vite preview sert à la racine (base: './')

const now = new Date().toISOString()
const real = (type, appellation, region, grapes, vintage = '2020') => ({ type, cuvee: '', producer: '', vignerons: '', vintage, grapes, appellation, region, country: 'France', abv: '', price: '', purchasePlace: '' })
const rec = (id, type, appellation, extra = {}) => ({
  id, mode: 'memory', status: 'done', createdAt: now, updatedAt: now, tastedAt: now.slice(0, 10), level: 'amateur', session: null, step: 5, wineType: type,
  perception: { robe: [], aromaIntensity: 3, aromaFamilies: [], aromaNotes: [], notes: '' }, structure: {},
  hypotheses: { grapes: [], confidence: 3, country: '', region: '', appellation: '', vintage: '', vintageRange: null, producer: '', climate: null, soil: null, styleGuess: null },
  comparison: {}, cluesUsed: 0, reasoningUsed: false,
  style: { category: null, feel: [], overallImpression: '', rating: null, favorite: false, pairings: [], context: '' },
  reality: real(type, appellation, '', []), thumb: null, ...extra })
const hostSession = { role: 'host', id: 'sess-table', hostName: 'Camille', code: 'ABCD', token: 'x', hostNote: '', aiProfile: '' }
const guest = (id, grapes, region, rating, fams) => rec(id, 'rouge', 'Saint-Joseph', {
  mode: 'blind', session: { role: 'guest', id: 'sess-table', hostName: 'Camille', mcq: {}, k: {} },
  structure: { v: 2, data: { taninIntensity: 't4', body: 'ample' } }, perception: { robe: [], aromaIntensity: 3, aromaFamilies: fams, aromaNotes: [], notes: '' },
  hypotheses: { grapes, confidence: 3, country: 'France', region, appellation: '', vintage: '', vintageRange: null, producer: '', climate: null, soil: null, styleGuess: null },
  comparison: { matches: { type: 'exact', grapes: grapes[0] === 'Syrah' ? 'exact' : 'miss', region: region === 'Rhône' ? 'exact' : 'miss' }, insights: [] },
  style: { category: null, feel: [], overallImpression: '', rating, favorite: false, pairings: [], context: '' }, reality: real('rouge', 'Saint-Joseph', 'Rhône', ['Syrah']) })
const EXTRA = [
  rec('d-hote', 'rouge', 'Saint-Joseph', { session: hostSession, reality: real('rouge', 'Saint-Joseph', 'Rhône', ['Syrah']) }),
  guest('d-lea', ['Syrah'], 'Rhône', 5, ['Fruits noirs', 'Épices']),
  guest('d-hugo', ['Merlot'], 'Bordeaux', 4, ['Fruits noirs', 'Boisé']),
  rec('d-aveugle', 'blanc', 'Savennières', { mode: 'blind', structure: { v: 2, data: { texture: 'souple', acidity: 'vive' } },
    hypotheses: { grapes: ['Sauvignon Blanc'], confidence: 3, country: 'France', region: 'Loire', appellation: '', vintage: '', vintageRange: null, producer: '', climate: null, soil: null, styleGuess: null },
    comparison: { matches: { type: 'exact', grapes: 'miss', region: 'exact' }, insights: [] }, style: { category: null, feel: ['frais'], overallImpression: '', rating: 4, favorite: false, pairings: [], context: '' },
    reality: real('blanc', 'Savennières', 'Loire', ['Chenin Blanc'], '2019') }),
  rec('d-memoire', 'rouge', 'Morgon', { tastedAt: '2026-11-20', style: { category: null, feel: ['frais', 'gourmand'], overallImpression: 'Croquant, parfait sur un saucisson à l\'apéro.', rating: 5, favorite: true, pairings: [], context: 'Dîner chez des amis' },
    reality: real('rouge', 'Morgon', 'Beaujolais', ['Gamay'], '2022') }),
]

// ── Mesures faites dans la page ──
function measure() {
  const W = innerWidth
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 } }
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
  const blend = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 })
  const bgOf = (el) => { const layers = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break } } let bg = { r: 255, g: 255, b: 255, a: 1 }; for (const l of layers.reverse()) bg = blend(l, bg); return bg }
  const visible = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05 }
  const label = (el) => (el.getAttribute('aria-label') || el.innerText || el.value || el.placeholder || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 50)
  const texts = []
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const seen = new Set()
  while (walker.nextNode()) {
    const n = walker.currentNode; const t = n.textContent.trim(); if (!t) continue
    const el = n.parentElement; if (!el || seen.has(el) || !visible(el)) continue; seen.add(el)
    const s = getComputedStyle(el); const fg = parse(s.color); if (!fg) continue
    const bg = bgOf(el); const c = blend(fg, bg)
    const L1 = lum(c), L2 = lum(bg); const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)
    const size = parseFloat(s.fontSize); const weight = Number(s.fontWeight) || 400
    const large = size >= 24 || (size >= 18.66 && weight >= 700)
    texts.push({ t: t.slice(0, 60), size, weight, ratio: Math.round(ratio * 100) / 100, need: large ? 3 : 4.5, upper: s.textTransform === 'uppercase', tag: el.tagName.toLowerCase(), cls: el.className && String(el.className).slice(0, 40) })
  }
  const lowContrast = texts.filter(x => x.ratio < x.need)
  const tiny = texts.filter(x => x.size < 12)
  const targets = [...document.querySelectorAll('button, a[href], input:not([type=hidden]), select, textarea, [role=button], [role=slider], [role=radio], [role=checkbox], label[for]')]
    .filter(visible).map(el => { const r = el.getBoundingClientRect(); return { label: label(el), w: Math.round(r.width), h: Math.round(r.height), cls: String(el.className).slice(0, 40) } })
  const smallTargets = targets.filter(x => x.w < 44 || x.h < 44)
  const all = [...document.querySelectorAll('body *')].filter(visible)
  const count = (fn) => { const m = new Map(); all.forEach(e => { const v = fn(getComputedStyle(e), e); if (v) m.set(v, (m.get(v) || 0) + 1) }); return [...m.entries()].sort((a, b) => b[1] - a[1]) }
  const scrollW = Math.max(document.documentElement.scrollWidth, ...all.map(e => e.getBoundingClientRect().right))
  const bodyText = document.body.innerText
  return {
    title: document.title, h1: [...document.querySelectorAll('h1')].map(h => h.innerText.trim()),
    words: bodyText.split(/\s+/).filter(Boolean).length,
    middots: (bodyText.match(/ · /g) || []).length,
    upperTexts: texts.filter(x => x.upper).map(x => x.t),
    fontSizes: count(s => s.fontSize), fontWeights: count(s => s.fontWeight),
    radii: count(s => s.borderTopLeftRadius !== '0px' ? s.borderTopLeftRadius : null),
    shadows: count(s => s.boxShadow !== 'none' ? s.boxShadow : null),
    cards: document.querySelectorAll('.card').length, buttons: targets.length,
    lowContrast, tiny: tiny.map(x => `${x.size}px ${x.t}`), smallTargets,
    horizontalOverflow: scrollW > W + 1 ? Math.round(scrollW - W) : 0,
    images: [...document.images].filter(visible).map(i => ({ src: i.src.slice(-30), alt: i.alt })).filter(i => !i.alt),
  }
}

let n = 0
const results = []
;(async () => {
  for (let i = 0; i < 50; i++) { try { if ((await fetch(B)).ok) break } catch {} await new Promise(r => setTimeout(r, 200)) }
  const br = await chromium.launch()
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true })
  const p = await ctx.newPage()
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
  const seed = async (rows, extra) => p.evaluate(async ([rows, extra]) => {
    const day = (i) => new Date(Date.UTC(2026, 0, 1) + i * 6 * 864e5).toISOString()
    const rs = rows.map(([type, appellation, region, country, grapes, rating, favorite = false, mode = 'memory'], i) => ({
      id: 'p' + i, mode, status: 'done', createdAt: day(i), updatedAt: day(i), tastedAt: day(i).slice(0, 10), level: 'amateur', session: null, wineType: type,
      perception: {}, structure: {}, hypotheses: {}, comparison: mode === 'blind' ? { matches: { type: 'exact', region: i % 2 ? 'exact' : 'close', grapes: i % 3 ? 'miss' : 'exact' } } : {},
      style: { category: null, feel: [], overallImpression: '', rating, favorite, pairings: [], context: '' },
      reality: { type, cuvee: '', producer: '', vignerons: '', vintage: String(2015 + (i % 8)), grapes, appellation, region, country, abv: '', price: '', purchasePlace: '' }, thumb: null }))
    await new Promise((ok, ko) => { const q = indexedDB.open('mywine', 1); q.onsuccess = () => { const tx = q.result.transaction('records', 'readwrite'); const st = tx.objectStore('records'); st.clear(); [...rs, ...extra].forEach(r => st.put(r)); tx.oncomplete = ok; tx.onerror = ko }; q.onerror = ko })
  }, [rows, extra])
  const shot = async (name, parcours) => {
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300)
    const m = await p.evaluate(measure)
    const fold = await p.screenshot({ path: path.join(OUT, `${String(++n).padStart(2, '0')}-${name}.png`) })
    const extra = await p.evaluate(() => Math.max(0, ...[...document.querySelectorAll('*')].filter(e => /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 2).map(e => e.scrollHeight - e.clientHeight)))
    const h = Math.min(844 + extra, 5000)
    if (h > 844) { await p.setViewportSize({ width: 390, height: h }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, `${String(n).padStart(2, '0')}-${name}-entier.png`) }) }
    results.push({ n, name, parcours, url: p.url().replace(B, ''), height: h, screens: Math.round(h / 844 * 10) / 10, ...m })
    console.log(String(n).padStart(2, '0'), name, `${m.words} mots, ${h}px, contraste<${m.lowContrast.length}, cibles<44:${m.smallTargets.length}`)
  }
  const go = async (route) => { await p.setViewportSize({ width: 390, height: 844 }); await p.goto(B + '#' + route); await p.reload(); await p.waitForTimeout(900) }
  const tap = async (loc) => { await loc.first().click().catch(() => {}); await p.waitForTimeout(500) }

  await p.goto(B + '#/'); await p.waitForTimeout(800)
  // États vides
  await seed([], [])
  await go('/'); await shot('accueil-vide', 'Accueil')
  await go('/journal'); await shot('journal-vide', 'Journal')
  await go('/palate'); await shot('palais-vide', 'Mon palais')

  await seed(personas.camille, EXTRA)
  await go('/'); await shot('accueil', 'Accueil')
  await go('/settings'); await shot('reglages', 'Réglages')
  // Mémoire
  await go('/memory/new'); await shot('memoire-rapide', 'Mémoire')
  await tap(p.getByText('Compléter la bouteille')); await shot('memoire-complete', 'Mémoire')
  await go('/memory/new'); await tap(p.getByRole('button', { name: /Enregistrer|Garder/ })); await shot('memoire-enregistrer-vide', 'Mémoire')
  await go('/entry/d-memoire'); await shot('fiche', 'Mémoire')
  await go('/entry/d-memoire/edit'); await shot('fiche-modifier', 'Mémoire')
  await go('/souvenir/d-memoire'); await shot('souvenir', 'Mémoire')
  await go('/journal'); await shot('journal', 'Journal')
  // Aveugle
  await go('/'); await tap(p.getByText('Dégustation à l\'aveugle')); await shot('aveugle-depart', 'Aveugle')
  await tap(p.getByText('Commencer la dégustation')); await shot('aveugle-type', 'Aveugle')
  await tap(p.getByRole('button', { name: /^Rouge$/ })); await tap(p.getByRole('button', { name: /^Continuer$/ }))
  const sw = p.locator('.swatch'); if (await sw.count()) await sw.nth(1).click()
  for (let i = 1; i <= 6; i++) {
    await shot('aveugle-etape-' + i, 'Aveugle')
    const next = p.getByRole('button', { name: /Suivant|Terminer/ })
    if (!(await next.count())) break
    const lab = await next.first().innerText(); await next.first().click(); await p.waitForTimeout(900)
    if (/Terminer/.test(lab)) break
  }
  await shot('aveugle-verite', 'Aveugle')
  await p.evaluate(() => window.history.replaceState({ usr: { reveal: true }, key: 'r', idx: 0 }, '', '#/comparison/d-aveugle'))
  await p.reload(); await p.waitForTimeout(900); await shot('revelation', 'Aveugle')
  for (let i = 0; i < 10; i++) { const b = p.locator('.btn-primary').first(); if (/apprend/.test(await b.innerText().catch(() => 'apprend'))) break; await b.click(); await p.waitForTimeout(200) }
  await p.waitForTimeout(500); await shot('revelation-fin', 'Aveugle')
  await go('/comparison/d-aveugle'); await shot('comparaison', 'Aveugle')
  await go('/grape/Chenin%20Blanc'); await shot('cepage', 'Apprendre')
  await go('/quiz'); await shot('quiz', 'Apprendre')
  // À plusieurs
  await go('/group'); await shot('plusieurs-accueil', 'À plusieurs')
  await go('/host/new'); await shot('hote-nouvelle', 'À plusieurs')
  await go('/join'); await shot('rejoindre-scan', 'À plusieurs')
  await go('/comparison/d-lea'); await tap(p.getByRole('button', { name: /Montrer mon résultat/ })); await shot('invite-resultat', 'À plusieurs')
  await go('/host/d-hote'); await shot('hote-invitation', 'À plusieurs')
  // Mon palais
  await seed(personas.camille, [])
  await go('/palate'); await shot('palais', 'Mon palais')

  fs.writeFileSync(path.join(OUT, 'mesures.json'), JSON.stringify({ date: now, errors: errs, results }, null, 1))
  console.log('erreurs', errs.length, errs.slice(0, 5))
  await br.close(); server.kill()
})().catch(e => { console.error(e); server.kill(); process.exit(1) })

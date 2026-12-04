// Tests d'écrans : parcourt les écrans clés en taille iPhone sur la version construite (npm run build),
// et vérifie qu'ils s'affichent sans erreur et font ce qu'on attend. Usage : npm run test:ecrans
// Les fiches de test sont créées dans un navigateur neuf, jamais chez un utilisateur.
// Il faut Playwright et Chromium : npm i -D playwright && npx playwright install chromium
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

let chromium
try { ({ chromium } = createRequire(import.meta.url)('playwright')) } catch {
  console.log('Playwright est introuvable : npm i -D playwright && npx playwright install chromium')
  process.exit(1)
}
if (!existsSync(new URL('../dist/index.html', import.meta.url))) {
  console.log('Pas de version construite : lance d\'abord npm run build')
  process.exit(1)
}

const PORT = 4179
const BASE = `http://localhost:${PORT}/`
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { cwd: new URL('..', import.meta.url), stdio: 'ignore' })
const results = []
const check = (name, ok, detail = '') => { results.push({ name, ok }); console.log(`${ok ? '✓' : '✗'} ${name}${!ok && detail ? ' — ' + detail : ''}`) }

// Une dégustation à l'aveugle déjà révélée et quelques souvenirs, de types différents
const now = new Date().toISOString()
const record = (id, type, appellation, extra = {}) => ({
  id, mode: 'memory', status: 'done', createdAt: now, updatedAt: now, tastedAt: now.slice(0, 10), level: 'amateur', session: null, step: 5, wineType: type,
  perception: { robe: [], aromaIntensity: 3, aromaFamilies: [], aromaNotes: [], notes: '' }, structure: {},
  hypotheses: { grapes: [], confidence: 3, country: '', region: '', appellation: '', vintage: '', vintageRange: null, producer: '', climate: null, soil: null, styleGuess: null },
  comparison: {}, cluesUsed: 0, reasoningUsed: false,
  style: { category: null, feel: [], overallImpression: '', rating: null, favorite: false, pairings: [], context: '' },
  reality: { type, cuvee: '', producer: 'Domaine de test', vignerons: '', vintage: '2020', grapes: [], appellation, region: '', country: 'France', abv: '', price: '', purchasePlace: '' },
  thumb: null, ...extra,
})
// Un Morgon à l'aveugle sans cépage noté : au Débutant et à l'Amateur, le Gamay sert de repère ; pas à l'Expert
const morgon = (id, level) => record(id, 'rouge', 'Morgon', {
  mode: 'blind', level, structure: { v: 2, data: { taninIntensity: 't3', body: 'moyen' } },
  comparison: { matches: { type: 'exact' }, insights: [] },
  reality: { type: 'rouge', cuvee: '', producer: 'Domaine de test', vignerons: '', vintage: '2020', grapes: [], appellation: 'Morgon', region: 'Beaujolais', country: 'France', abv: '', price: '', purchasePlace: '' },
})
// La table (décision 2026-12-06-la-table) : l'hôte d'un Saint-Joseph, une invitée de cette dégustation, un invité d'une autre
const hostSession = { role: 'host', id: 'sess-table', hostName: 'Camille', code: 'ABCD', token: 'x', hostNote: '', aiProfile: '' }
const guestOf = (id, sessionId) => record(id, 'rouge', 'Saint-Joseph', {
  mode: 'blind', session: { role: 'guest', id: sessionId, hostName: 'Camille', mcq: {}, k: {} },
  structure: { v: 2, data: { taninIntensity: 't4', body: 'ample' } }, perception: { robe: [], aromaIntensity: 3, aromaFamilies: ['Fruits noirs', 'Épices'], aromaNotes: [], notes: '' },
  hypotheses: { grapes: ['Syrah'], confidence: 3, country: 'France', region: 'Rhône', appellation: '', vintage: '', vintageRange: null, producer: '', climate: null, soil: null, styleGuess: null },
  comparison: { matches: { type: 'exact', grapes: 'exact', region: 'exact' }, insights: [] },
  style: { category: null, feel: [], overallImpression: '', rating: 5, favorite: false, pairings: [], context: '' },
  reality: { type: 'rouge', cuvee: '', producer: 'Domaine de test', vignerons: '', vintage: '2020', grapes: ['Syrah'], appellation: 'Saint-Joseph', region: 'Rhône', country: 'France', abv: '', price: '', purchasePlace: '' },
})
const FIXTURES = [
  record('test-hote', 'rouge', 'Saint-Joseph', { session: hostSession, reality: { type: 'rouge', cuvee: '', producer: 'Domaine de test', vignerons: '', vintage: '2020', grapes: ['Syrah'], appellation: 'Saint-Joseph', region: 'Rhône', country: 'France', abv: '', price: '', purchasePlace: '' } }),
  guestOf('test-invitee', 'sess-table'),
  guestOf('test-autre', 'sess-autre'),
  morgon('test-morgon-amateur', 'amateur'),
  morgon('test-morgon-expert', 'expert'),
  record('test-aveugle', 'rouge', 'Saint-Joseph', {
    mode: 'blind', structure: { v: 2, data: { taninIntensity: 't3', body: 'moyen', acidity: 'fraiche' } }, hypotheses: { grapes: ['Grenache'], confidence: 3, country: 'France', region: 'Rhône', appellation: 'Cornas', vintage: '', vintageRange: null, producer: '', climate: null, soil: null, styleGuess: null },
    comparison: { matches: { type: 'exact', grapes: 'exact', region: 'exact' }, insights: [] },
    reality: { type: 'rouge', cuvee: '', producer: 'Domaine de test', vignerons: '', vintage: '2020', grapes: ['Garnacha'], appellation: 'Saint-Joseph', region: 'Rhône', country: 'France', abv: '', price: '', purchasePlace: '' },
  }),
  record('test-blanc', 'blanc', 'Condrieu'),
  // un blanc à l'aveugle : le profil se compare à l'appellation (décision 2026-12-04-profil-continu)
  record('test-aveugle-blanc', 'blanc', 'Savennières', {
    mode: 'blind', structure: { v: 2, data: { texture: 'souple', acidity: 'vive' } },
    hypotheses: { grapes: ['Sauvignon Blanc'], confidence: 3, country: 'France', region: '', appellation: '', vintage: '', vintageRange: null, producer: '', climate: null, soil: null, styleGuess: null },
    comparison: { matches: { type: 'exact', grapes: 'miss', region: 'exact' }, insights: [] },
    reality: { type: 'blanc', cuvee: '', producer: 'Domaine de test', vignerons: '', vintage: '2020', grapes: ['Chenin'], appellation: 'Savennières', region: 'Loire', country: 'France', abv: '', price: '', purchasePlace: '' },
  }),
  record('test-rose', 'rose', 'Tavel', { reality: { type: 'rose', cuvee: '', producer: 'Domaine de test', vignerons: '', vintage: '2020', grapes: ['Grenache'], appellation: 'Tavel', region: 'Rhône', country: 'France', abv: '', price: '', purchasePlace: '' } }),
  // un rosé à l'aveugle : profil comparé en vagues (corps, vivacité) — décision profil-roses-bulles
  record('test-aveugle-rose', 'rose', 'Tavel', {
    mode: 'blind', structure: { v: 2, data: { body: 'moyen', vivacity: 'fraiche' } },
    comparison: { matches: { type: 'exact', grapes: 'exact', region: 'exact' }, insights: [] },
    reality: { type: 'rose', cuvee: '', producer: 'Domaine de test', vignerons: '', vintage: '2023', grapes: ['Grenache'], appellation: 'Tavel', region: 'Rhône', country: 'France', abv: '', price: '', purchasePlace: '' },
  }),
  // deux autres blancs à l'aveugle, perçus au cœur : avec le premier, trois dégustations et aucun penchant net
  ...['2', '3'].map(n => record(`test-aveugle-blanc-${n}`, 'blanc', 'Savennières', {
    mode: 'blind', structure: { v: 2, data: { texture: 'onctueuse', acidity: 'vive' } },
    perception: { robe: ['Jaune pâle'], aromaIntensity: 3, aromaFamilies: ['Fruits blancs', n === '2' ? 'Floral' : 'Minéral'], aromaNotes: [], notes: '' },
    comparison: { matches: { type: 'exact', grapes: 'exact', region: 'exact' }, insights: [] },
    reality: { type: 'blanc', cuvee: '', producer: 'Domaine de test', vignerons: '', vintage: '2020', grapes: ['Chenin Blanc'], appellation: 'Savennières', region: 'Loire', country: 'France', abv: '', price: '', purchasePlace: '' },
  })),
]

async function main() {
  // le serveur répond ?
  for (let i = 0; i < 50; i++) { try { if ((await fetch(BASE)).ok) break } catch { /* pas encore */ } await new Promise(r => setTimeout(r, 200)) }
  const browser = await chromium.launch()
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  // une adresse qui ne diffère que par le # ne recharge pas la page : on recharge pour relire la base
  const go = async (route) => { await page.goto(BASE + '#' + route); await page.reload(); await page.waitForTimeout(700) }
  const text = () => page.innerText('body')

  // Accueil et journal vide
  await go('/')
  check('Accueil : deux choix en verbes, journal et palais', /à l'aveugle/.test(await text()) && /Me souvenir/.test(await text()) && /Journal/.test(await text()) && /Mon palais/.test(await text()))
  check('Accueil : sans nom d\'app ni phrase de présentation', !/MyWine|Goûte, mémorise/.test(await text()))
  check('Accueil : l\'étiquette porte le numéro du prochain vin', /N° 1\b/.test(await text()))
  check('Accueil : les deux choix tiennent dans l\'écran', await page.evaluate(() => [...document.querySelectorAll('.home-field')].every(el => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.height >= 120 })))
  await go('/journal')
  check('Journal vide : une invitation à agir (déguster, se souvenir)', /Ton journal commence au premier vin/.test(await text()) && await page.locator('.empty-actions button').count() === 2)

  // Les fiches de test
  await page.evaluate(async (records) => {
    await new Promise((ok, ko) => {
      const q = indexedDB.open('mywine', 1)
      q.onsuccess = () => { const tx = q.result.transaction('records', 'readwrite'); records.forEach(r => tx.objectStore('records').put(r)); tx.oncomplete = ok; tx.onerror = ko }
      q.onerror = ko
    })
  }, FIXTURES)
  await go('/journal')
  check('Journal : la carte de tes vins en haut, un point par région', await page.locator('.journal-field svg.map').count() === 1 && /dans \d+ régions? de France|Chaque vin y posera son point/.test(await text()))
  check('Journal : chaque vin a son numéro, comme une étiquette', await page.locator('.record-row .record-no').count() === FIXTURES.length && /N° 1\b/.test(await text()))

  // Mémoriser un vin, rapide (décision 2026-12-06-memoire-rapide) : tient sans défiler, un nom suffit
  await go('/memory/new')
  check('Mémoire rapide : l\'écran tient sans défiler', await page.evaluate(() => {
    const more = [...document.querySelectorAll('button')].find(b => b.innerText === 'Plus de détails')
    const footer = document.querySelector('.btn-primary')
    return !!more && more.getBoundingClientRect().bottom <= footer.getBoundingClientRect().top
  }))
  await page.locator('input[placeholder*="Domaine, cuvée"]').fill('Domaine des Tests'); await page.waitForTimeout(200)
  await page.getByRole('button', { name: /Ajouter au journal/ }).click(); await page.waitForTimeout(700)
  check('Mémoire rapide : un nom de domaine suffit, rangé au producteur', /Producteur\s*Domaine des Tests/.test(await text()))
  await page.getByRole('button', { name: 'Modifier' }).click(); await page.waitForTimeout(600)
  check('Modifier une fiche : tout le formulaire est déplié', /Millésime/.test(await text()) && /Accords mets/.test(await text()))
  await go('/memory/new')
  await page.locator('input[placeholder*="Domaine, cuvée"]').fill('morgon'); await page.waitForTimeout(200)
  await page.getByRole('button', { name: /Ajouter au journal/ }).click(); await page.waitForTimeout(700)
  check('Mémoire rapide : « morgon » devient l\'appellation Morgon (Beaujolais)', /Appellation\s*Morgon/.test(await text()) && /Beaujolais/.test(await text()))

  // Mémoire : l'appellation se retrouve quelle que soit l'écriture
  await go('/memory/new')
  await page.getByRole('button', { name: 'Compléter la bouteille' }).click(); await page.waitForTimeout(200)
  const appInput = page.locator('input[placeholder*="Pommard"]')
  await appInput.fill('cotes du rhone'); await page.waitForTimeout(300)
  check('Mémoire : « cotes du rhone » trouve Côtes du Rhône', /Côtes du Rhône/.test(await text()))
  await appInput.fill('Vin de Fr'); await page.waitForTimeout(300)
  check('Mémoire : Vin de France hors appellation', /hors appellation/.test(await text()))

  // Dégustation à l'aveugle : une seule robe à la fois
  await go('/')
  await page.getByText('à l\'aveugle').first().click(); await page.waitForTimeout(700)
  await page.getByText('Commencer la dégustation').click(); await page.waitForTimeout(600)
  await page.getByRole('button', { name: /^Rouge$/ }).first().click(); await page.waitForTimeout(200)
  await page.getByRole('button', { name: /^Continuer$/ }).first().click(); await page.waitForTimeout(600)
  const swatches = page.locator('.swatch')
  if (await swatches.count() >= 2) {
    await swatches.nth(0).click(); await swatches.nth(1).click(); await page.waitForTimeout(200)
    check('Dégustation : une seule robe choisie à la fois', await page.locator('.swatch.active').count() === 1)
  } else check('Dégustation : nuancier de robe affiché', false, 'pas de nuancier trouvé')
  // La page du verre (décision 2026-12-10-la-page-du-verre) : une question à la fois, chaque réponse sur ta page
  check('Page du verre : la robe choisie se pose sur ta page', await page.locator('.glass-page .swatch-color').count() === 1)
  const titles = []
  for (let i = 0; i < 12; i++) {
    const title = await page.locator('.ask-title').innerText().catch(() => null)
    if (!title) break
    titles.push(title)
    if (/Préciser/.test(title)) check('Bouche d\'un rouge : chaleur, puis sucrosité, dans « préciser »', /Chaleur \(alcool\)[\s\S]*Sucrosité/.test(await page.locator('.glass-ask').innerText()))
    if (/Où est-il/.test(title)) check('Bouche : la carte invite à poser son point', /Touche la carte là où tu le sens/.test(await page.locator('.glass-ask').innerText()))
    await page.locator('.footer .btn-primary').click(); await page.waitForTimeout(300)
  }
  check('Page du verre : regarder, sentir, puis les tanins, ton point, préciser, la longueur en dernier',
    titles.join('|').includes('Regarde la robe') && /Tanins\|Où est-il, en bouche \?\|Préciser, si tu veux\|Combien de temps il reste \?$/.test(titles.join('|')), titles.join(' / '))

  await page.evaluate(async (rec) => {
    await new Promise((ok, ko) => {
      const q = indexedDB.open('mywine', 1)
      q.onsuccess = () => { const tx = q.result.transaction('records', 'readwrite'); tx.objectStore('records').put(rec); tx.oncomplete = ok; tx.onerror = ko }
      q.onerror = ko
    })
  }, { ...FIXTURES[0], id: 'test-en-cours', mode: 'blind', status: 'draft', step: 2, session: null, level: 'amateur', wineType: 'rouge',
       structure: { v: 2, wineType: 'rouge', data: { taninIntensity: 't2', body: 'leger', acidity: 'fraiche' } } })
  const toMap = async () => { for (let i = 0; i < 4 && !/Où est-il/.test(await page.locator('.ask-title').innerText().catch(() => '')); i++) { await page.locator('.footer .btn-primary').click(); await page.waitForTimeout(300) } }
  await go('/tasting/test-en-cours'); await toMap()
  const where = await text()
  check('Bouche : ton point sur la carte, deux cépages proches nommés, rien de la bouteille',
    /Proche de/.test(where) && await page.locator('.ask-map svg.flavor .flavor-you').count() === 1 && !/Saint-Joseph|Domaine de test/.test(where))
  // On glisse son point vers « puissant » et « vif » : le corps et l'acidité notés suivent
  const box = await page.locator('.ask-map svg.flavor').boundingBox()
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.7); await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.85, box.y + box.height * 0.2, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(600)
  const moved = await page.evaluate(() => new Promise(ok => { const q = indexedDB.open('mywine', 1); q.onsuccess = () => { q.result.transaction('records').objectStore('records').get('test-en-cours').onsuccess = (e) => ok(e.target.result.structure.data) } }))
  check('Bouche : glisser son point note un corps plus ample et une acidité plus vive', moved.body !== 'leger' && moved.acidity === 'vive', JSON.stringify(moved))
  // Confirmé : la carte et son point, sans cépages proches (aucun indice) ; Expert : pas de carte, les jauges
  for (const [level, expected] of [['confirme', true], ['expert', false]]) {
    await page.evaluate(async (lv) => new Promise((ok) => { const q = indexedDB.open('mywine', 1); q.onsuccess = () => { const st = q.result.transaction('records', 'readwrite').objectStore('records'); st.get('test-en-cours').onsuccess = (e) => { st.put({ ...e.target.result, level: lv }).onsuccess = ok } } }), level)
    await go('/home'); await go('/tasting/test-en-cours'); await toMap()
    const shown = await page.locator('.ask-map svg.flavor .flavor-you').count() === 1
    check(`Bouche (${level}) : ${expected ? 'la carte sans cépages proches' : 'pas de carte, les jauges'}`, expected ? shown && !/Proche de/.test(await text()) : !shown)
  }
  await page.evaluate(() => new Promise(ok => { const q = indexedDB.open('mywine', 1); q.onsuccess = () => { const tx = q.result.transaction('records', 'readwrite'); tx.objectStore('records').delete('test-en-cours'); tx.oncomplete = ok } }))

  // Révélation : toi sur la carte dès le départ, le vrai cépage s'y allume une fois révélé ; Grenache / Garnacha compte comme juste
  await page.evaluate(() => window.history.replaceState({ usr: { reveal: true }, key: 'test', idx: 0 }, '', '#/comparison/test-aveugle'))
  await page.reload(); await page.waitForTimeout(800)
  // Décision 2026-12-10-la-page-du-verre : une énigme ; rien de réel dans la page avant son indice
  check('Révélation : une énigme, rien de réel avant le premier indice', await page.locator('.eg-page').count() === 1 && !/Saint-Joseph|Syrah|Garnacha|Domaine de test/.test(await text()))
  await page.locator('.eg-page').click(); await page.waitForTimeout(300)
  check('Révélation : un toucher écrit le premier indice (le pays), pas le nom', /Je viens de France/.test(await text()) && !/Saint-Joseph/.test(await text()))
  for (let i = 0; i < 12; i++) {
    const button = page.locator('.btn-primary').first()
    if (/apprend/.test(await button.innerText())) break
    await button.click(); await page.waitForTimeout(150)
  }
  check('Révélation : l\'énigme finit par le nom, avec ce que tu pensais', (await page.locator('.eg-clue.name').count()) === 1 && /Saint-Joseph/.test(await text()) && /Tu pensais/.test(await text()))
  await page.locator('.btn-primary').first().click(); await page.waitForTimeout(600)
  check('Comparaison : Grenache face à Garnacha compte juste', /Garnacha[\s\S]{0,40}|Juste/.test(await text()) && !(await text()).includes('Cépage(s)\nGrenache\nÀ revoir'))

  // Profil en vagues et carte des saveurs : la référence est l'appellation, les noms restent dans le cadre
  const mapFits = async () => page.evaluate(() => [...document.querySelectorAll('svg.flavor')].every(svg => {
    const frame = svg.getBoundingClientRect()
    const boxes = [...svg.querySelectorAll('.flavor-name')].map(t => t.getBoundingClientRect())
    const inside = boxes.every(b => b.left >= frame.left - 1 && b.right <= frame.right + 1 && b.top >= frame.top - 1 && b.bottom <= frame.bottom + 1)
    const apart = boxes.every((a, i) => boxes.slice(i + 1).every(b => a.right <= b.left || b.right <= a.left || a.bottom <= b.top + 2 || b.bottom <= a.top + 2))
    return boxes.length > 0 && inside && apart
  }))
  await go('/comparison/test-aveugle-blanc')
  check('Profil : une vague par axe, comparée à l\'appellation', await page.locator('.track-wave').count() === 2 && /plupart des Savennières/.test(await text()))
  check('Carte des saveurs (révélation) : noms dans le cadre, sans chevauchement', await page.locator('svg.flavor').count() > 0 && await mapFits())
  check('Carte des saveurs (révélation) : tache dorée du vrai cépage, ta piste en pointillé, tout est nommé',
    await page.locator('svg.flavor.type-blanc .zone-real').count() === 1 && await page.locator('svg.flavor .zone-guess').count() === 1
      && /Chenin Blanc/.test(await page.locator('svg.flavor').innerHTML()) && /Sauvignon Blanc/.test(await page.locator('svg.flavor').innerHTML()))
  await go('/entry/test-rose')
  await go('/comparison/test-rose')
  check('Carte des saveurs : un rosé a sa carte, raisins noirs et blancs', await page.locator('svg.flavor.type-rose .zone-real').count() === 1)
  await go('/grape/Chenin Blanc')
  check('Carte des saveurs (cépage et voisins) : noms dans le cadre, sans chevauchement', await mapFits())

  await go('/comparison/test-aveugle-rose')
  check('Profil d\'un rosé : vagues de corps et de vivacité', await page.locator('.track-wave').count() === 2 && /vivacité/i.test(await text()) && /rosés de Grenache|Tavel/.test(await text()))

  // Comparaison : le tableau d'abord (décision 2026-12-10-couleur-rare), puis la carte et la leçon de goût ;
  // le cépage d'une appellation à cépage unique, au Débutant et à l'Amateur
  await go('/comparison/test-morgon-amateur')
  const order = await page.evaluate(() => [...document.querySelectorAll('.sheet-title, .card-title, .card h2, .card h3')].map(e => e.innerText).join('|'))
  const t = await text()
  check('Comparaison : ta page face au vin, puis le tableau, puis la carte', t.search(/Ta page face au vin/) >= 0 && t.search(/Ta page face au vin/) < t.search(/Mes hypothèses/i) && t.search(/Mes hypothèses/i) < t.search(/Sur la carte des saveurs/i), order)
  check('Ta page face au vin : chaque mot suivi de sa tendance', await page.locator('.face-row').count() > 0 && /comme la plupart|que la plupart|que d'habitude|typique du cépage/.test(t))
  check('Comparaison : une action, des liens (plus cinq boutons)', await page.locator('.footer .btn').count() === 1, String(await page.locator('.footer .btn').count()))
  check('Comparaison (Amateur) : Morgon sans cépage noté → repère Gamay', /se fait presque toujours avec le Gamay/.test(await text()) && /Gamay/.test(await page.locator('svg.flavor').innerHTML()))
  await go('/comparison/test-morgon-expert')
  check('Comparaison (Expert) : pas de cépage déduit', !/se fait presque toujours/.test(await text()) && await page.locator('svg.flavor').count() === 0)

  // La table : l'invitée envoie son résultat, l'hôte le colle ; un résultat d'une autre dégustation est refusé
  await page.evaluate(() => { window.__sent = []; Object.defineProperty(navigator, 'share', { value: async (d) => { window.__sent.push(d.url) }, configurable: true }) })
  const linkOf = async (id) => {
    await go('/comparison/' + id)
    await page.evaluate(() => { window.__sent = []; Object.defineProperty(navigator, 'share', { value: async (d) => { window.__sent.push(d.url) }, configurable: true }) })
    await page.getByRole('button', { name: /Montrer mon résultat/ }).click(); await page.waitForTimeout(300)
    await page.locator('#guest-name').fill('Léa')
    await page.getByRole('button', { name: /Envoyer le lien/ }).click(); await page.waitForTimeout(300)
    return page.evaluate(() => window.__sent[0])
  }
  const mine = await linkOf('test-invitee')
  const other = await linkOf('test-autre')
  check('La table : l\'invitée a un QR code et un lien de résultat', /#\/table\//.test(mine ?? '') && await page.locator('img.qr').count() === 1)
  await go('/host/test-hote')
  const paste = async (link) => {
    await page.getByRole('button', { name: /Scanner/ }).click(); await page.waitForTimeout(300)
    await page.locator('input[aria-label="Lien d\'un résultat"]').fill(link)
    await page.getByRole('button', { name: /Ajouter ce résultat/ }).click(); await page.waitForTimeout(600)
  }
  await paste(other)
  check('La table : un résultat d\'une autre dégustation est refusé', /autre dégustation/.test(await text()))
  await page.getByRole('button', { name: 'Arrêter' }).click()
  await paste(mine)
  const recap = await text()
  check('La table : le récapitulatif réunit l\'invitée — perception, pistes comptées, bonne réponse', /Résultat de Léa ajouté/.test(recap) && /À table : Léa/.test(recap) && /Ce que la table a perçu/.test(recap) && /Les cépages proposés/.test(recap) && /1 sur 1 a aimé/.test(recap))
  // Page du verre, lot 4 : à plusieurs, l'énigme et la page de l'invitée ne lisent que sa fiche ; sa page passe avant la table
  await page.evaluate(() => window.history.replaceState({ usr: { reveal: true }, key: 'inv', idx: 0 }, '', '#/comparison/test-invitee'))
  await page.reload(); await page.waitForTimeout(800)
  await page.getByRole('button', { name: 'Tout voir' }).click(); await page.waitForTimeout(400)
  const enigma = await text()
  check('À plusieurs : l\'énigme de l\'invitée ne dit que ses propres pistes', /Tu pensais Syrah/.test(enigma) && !/Léa|table|Camille/i.test(enigma), enigma.slice(0, 200))
  await page.getByRole('button', { name: /Voir ce que ça m'apprend/ }).click(); await page.waitForTimeout(800)
  const after = await text()
  check('À plusieurs : sa page face au vin d\'abord, puis le mot de l\'hôte et la table', after.search(/Ta page face au vin/) >= 0 && after.search(/Ta page face au vin/) < after.search(/Pour la table/))
  await go('/host/new')
  check('Hôte : formulaire allégé (le reste replié)', /Compléter la bouteille/.test(await text()) && !/Lieu d'achat/.test(await text()) && /Millésime/.test(await text()))
  // les fiches de la table ne doivent pas peser sur Mon palais
  await page.evaluate(async () => {
    await new Promise((ok, ko) => {
      const q = indexedDB.open('mywine', 1)
      q.onsuccess = () => { const tx = q.result.transaction('records', 'readwrite'); ['test-hote', 'test-invitee', 'test-autre'].forEach(id => tx.objectStore('records').delete(id)); tx.oncomplete = ok; tx.onerror = ko }
      q.onerror = ko
    })
  })

  // Mon palais : trois blancs à l'aveugle presque typiques → pas de faux penchant (régression v4.7, écart introuvable)
  await go('/palate')
  check('Mon palais : pas de faux penchant', /Aucun penchant net/.test(await text()) && !/NaN|undefined/.test(await text()))

  // Mon palais — ce que tu aimes (décision 2026-12-06-mon-palais-ce-que-tu-aimes) : sans vin aimé, l'invitation ;
  // avec trois rouges aimés, la phrase, la tache « Ce que tu aimes », les cépages à essayer, des noms lisibles
  check('Mon palais : sans vin aimé, l\'invitation', /dès trois vins aimés|encore \d pour dessiner/.test(await text()))
  await page.evaluate(async (liked) => {
    await new Promise((ok, ko) => {
      const q = indexedDB.open('mywine', 1)
      q.onsuccess = () => { const tx = q.result.transaction('records', 'readwrite'); liked.forEach(r => tx.objectStore('records').put(r)); tx.oncomplete = ok; tx.onerror = ko }
      q.onerror = ko
    })
  }, [['Morgon', []], ['Volnay', ['Pinot Noir']], ['Chinon', ['Cabernet Franc']]].map(([app, grapes], i) => record(`test-aime-${i}`, 'rouge', app, {
    style: { category: null, feel: ['frais'], overallImpression: '', rating: 5, favorite: false, pairings: [], context: '' },
    reality: { type: 'rouge', cuvee: '', producer: 'Domaine de test', vignerons: '', vintage: '2021', grapes, appellation: app, region: '', country: 'France', abv: '', price: '', purchasePlace: '' },
  })))
  await go('/palate')
  check('Mon palais : trois rouges aimés → « plutôt légers et vifs », la tache et des cépages à essayer',
    /Tes rouges préférés sont plutôt légers et vifs/.test(await text()) && /À essayer/.test(await text()) && /Ce que tu aimes/.test(await page.locator('svg.flavor').first().innerHTML()))
  check('Mon palais : noms de la carte dans le cadre, sans chevauchement', await mapFits())
  check('Mon palais : la carte sous brouillard, levé par les bouteilles bues', await page.locator('svg.flavor .flavor-fog').count() > 0 && /Tu as goûté \d+ cépages? sur les \d+ de cette carte/.test(await text()))
  // Page du verre, lot 5 : tes mots, plus grands quand ils reviennent ; le journal en carnet, chaque rangée avec sa trace
  check('Mon palais : tes mots, « fruits blancs » plus grand que ceux qui ne reviennent pas', await page.locator('.your-words .yw').count() >= 3 && await page.locator('.your-words .yw', { hasText: 'fruits blancs' }).evaluate(e => e.className) !== 'yw s1' && /revient dans 2 de tes/.test(await text()))
  await go('/journal')
  check('Journal : un carnet, la trace de la page sur la rangée', /jaune pâle, fruits blancs/.test(await page.locator('.record-trace').first().innerText().catch(() => '') + (await text())))
  await go('/palate')

  // Écrans chargés à la demande
  for (const [route, expected] of [['/grape/Garnacha', /Grenache/], ['/quiz', /Quel cépage/], ['/palate', /Mon palais/], ['/settings', /Réglages|Assistant/], ['/group', /plusieurs/i]]) {
    await go(route)
    check(`Écran ${route}`, expected.test(await text()))
  }

  check('Aucune erreur dans la page', errors.length === 0, errors.join(' | '))

  // Nouvelle version : sw.js porte l'empreinte de la version, donc une mise en ligne réinstalle le service worker
  // et l'accueil affiche « Une nouvelle version est prête » (régression : sw.js identique → jamais de bandeau)
  {
    const SW = new URL('../dist/sw.js', import.meta.url)
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } })
    const tab = await ctx.newPage()
    await tab.goto(BASE + '#/'); await tab.waitForTimeout(2500); await tab.reload(); await tab.waitForTimeout(1500)
    const before = readFileSync(SW, 'utf8')
    const stamped = /\/\/ version : .+\n$/.test(before)
    writeFileSync(SW, before.replace(/\/\/ version : .*\n$/, '// version : essai · 000000000000\n'))
    await tab.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.update())
    await tab.waitForTimeout(3000)
    check('Nouvelle version : empreinte dans sw.js et bandeau sur l\'accueil', stamped && /nouvelle version/i.test(await tab.innerText('body')))
    writeFileSync(SW, before)
    await ctx.close()
  }

  // Hors ligne : l'app installée s'ouvre, écrans chargés à la demande compris (service worker)
  const offline = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const off = await offline.newPage()
  await off.goto(BASE + '#/'); await off.waitForTimeout(2500); await off.reload(); await off.waitForTimeout(1500)
  await offline.setOffline(true)
  await off.goto(BASE + '#/quiz'); await off.waitForTimeout(1500)
  check('Hors ligne : l\'entraînement s\'ouvre', /Quel cépage/.test(await off.innerText('body')))
  await browser.close()
}

try { await main() } catch (e) { check('Déroulement des tests', false, e.message) }
server.kill()
const failed = results.filter(r => !r.ok).length
console.log(`\nÉcrans : ${results.length - failed}/${results.length} vérifications réussies`)
process.exit(failed ? 1 : 0)

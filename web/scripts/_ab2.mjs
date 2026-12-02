import * as e from '../src/utils/engine.js'
const rec = (type, robe, fam, data) => ({ wineType: type, perception: { robe: [robe], aromaFamilies: fam, aromaNotes: [] }, structure: { v: 2, data } })
const top = (l) => l.slice(0, 3).map(x => `${x.name} ${Math.round(x.share * 100)}%`).join(', ')
const S = [
  ['Blanc doré, miel', rec('blanc', 'Or', ['Miel/Cire'], { texture: 'grasse' }), { perceivedSweetness: 'liquoreux' }, 'region'],
  ['Rouge grenat, fruits rouges, ample', rec('rouge', 'Grenat', ['Fruits rouges'], { body: 'ample' }), { heat: 'chaleureuse' }, 'region'],
  ['Rouge clair, fruits rouges, léger', rec('rouge', 'Rubis clair', ['Fruits rouges'], { body: 'leger' }), { heat: 'legere' }, 'region'],
  ['Rouge grenat, fruits noirs, ample', rec('rouge', 'Grenat', ['Fruits noirs'], { body: 'ample' }), { perceivedSweetness: 'doux', heat: 'brulante' }, 'region'],
  ['Blanc pâle, agrumes, vif', rec('blanc', 'Jaune pâle', ['Agrumes'], { acidity: 'vive' }), { heat: 'legere' }, 'region'],
  ['Blanc doré, fleurs, gras', rec('blanc', 'Jaune doré', ['Floral', 'Fruits à chair blanche'], { texture: 'grasse' }), { heat: 'chaleureuse', perceivedSweetness: 'sec' }, 'region'],
  ['Rouge grenat, fruits rouges, ample (cépages)', rec('rouge', 'Grenat', ['Fruits rouges'], { body: 'ample' }), { heat: 'chaleureuse' }, 'grape'],
  ['Rouge clair, léger (cépages)', rec('rouge', 'Rubis clair', ['Fruits rouges'], { body: 'leger' }), { heat: 'legere' }, 'grape'],
]
for (const [name, base, extra, kind] of S) {
  const plus = { ...base, structure: { v: 2, data: { ...base.structure.data, ...extra } } }
  const run = (r) => kind === 'region' ? e.rankRegions(r, { max: 3 }) : e.rankGrapes(r, { max: 3 })
  console.log(`${name}  (+ ${Object.values(extra).join(', ')})\n   sans : ${top(run(base))}\n   avec : ${top(run(plus))}`)
}

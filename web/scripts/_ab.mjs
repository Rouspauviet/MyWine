import * as e from '../src/utils/engine.js'
const rec = (type, robe, fam, prec, data) => ({ wineType: type, perception: { robe: [robe], aromaFamilies: fam, aromaNotes: prec }, structure: { v: 2, data } })
const rank = (list, name) => { const i = list.findIndex(x => x.name === name); return i < 0 ? '—' : i + 1 }
const S = [
  ['Sauternes → région Bordeaux', 'region', 'Bordeaux', rec('blanc', 'Or', ['Miel/Cire', 'Fruits tropicaux'], [], { texture: 'grasse', acidity: 'fraiche' }), { perceivedSweetness: 'liquoreux' }, {}],
  ['Sauternes → appellation (Bordeaux choisi)', 'app', 'Sauternes', rec('blanc', 'Or', ['Miel/Cire', 'Fruits tropicaux'], [], { texture: 'grasse' }), { perceivedSweetness: 'liquoreux' }, { region: 'Bordeaux' }],
  ['Coteaux du Layon → appellation (Loire choisie)', 'app', 'Coteaux du Layon', rec('blanc', 'Jaune doré', ['Miel/Cire', 'Fruits à chair blanche'], [], { acidity: 'vive' }), { perceivedSweetness: 'moelleux' }, { region: 'Loire' }],
  ['Châteauneuf rouge → région Rhône', 'region', 'Rhône', rec('rouge', 'Grenat', ['Fruits rouges', 'Épices'], [], { body: 'ample', taninIntensity: 't3' }), { heat: 'chaleureuse' }, {}],
  ['Châteauneuf rouge → cépage Grenache (Rhône choisi)', 'grape', 'Grenache', rec('rouge', 'Grenat', ['Fruits rouges', 'Épices'], [], { body: 'ample', taninIntensity: 't3' }), { heat: 'chaleureuse' }, { region: 'Rhône' }],
  ['Pinot de Bourgogne → région Bourgogne', 'region', 'Bourgogne', rec('rouge', 'Rubis clair', ['Fruits rouges'], [], { body: 'leger', acidity: 'fraiche' }), { heat: 'legere' }, {}],
  ['Banyuls → région Roussillon', 'region', 'Roussillon', rec('rouge', 'Grenat', ['Fruits noirs', 'Épices'], [], { body: 'ample', fruitMaturity: 'cuit' }), { perceivedSweetness: 'doux', heat: 'brulante' }, {}],
  ['Muscadet perlant → appellation (Loire choisie)', 'app', 'Muscadet Sèvre et Maine', rec('blanc', 'Jaune pâle', ['Agrumes', 'Minéral'], [], { acidity: 'vive', texture: 'legere' }), { perlant: 'perlant' }, { region: 'Loire' }],
  ['Riesling (pétrole) → cépage, Alsace choisie', 'grape', 'Riesling', rec('blanc', 'Jaune citrin', ['Agrumes', 'Minéral'], [], { acidity: 'vive' }), {}, { region: 'Alsace' }, ['Pétrole']],
  ['Viognier chaleureux → cépage (Rhône choisi)', 'grape', 'Viognier', rec('blanc', 'Jaune doré', ['Fruits à chair blanche', 'Floral'], [], { texture: 'grasse' }), { heat: 'chaleureuse' }, { region: 'Rhône' }],
]
for (const [name, kind, target, base, extra, ctx, precise] of S) {
  const plus = { ...base, perception: { ...base.perception, aromaNotes: precise ?? [] }, structure: { v: 2, data: { ...base.structure.data, ...extra } } }
  const run = (r) => kind === 'region' ? e.rankRegions(r, { max: 20 }) : kind === 'grape' ? e.rankGrapes(r, { region: ctx.region, max: 40 }) : e.rankAppellations(r, { region: ctx.region, max: 60 })
  console.log(`${name.padEnd(52)} sans : ${String(rank(run(base), target)).padStart(2)}   avec : ${String(rank(run(plus), target)).padStart(2)}`)
}

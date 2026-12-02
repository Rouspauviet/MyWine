#!/usr/bin/env python3
# Propositions pour la base de connaissances, tirées de notes de dégustation professionnelles.
#
# Source : « Wine Reviews » (Wine Enthusiast, via Kaggle, zackthoutt) — licence CC BY-NC-SA 4.0.
# Les données ne sont PAS dans le dépôt : ce script les lit depuis un dossier local et ne publie que
# des fréquences agrégées, pour que les œnologues partent d'autre chose qu'une page blanche.
# Rien n'est écrit dans les signatures : tout passe par leur relecture (statut « à relire »).
#
# Usage :
#   1. Télécharger les 3 fichiers parquet de https://huggingface.co/datasets/spawn99/wine-reviews (data/*.parquet)
#   2. Exporter la base : cd web && node --import ./scripts/register-loader.mjs scripts/exporter-base.mjs > /tmp/kb.json
#   3. python3 scripts/propositions-avis.py <dossier des parquet> /tmp/kb.json > knowledge/outils/propositions/avis-wine-enthusiast.md
#
# Méthode : pour chaque appellation et chaque couleur, la part des notes qui citent un descripteur
# (traduit vers les mots du formulaire), comparée à la même part chez ses voisines (même région, même
# couleur). On compare dans la région parce qu'une région est souvent notée par le même dégustateur :
# comparer à toute la France mesurerait son style d'écriture plus que le vin. C'est aussi ce que doit
# dire une signature : ce qui distingue une appellation de ses voisines. Un descripteur nettement plus
# cité devient « souvent » ou « parfois ». Jamais « rarement » : une note ne dit pas tout, ce qui n'est
# pas écrit n'est pas absent. Ce sont des tendances à relire, pas des vérités (règle 12).
import sys, json, re, unicodedata, collections, glob
import pyarrow.parquet as pq, pyarrow as pa

DATA, KBFILE = sys.argv[1], sys.argv[2]
MIN_REVIEWS = 30

def flat(s):
    s = unicodedata.normalize('NFD', (s or '').lower()).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()

# ── Descripteurs anglais → mots du formulaire (champ, valeur) ───────────────────
W = lambda *words: re.compile(r'\b(' + '|'.join(words) + r')', re.I)
LEX = {
    'rouge': [
        ('aromes', 'Fruits noirs', W('blackcurrant', 'black currant', 'cassis', 'blackberr', 'black cherr', 'black fruit', 'blueberr', 'black plum', 'dark fruit', 'dark berr')),
        ('aromes', 'Fruits rouges', W('red fruit', 'red berr', 'strawberr', 'raspberr', 'red cherr', 'cranberr', 'red currant', 'redcurrant')),
        ('aromes', 'Floral', W('floral', 'violet', 'rose petal', 'flower', 'blossom', 'peony')),
        ('aromes', 'Épices', W('spice', 'spicy', 'black pepper', 'peppery', 'clove', 'cinnamon', 'licorice', 'liquorice', 'anise')),
        ('aromes', 'Terreux', W('earth', 'forest floor', 'underbrush', 'mushroom', 'truffle', 'loam')),
        ('aromes', 'Animal', W('leather', 'gamy', 'gamey', 'game', 'meaty', 'barnyard', 'animal')),
        ('aromes', 'Végétal', W('herbal', 'herbaceous', 'bell pepper', 'green pepper', 'grassy', 'leafy', 'stemmy', 'vegetal')),
        ('aromes', 'Boisé', W('oak', 'toast', 'vanilla', 'cedar', 'wood')),
        ('aromes', 'Balsamique', W('balsam', 'eucalyptus', 'resin', 'menthol', 'pine', 'camphor')),
        ('aromes_precis', 'Cassis', W('blackcurrant', 'black currant', 'cassis')),
        ('aromes_precis', 'Mûre', W('blackberr')),
        ('aromes_precis', 'Myrtille', W('blueberr')),
        ('aromes_precis', 'Prune', W('plum', 'prune')),
        ('aromes_precis', 'Fraise', W('strawberr')),
        ('aromes_precis', 'Framboise', W('raspberr')),
        ('aromes_precis', 'Cerise', W('cherr')),
        ('aromes_precis', 'Groseille', W('red currant', 'redcurrant')),
        ('aromes_precis', 'Violette', W('violet')),
        ('aromes_precis', 'Poivre', W('black pepper', 'peppery', 'white pepper')),
        ('aromes_precis', 'Réglisse', W('licorice', 'liquorice')),
        ('aromes_precis', 'Sous-bois', W('forest floor', 'underbrush', 'undergrowth')),
        ('aromes_precis', 'Truffe', W('truffle')),
        ('aromes_precis', 'Cuir', W('leather')),
        ('aromes_precis', 'Fumé', W('smok')),
        ('aromes_precis', 'Poivron', W('bell pepper', 'green pepper')),
        ('aromes_precis', 'Menthe', W('mint')),
        ('aromes_precis', 'Vanille', W('vanilla')),
        ('aromes_precis', 'Grillé', W('toast')),
        ('aromes_precis', 'Cèdre', W('cedar')),
        ('aromes_precis', 'Café', W('coffee', 'mocha', 'espresso')),
        ('aromes_precis', 'Goudron', W('tar\\b')),
        ('tanins', 'Marqués', W('firm tannin', 'tannic', 'dense tannin', 'solid tannin', 'strong tannin', 'big tannin', 'powerful tannin', 'muscular')),
        ('tanins', 'Discrets', W('soft tannin', 'light tannin', 'gentle tannin', 'low tannin', 'supple tannin')),
        ('tanins_texture', 'Soyeux', W('silk')),
        ('tanins_texture', 'Veloutés', W('velvet')),
        ('tanins_texture', 'Granuleux', W('grainy', 'chewy', 'dusty tannin', 'gritty')),
        ('tanins_texture', 'Anguleux', W('hard tannin', 'harsh', 'astringent', 'rough', 'rustic tannin', 'drying tannin')),
        ('corps', 'Léger', W('light bodied', 'light-bodied', 'lightweight', 'light in body')),
        ('corps', 'Ample', W('full bodied', 'full-bodied', 'big', 'powerful', 'concentrated', 'opulent')),
        ('acidite', 'Fraîche', W('fresh acidity', 'bright acidity', 'crisp', 'juicy acidity', 'lively acidity', 'tangy')),
        ('maturite', 'Fruit cuit/confit', W('jammy', 'stewed', 'cooked', 'raisin', 'overripe', 'baked fruit', 'dried fruit')),
        ('maturite', 'Tertiaire dominant', W('mature', 'tertiary', 'evolved', 'aged character', 'aging character')),
        ('longueur', 'Longue', W('long finish', 'lingering', 'long, ', 'persistent')),
        ('longueur', 'Courte', W('short finish', 'short on the finish')),
    ],
    'blanc': [
        ('aromes', 'Agrumes', W('citrus', 'lemon', 'lime', 'grapefruit', 'orange', 'zest', 'tangerine', 'mandarin')),
        ('aromes', 'Fruits à chair blanche', W('apple', 'pear', 'peach', 'quince', 'apricot')),
        ('aromes', 'Fruits tropicaux', W('tropical', 'pineapple', 'mango', 'lychee', 'litchi', 'passion fruit', 'guava', 'papaya')),
        ('aromes', 'Floral', W('floral', 'flower', 'blossom', 'acacia', 'honeysuckle', 'rose')),
        ('aromes', 'Minéral', W('mineral', 'flint', 'chalk', 'stony', 'steely', 'saline', 'salty', 'wet stone', 'oyster')),
        ('aromes', 'Végétal', W('grassy', 'herbaceous', 'gooseberr', 'bell pepper', 'boxwood', 'nettle', 'herbal')),
        ('aromes', 'Miel/Cire', W('honey', 'wax', 'beeswax')),
        ('aromes', 'Boisé', W('oak', 'toast', 'vanilla', 'wood')),
        ('aromes', 'Oxydatif', W('oxidat', 'sherry', 'nutty', 'walnut')),
        ('aromes_precis', 'Citron', W('lemon')),
        ('aromes_precis', 'Pamplemousse', W('grapefruit')),
        ('aromes_precis', 'Zeste', W('zest')),
        ('aromes_precis', 'Pomme', W('apple')),
        ('aromes_precis', 'Poire', W('pear')),
        ('aromes_precis', 'Pêche', W('peach')),
        ('aromes_precis', 'Coing', W('quince')),
        ('aromes_precis', 'Ananas', W('pineapple')),
        ('aromes_precis', 'Litchi', W('lychee', 'litchi')),
        ('aromes_precis', 'Fruit de la passion', W('passion fruit')),
        ('aromes_precis', 'Fleurs blanches', W('white flower', 'blossom')),
        ('aromes_precis', 'Acacia', W('acacia')),
        ('aromes_precis', 'Silex', W('flint', 'gunflint')),
        ('aromes_precis', 'Craie', W('chalk')),
        ('aromes_precis', 'Pierre mouillée', W('wet stone', 'stony')),
        ('aromes_precis', 'Iode', W('iodine', 'saline', 'salty', 'oyster', 'sea ')),
        ('aromes_precis', 'Miel', W('honey')),
        ('aromes_precis', "Cire d'abeille", W('wax', 'beeswax')),
        ('aromes_precis', 'Amande', W('almond')),
        ('aromes_precis', 'Vanille', W('vanilla')),
        ('aromes_precis', 'Grillé', W('toast')),
        ('aromes_precis', 'Noix', W('nut', 'walnut', 'hazelnut')),
        ('acidite', 'Vive', W('crisp', 'bright acidity', 'zesty', 'racy', 'tangy', 'lively', 'nervy')),
        ('acidite', 'Tranchante', W('razor', 'bracing', 'piercing', 'steely acidity', 'searing')),
        ('acidite', 'Souple', W('soft acidity', 'low acidity', 'gentle acidity')),
        ('texture', 'Légère et sèche', W('light', 'lean', 'bone dry', 'bone-dry')),
        ('texture', 'Onctueuse', W('creamy', 'unctuous', 'luscious')),
        ('texture', 'Grasse et ronde', W('rich', 'fat', 'full bodied', 'full-bodied', 'opulent', 'round', 'buttery')),
        ('mineralite', 'Présente', W('mineral', 'flint', 'chalk', 'stony', 'steely', 'saline', 'wet stone')),
        ('mineralite_type', 'Craie', W('chalk')),
        ('mineralite_type', 'Silex', W('flint')),
        ('mineralite_type', 'Iode', W('saline', 'salty', 'iodine', 'oyster')),
        ('mineralite_type', 'Fumé', W('smok')),
        ('mineralite_type', 'Pierre mouillée', W('wet stone', 'stony')),
        ('boise', 'Présent', W('oak', 'toast', 'vanilla', 'wood')),
        ('boise', 'Absent', W('unoaked', 'stainless', 'no oak')),
        ('longueur', 'Longue', W('long finish', 'lingering', 'long, ', 'persistent')),
    ],
}

# ── Couleur d'une note, d'après le cépage indiqué ──────────────────────────────
RED = W('red', 'rouge', 'cabernet', 'merlot', 'pinot noir', 'syrah', 'shiraz', 'grenache', 'gamay', 'malbec', 'mourv', 'carignan',
        'cinsault', 'tannat', 'cot', 'pinot meunier', 'petit verdot', 'mondeuse', 'negrette', 'fer servadou', 'poulsard', 'trousseau')
WHITE = W('white', 'blanc', 'chardonnay', 'sauvignon', 'riesling', 'chenin', 'gewurz', 'gewürz', 'viognier', 'marsanne', 'roussanne',
          'semillon', 'sémillon', 'pinot gris', 'pinot blanc', 'muscadet', 'melon', 'aligot', 'muscat', 'savagnin', 'jacquère', 'vermentino',
          'rolle', 'picpoul', 'colombard', 'gros manseng', 'petit manseng', 'sylvaner', 'auxerrois', 'clairette', 'bourboulenc')
def color(variety, appellation):
    v = variety or ''
    if re.search(r'ros[eé]', v, re.I) or 'rosé' in (appellation or '').lower(): return 'rose'
    if re.search(r'champagne|sparkling|crémant|cremant', v + ' ' + (appellation or ''), re.I): return 'petillant'
    if RED.search(v) and not WHITE.search(v): return 'rouge'
    if WHITE.search(v) and not RED.search(v): return 'blanc'
    if 'blanc' in (appellation or '').lower(): return 'blanc'
    return None

# ── Appellations de la base ─────────────────────────────────────────────────────
kb = json.load(open(KBFILE))
by_key = {}
for a in kb['apps']:
    for n in [a['nom']] + a['alias']: by_key.setdefault(flat(n), a)
def find_app(region_1):
    k = flat(region_1)
    k = re.sub(r' (blanc|rouge|rose|superieur)$', '', k) if k not in by_key else k
    return by_key.get(k) or by_key.get(flat(region_1))

# ── Lecture des notes (françaises, sans doublons) ──────────────────────────────
tables = [pq.read_table(f) for f in sorted(glob.glob(DATA + '/*.parquet'))]
rows = pa.concat_tables(tables).to_pylist()
seen = set(); notes = []
for r in rows:
    if r.get('country') != 'France' or not r.get('description') or not r.get('region_1'): continue
    if r['description'] in seen: continue
    seen.add(r['description'])
    a = find_app(r['region_1']); c = color(r.get('variety'), r['region_1'])
    if a and a.get('region') and c in LEX: notes.append((a['nom'], a['region'], c, r['description']))

def profile(texts, c):
    hits = collections.Counter()
    for t in texts:
        for field, value, rx in LEX[c]:
            if rx.search(t): hits[(field, value)] += 1
    return {k: v / len(texts) for k, v in hits.items()}

groups = collections.defaultdict(list)
for nom, region, c, t in notes: groups[(nom, c)].append(t)
# Référence : les autres appellations de la même région et de la même couleur
regional = collections.defaultdict(list)
for nom, region, c, t in notes: regional[(region, c)].append((nom, t))
def baseline(nom, region, c):
    others = [t for n, t in regional[(region, c)] if n != nom]
    return profile(others, c) if len(others) >= MIN_REVIEWS else None

def word(share, lift):
    if lift >= 1.6 and share >= 0.20: return 'souvent'
    if lift >= 1.4 and share >= 0.08: return 'parfois'
    return None

apps = {a['nom']: a for a in kb['apps']}
out = ['# Propositions tirées de notes de dégustation professionnelles — à relire',
       '',
       'Source : « Wine Reviews » (notes de Wine Enthusiast, réunies par zackthoutt sur Kaggle), licence',
       '[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Ce fichier, qui en dérive, est sous la même licence.',
       'Généré par `web/scripts/propositions-avis.py` : **rien n\'est appliqué à la base**, ce sont des propositions.',
       '',
       'Lecture : pour chaque appellation et couleur, la part des notes qui citent un descripteur, comparée à ses voisines',
       '(mêmes région et couleur ; ×1,8 = cité 1,8 fois plus souvent que chez les voisines). Seul ce qui **distingue**',
       'une appellation est proposé, en « souvent » ou « parfois ». Jamais « rarement » : une note ne dit pas tout, ce qui',
       'n\'est pas écrit n\'est pas absent. « Base actuelle » : ✓ déjà dans la signature, ✗ la signature dit autre chose, + nouveau.',
       '']
by_region = collections.defaultdict(list)
for (nom, c), texts in groups.items():
    if len(texts) >= MIN_REVIEWS: by_region[apps[nom]['region']].append((nom, c, texts))
total = 0
for region in sorted(by_region):
    out += [f'## {region}', '']
    for nom, c, texts in sorted(by_region[region], key=lambda x: (-len(x[2]))):
        prof = profile(texts, c); sig = (apps[nom].get('sig') or {}).get(c) or {}
        base = baseline(nom, region, c)
        if base is None: continue  # appellation seule dans sa région pour cette couleur : rien à comparer
        lines = []
        for (field, value), share in sorted(prof.items(), key=lambda kv: -kv[1] / max(base.get(kv[0], 0.005), 0.005)):
            lift = share / max(base.get((field, value), 0.005), 0.005)
            w = word(share, lift)
            if not w: continue
            current = (sig.get(field) or {}).get(value) if isinstance(sig.get(field), dict) else None
            mark = '' if not sig else (' ✓' if current in ('souvent', 'toujours', 'parfois') else (f' ✗ (base : {current})' if current else ' + nouveau'))
            lines.append(f'| `{field}` | {value} | **{w}** | {share:.0%} | ×{lift:.1f} |{mark} |')
        if not lines: continue
        total += 1
        out += [f'### {nom} — {c} ({len(texts)} notes)', '', '| Champ | Valeur | Proposé | Notes qui le citent | Par rapport aux voisines | Base actuelle |', '|---|---|---|---|---|---|', *lines, '']
out.insert(10, f'{total} appellations-couleurs avec au moins {MIN_REVIEWS} notes, {len(notes)} notes françaises reliées à la base.')
out.insert(11, '')
print('\n'.join(out))

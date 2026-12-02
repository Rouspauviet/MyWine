# Base de connaissances MyWine — guide pour les œnologues

Tout ce que l'app « sait » sur le vin se trouve dans ce dossier, en fichiers texte lisibles.
**Aucun contenu vin n'est écrit dans le code** : modifier ces fichiers suffit pour changer ce que
l'app dit et propose.

L'objectif : que l'app accompagne le dégustateur presque aussi bien qu'une IA, sans clé d'API et sans
réseau. Elle raisonne comme un enquêteur : chaque piste (cépage, région, appellation) part de sa
**fréquence**, puis monte ou baisse selon ce que le dégustateur a noté, comparé à la **signature**
de la piste. C'est vous qui écrivez ces fréquences et ces signatures.

**Pour s'y retrouver** : [`INDEX.md`](INDEX.md), le sommaire de la base (régénéré à chaque vérification), dit quel fichier contient quoi. Les appellations sont rangées **un fichier par région française** (`appellations/france/bordeaux.yaml`…) **et par pays** (`appellations/etranger/italie.yaml`…) : ouvrez seulement celui de votre région.

## Ce qui a le plus d'effet sur l'app

| Ce que vous écrivez | Ce que l'app en fait |
|---|---|
| **Signatures** (ce qu'on observe, et à quelle fréquence) | Les pistes proposées pendant la dégustation : « D'après tes notes, pense à : Bordeaux (robe grenat : souvent, tanins marqués : souvent) » ; « As-tu pensé à Pessac-Léognan ? » |
| **Fréquences** (très courante → rare) | Départager les pistes : une appellation courante passe devant une rareté à notes égales |
| **Parts des cépages** (majoritaire → rare) | Les cépages proposés après le choix d'une région ; le petit cours (les cépages « rares » n'y sont pas proposés, mais restent connus) |
| **Petits cours** | Ce que lit le Débutant après avoir choisi une région |
| **Assemblages** | « La Syrah est souvent assemblée avec Grenache et Mourvèdre » |
| **Sols** d'une appellation | Après la révélation : « Sols typiques : graves. Tu avais pensé : calcaire » |
| **Textes** (`a_propos`) | Fiche cépage, fiche « Pour comprendre » après la révélation |
| **Millésimes** | Après la révélation : « Bordeaux, 2018 : année solaire… » |
| **Producteurs** | Lecture de l'étiquette en photo : reconnaître « Bollinger » ou « Pontet-Canet », et en déduire l'appellation |
| **Cas de test** | Vérifier, à chaque modification, que l'app trouve toujours les bonnes pistes |

Règle d'or (règle 9 de l'app) : tout est présenté comme **typique**, jamais comme une vérité. Un vin
qui s'écarte de sa signature n'est jamais une faute du dégustateur.

## Les mots à utiliser

### Fréquences d'une observation

`toujours` · `souvent` · `parfois` · `rarement` · `jamais`

On ne décrit que ce qui **distingue** : ce qui n'est pas écrit est neutre (ni pour, ni contre).
« rarement » et « jamais » sont précieux : ils écartent une piste (le boisé est rare en Entre-deux-Mers).

### Fréquence d'une piste (au restaurant, chez le caviste)

`très courante` · `courante` · `peu courante` · `rare`

### Part d'un cépage dans une région ou une appellation

`majoritaire` · `fréquent` · `minoritaire` · `rare`

### Le vocabulaire des signatures = celui du formulaire

Une signature ne peut utiliser que les réponses que le dégustateur peut cocher. La vérification refuse
tout autre mot et donne la liste des possibles. Par type de vin :

| Type | Champs |
|---|---|
| rouge | `robe`, `aromes`, `aromes_precis`, `tanins`, `tanins_texture`, `maturite`, `corps`, `acidite`, `alcool`, `longueur`, `sucrosite` |
| blanc | `robe`, `aromes`, `aromes_precis`, `sucrosite`, `acidite`, `texture`, `mineralite`, `mineralite_type`, `boise`, `alcool`, `longueur`, `perlant` |
| rose | `robe`, `aromes`, `vivacite`, `corps`, `sucrosite`, `structure`, `alcool`, `longueur` |
| petillant | `robe`, `aromes`, `effervescence`, `bulles`, `dosage`, `registre`, `vivacite`, `corps` |
| orange | `robe`, `aromes`, `texture_phenolique`, `type_phenolique`, `amers`, `type_amers`, `oxydatif`, `acidite_residuelle`, `longueur` |
| clairet | `robe`, `aromes` |

**Sucre et chaleur se déduisent si vous ne les écrivez pas** : une appellation `doux: true` attend un vin
moelleux ou liquoreux (doux pour un rouge), les autres un vin sec ; la chaleur de l'alcool suit le climat de la
région ou du pays, et le corps des cépages. N'écrivez `sucrosite` ou `alcool` que là où c'est différent
(une Moselle souvent demi-sèche, un Vouvray qui va du sec au liquoreux). Les arômes d'une fiche cépage
doivent être dans `aromes.yaml` : sinon personne ne pourrait les cocher.

**Le drapeau `doux` compte aussi pour les cépages** : un cépage est jugé « souvent doux » selon la part de vins
doux parmi les appellations où il est majoritaire ou fréquent (Sémillon : Sauternes, Barsac…). Si ses vins doux
ne sont pas des appellations à part (vendanges tardives d'Alsace, Spätlese), écrivez `sucrosite` dans la
`signature` de sa fiche (Riesling, Gewurztraminer, Pinot Gris). Les appellations `doux` ne comptent pas dans
les profils et la carte des saveurs des vins secs (décisions cepages-doux, carte-des-saveurs-v2).

**Des faits sourcés, pas des généralités** (décision coherence-de-la-base) :
- `volume_hl` : volume moyen produit, d'après les déclarations de récolte des Douanes (open data, récoltes
  2023 et 2024). C'est une donnée, pas la `frequence` : celle-ci dit la chance de croiser le vin au restaurant ou
  chez un caviste (Pommard produit peu mais se croise souvent). Un grand écart entre les deux est à justifier.
- `sucre` (par couleur) : `sec`, `doux` ou `sec_et_doux`, d'après les produits officiels de l'INAO (ex. « Jurançon »
  doux et « Jurançon sec »). Prime sur l'ancien drapeau `doux` de l'appellation.
- `par_cepage` (par couleur) : pour les appellations de vins de cépage (Alsace…), la signature de chaque cépage.
- `climat` : seulement quand il diffère de celui de la région (Rhône nord continental…).
- `inao` : le lien vers les produits officiels de l'appellation (recherche INAO) ; `doute` : ce qui reste à vérifier, à côté du contenu concerné.

**Profils et carte des saveurs sont tirés des signatures d'appellations** : `corps`/`texture` et `acidite`
(`vivacite` pour un rosé ou des bulles) y placent chaque cépage. Une signature qui les omet laisse le cépage
hors de la carte de ce type de vin.

Les valeurs sont celles affichées dans l'app (« Soyeux », « Poudre de cacao », « Grasse et ronde »…).
Pour un champ à échelle, écrire seulement `boise: souvent` veut dire « boisé présent, à un degré ou un autre ».

## Les fichiers

### `appellations/france/<région>.yaml` et `appellations/etranger/<pays>.yaml` — le plus important

Une appellation va dans le fichier de sa région (France) ou de son pays ; la vérification refuse une appellation mal rangée. Pour une nouvelle région ou un nouveau pays, créez le fichier (nom en minuscules, sans accents, tirets : `nouvelle-zelande.yaml`).

```yaml
- id: fr-aoc-pessac-leognan
  nom: Pessac-Léognan
  type: AOC                        # AOC | AOP | IGP ; à l'étranger : DOCG, DOC, IGT, DOCa, DOQ, DO, Qualitätswein, DAC, AVA, WO, GI ;
                                   # VSIG : « Vin de France », hors appellation, sans région ni couleurs
                                   # id : pays-type-nom (fr-aoc-pauillac, it-docg-barolo) ; region : la région viticole du pays
  region: Bordeaux
  pays: France
  alias: []                        # autres écritures (« Pessac Leognan »)
  alias_faibles: []
  frequence: courante
  sols: [graves, sable]            # clés de sols.yaml
  a_propos: >-
    Le berceau des Graves : des rouges fins et fumés, et de grands blancs élevés en barriques.
  couleurs:                        # rouge | blanc | rose | petillant | orange | clairet
    blanc:
      frequence: courante          # facultatif : si cette couleur est plus rare que l'appellation
      cepages: { Sauvignon Blanc: majoritaire, Sémillon: fréquent }
      signature:
        boise: { Présent: souvent, Dominant: parfois, Absent: rarement }
        texture: { Onctueuse: souvent, Légère et sèche: rarement }
        aromes: { Agrumes: souvent, Boisé: souvent }
  doux: true                       # seulement pour les appellations surtout connues en vins doux
```

Forme courte encore acceptée : `rouge: [Merlot, Cabernet Franc]` (liste du plus au moins courant).

### `regions.yaml`

```yaml
- nom: Bordeaux
  frequence: très courante
  climat: tempere                  # frais | tempere | chaud
  voisines: [Sud-Ouest, Loire]     # régions qu'on confond volontiers (leurres en dégustation à plusieurs)
  a_propos: Une phrase sur la région.
  par_couleur:
    rouge:
      cepages: { Merlot: majoritaire, Cabernet Sauvignon: majoritaire, Malbec: rare }
      signature: { … }             # facultatif : sinon l'app combine celles de ses appellations et de ses cépages
      petit_cours: >-
        Deux ou trois phrases pour le Débutant : quels cépages, et comment les reconnaître en bouche.
```

### `cepages.yaml`

```yaml
- nom: Cabernet Sauvignon
  synonymes: []
  couleur: rouge
  frequence: très courante
  style: rouge-structure           # une clé de styles.yaml
  robe: profond                    # rouges : clair | moyen | profond
  tanins: 5                        # notes de 1 à 5 : l'app en tire une signature de base
  corps: 4
  acidite: 4
  familles: [Fruits noirs, Végétal, Boisé, Balsamique]
  aromes: [Cassis, Cèdre, Poivron, Menthe]     # arômes précis de la roue (aromes.yaml)
  confusions: [Cabernet Franc, Merlot, Malbec]
  regions: [Bordeaux, Sud-Ouest]
  etranger: [États-Unis, Chili]
  signature:                       # facultatif : précise ou corrige la signature tirée des notes
    tanins_texture: { Granuleux: souvent, Soyeux: parfois }
  signatures:                      # facultatif : ce cépage dans d'autres types de vin
    rose: { robe: { Rose framboise: souvent } }
  a_propos: >-
    Deux ou trois phrases pour la fiche cépage.
```

### Les autres fichiers

| Fichier | Contenu |
|---|---|
| `assemblages.yaml` | `nom`, `couleur`, `cepages` (au moins deux), `ou` (régions), `frequence`, `a_propos` |
| `sols.yaml` | `cle` (minuscules, sans accent), `nom`, `a_propos` — ce sont les sols proposés au dégustateur |
| `millesimes.yaml` | `region`, `annee`, `caractere` (solaire, frais, equilibre, difficile), `a_propos` |
| `producteurs.yaml` | `nom`, `alias`, `region`, `appellations` |
| `pays.yaml` | climat et voisins de chaque pays ; pour les pays décrits, comme une région : `frequence`, `a_propos`, `par_couleur` (cépages, signature, petit cours) |
| `styles.yaml`, `aromes.yaml`, `climats.yaml` | styles, arômes précis, phrases d'indice |
| `tests/cas.yaml` | les cas de test (ci-dessous) |
| `tests/references/*.yaml` | ~500 vins de référence (mode projet, jamais dans l'app) : couverture du formulaire et justesse du moteur par niveau — `npm run check:knowledge -- --references` |
| `tests/cas-etiquettes.yaml` | des textes d'étiquette (bouteilles publiques) et ce que la lecture doit en tirer ; « appellation: aucune » quand rien n'est sûr |
| `outils/propositions/` | des suggestions chiffrées tirées de notes de dégustation publiques — à lire avant d'écrire une signature, jamais appliquées telles quelles |

## Les cas de test : vérifier que l'app « marche »

Un cas décrit une dégustation typique avec les mots du formulaire, et ce que l'app doit en déduire :

```yaml
- nom: Margaux typique
  notes: { type: rouge, robe: Grenat, tanins: Marqués, tanins_texture: [Soyeux],
           aromes: [Fruits noirs, Floral], aromes_precis: [Violette, Cassis] }
  choisi: { region: Bordeaux }     # ce que le dégustateur a déjà répondu (facultatif)
  attendu: { appellation: Margaux, dans_les: 3 }   # aussi : cepage, region
```

À chaque modification, la vérification rejoue tous les cas : « Cas de dégustation : 16/16 réussis ».
Un cas qui échoue montre les pistes obtenues, pour comprendre ce qui manque. **Écrivez un cas pour
chaque appellation que vous décrivez** : c'est la meilleure garantie que la description sert vraiment.

## Relecture : le champ `statut`

Chaque entrée porte `statut: à relire` (écrite par l'IA ou un contributeur) ou `statut: relu`
(validée par un œnologue). Le tableau de bord (`--couverture`) compte les entrées relues ; le fichier
`A_RELIRE.md` liste les doutes à trancher : il est **généré** par la vérification à partir des champs `doute:` posés
sur les entrées (et de ce qu'elle relève elle-même) — ne l'écrivez pas à la main. Pour lever un doute : corrigez
l'entrée, retirez le doute, passez-la en `relu`. L'IA ne touchera plus une entrée relue.

## Comment modifier (sans rien installer)

1. Sur GitHub, ouvrez le dossier `web/knowledge/`, puis le fichier voulu, et cliquez sur le crayon ✏️.
2. Modifiez. Respectez l'**indentation de 2 espaces**.
3. **Un texte qui contient « : » s'écrit sur la ligne suivante, après `>-`** (sinon le fichier devient illisible) :
   ```yaml
   a_propos: >-
     Le grand liquoreux de Bordeaux : miel, abricot confit, safran.
   ```
4. En bas, « Commit changes… » → **« Create a new branch… and start a pull request »**, avec la source.
5. GitHub vérifie automatiquement (✓ vert ou ✗ rouge ; le détail en français est dans « Details »).
6. Le responsable du produit relit et fusionne ; l'app en ligne est mise à jour quelques minutes après.

## La vérification et la couverture

- `npm run check:knowledge` : erreurs (bloquantes) et rejeu des cas.
- `npm run check:knowledge -- --avertissements` : liste de travail (cépages cités mais pas décrits, cas échoués).
- `npm run check:knowledge -- --couverture` : pour chaque région, combien d'appellations ont une
  signature, une fréquence, des sols et un texte. C'est le tableau de bord de l'équipe.

Bordeaux sert de lot de référence. Depuis le 2026-12-03, toutes les régions françaises sont rédigées (une première version, « à relire ») : la relecture par des œnologues commence par `A_RELIRE.md` (généré), qui liste les doutes région par région.
Pour une nouvelle région, le plus efficace est de suivre le même ordre :
1. fréquences et parts des cépages ;
2. signatures, en commençant par ce qui distingue les appellations entre elles ;
3. un cas de test par appellation ;
4. sols et textes.

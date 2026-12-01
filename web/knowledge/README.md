# Base de connaissances MyWine — guide pour les œnologues

Tout ce que l'app « sait » sur le vin se trouve dans ce dossier, en fichiers texte lisibles :
les cépages, les régions, les pays, les appellations. **Aucun contenu vin n'est écrit dans le code** :
modifier ces fichiers suffit pour changer ce que l'app dit et propose.

L'app s'en sert pour guider le dégustateur sans IA et sans réseau. La qualité de ces fichiers fait
donc directement la qualité de l'expérience.

## Ce que chaque fichier change dans l'app

| Fichier | Contenu | Où ça se voit |
|---|---|---|
| `cepages.yaml` | Profil de chaque cépage : couleur, style, robe, tanins / corps / acidité (1 à 5), familles d'arômes, arômes précis, cépages avec lesquels on le confond, régions, pays, texte de présentation | Fiche cépage ; carte des saveurs ; **aide au choix du cépage** (« colle avec tes notes : robe, tanins, fruits rouges ») ; entraînement ; leurres et indices de la dégustation à plusieurs ; « Le Chenin pousse surtout en Loire et en Afrique du Sud » |
| `regions.yaml` | Climat, régions voisines, présentation, et **par couleur** : cépages typiques + petit cours | Déduction « Bordeaux → France, climat tempéré » ; **petit cours du Débutant** ; cépages proposés au Débutant ; « Fréquent en Loire » chez l'Amateur ; carte de France ; fiche « Pour comprendre » |
| `pays.yaml` | Climat et pays voisins | Déduction « Afrique du Sud → climat chaud » ; leurres de pays |
| `appellations.yaml` | Les 299 appellations : région, alias, **couleurs et cépages typiques**, vins doux | Lecture de l'étiquette en photo (l'appellation reconnue complète région, pays, couleur) ; suggestions de saisie ; bonus « appellation » des hypothèses |
| `styles.yaml` | Les styles de vin (« Léger et fruité »…) et leur phrase d'indice | Étape « Quel style de vin ? » ; indices aux invités |
| `aromes.yaml` | Arômes précis de chaque famille de la roue | « Plus précisément » sous la roue des arômes |
| `climats.yaml` | Phrase d'indice pour chaque climat | Indices aux invités |

Règle d'or de l'app (règle 12) : tout ce qui est écrit ici est présenté comme **typique**, jamais
comme une vérité. Un vin qui s'écarte de son profil n'est jamais une faute du dégustateur.

## Comment modifier (sans rien installer)

1. Sur GitHub, ouvrez le dépôt, puis le dossier `web/knowledge/`, puis le fichier voulu.
2. Cliquez sur le crayon ✏️ (« Edit this file »).
3. Modifiez le texte. Respectez l'**indentation de 2 espaces**, et les deux-points après chaque nom de champ.
4. En bas, « Commit changes… » → choisissez **« Create a new branch… and start a pull request »**,
   écrivez en une phrase ce que vous avez changé et pourquoi (source si possible).
5. GitHub vérifie automatiquement la base (encadré « Vérifier la base de connaissances ») :
   - ✓ vert : tout est cohérent ;
   - ✗ rouge : cliquez sur « Details », chaque erreur dit le fichier, l'entrée et quoi corriger.
     Corrigez dans la même branche, la vérification se relance.
6. Le responsable du produit relit et fusionne. L'app en ligne est mise à jour quelques minutes après.

Pour voir le résultat avant de proposer, un développeur peut lancer l'app en local (`npm run dev`) :
chaque fichier modifié est rechargé aussitôt.

## Les champs, fichier par fichier

### `cepages.yaml`

```yaml
- nom: Pinot Noir
  synonymes: [Spätburgunder]       # autres noms, utiles pour reconnaître le cépage partout
  couleur: rouge                   # rouge | blanc
  style: rouge-leger               # une clé de styles.yaml, de la même couleur
  robe: clair                      # rouges : clair | moyen | profond (intensité typique)
  tanins: 2                        # rouges : 1 très discrets → 5 très marqués
  corps: 2                         # 1 très léger → 5 très ample
  acidite: 4                       # 1 très faible → 5 très vive
  familles: [Fruits rouges, Floral, Terreux]    # familles de la roue (voir aromes.yaml)
  aromes: [Cerise, Framboise, Sous-bois]        # arômes précis les plus typiques
  confusions: [Gamay, Cabernet Franc]           # cépages qu'on confond réellement à l'aveugle
  regions: [Bourgogne, Alsace]     # régions françaises (noms de regions.yaml)
  etranger: [Allemagne, États-Unis]             # pays (noms de pays.yaml)
  a_propos: >-
    Deux ou trois phrases pour la fiche cépage, dans un français simple.
```

Les notes de 1 à 5 sont regroupées par l'app en trois niveaux (1-2 faible, 3 moyen, 4-5 marqué)
pour comparer avec ce que le dégustateur a noté.

### `regions.yaml`

```yaml
- nom: Loire
  climat: frais                    # frais | tempere | chaud
  voisines: [Bourgogne, Bordeaux]  # régions qu'on confond volontiers (leurres)
  a_propos: Une phrase sur la région.
  par_couleur:                     # rouge | blanc | rose | petillant
    blanc:
      cepages: [Sauvignon Blanc, Chenin Blanc, Melon de Bourgogne]   # du plus courant au moins courant
      petit_cours: >-
        Deux ou trois phrases pour le Débutant : quels cépages, où, et comment les reconnaître.
```

### `appellations.yaml`

```yaml
- id: fr-aoc-pauillac              # fr-aoc- / fr-aop- / fr-igp- puis le nom sans accents
  nom: Pauillac
  type: AOC                        # AOC | AOP | IGP
  region: Bordeaux
  pays: France
  alias: []                        # autres écritures (« Haut Medoc »)
  alias_faibles: []
  couleurs:                        # la PREMIÈRE couleur écrite est la plus fréquente
    rouge: [Cabernet Sauvignon, Merlot, Cabernet Franc, Petit Verdot]
  doux: true                       # seulement pour les appellations surtout connues en vins doux
```

## La vérification automatique

`npm run check:knowledge` (lancée aussi par GitHub et avant chaque publication) contrôle :

- les valeurs permises (couleurs, climats, notes de 1 à 5, familles de la roue) ;
- que chaque nom cité existe (un cépage cité en confusion, une région, un style) ;
- les doublons.

Elle donne aussi une **liste de travail** (`npm run check:knowledge -- --avertissements`) : les
cépages cités dans les régions ou les appellations mais pas encore décrits dans `cepages.yaml`, du
plus cité au moins cité. C'est un bon point de départ pour enrichir la base.

## Bonnes pratiques

- Une modification = une intention (« ajout du Mondeuse », « révision des cépages du Sud-Ouest »),
  pour une relecture facile.
- Citez la source dans la description de la proposition (cahier des charges INAO, interprofession…).
- Écrivez pour un amateur : phrases courtes, sans jargon, ou en l'expliquant.
- Les petits cours et les textes de présentation ne doivent jamais servir d'indice pendant une
  dégustation à l'aveugle : ils n'apparaissent qu'après un choix du dégustateur.

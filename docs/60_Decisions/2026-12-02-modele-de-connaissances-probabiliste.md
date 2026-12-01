# 2026-12-02 — Un modèle de connaissances qui raisonne : signatures, fréquences, déductions en chaîne

**Statut : adoptée et mise en œuvre (étapes 1 à 4).** Prolonge [la base éditable](2026-12-01-base-de-connaissances-editable.md) et [le moteur de connaissances](2026-12-01-moteur-de-connaissances.md).

## Contexte

- Objectif du produit : une base si riche que l'app accompagne le dégustateur presque aussi bien qu'une IA, sans clé d'API. Une équipe d'œnologues a le temps de l'écrire.
- Aujourd'hui, la base contient de bons faits, mais **l'app ne sait raisonner qu'avec une petite partie d'entre eux** : les notes de 1 à 5 et les familles d'arômes des cépages, plus les cépages par région. Un texte de présentation, ou un champ que l'app ne lit pas (le sol d'une appellation, par exemple), n'a aucun effet sur le formulaire.
- Pour que l'app puisse dire « si, comme tu le dis, c'est un Bordeaux blanc beurré et boisé : as-tu pensé à Pessac-Léognan ? », il lui faut trois choses :
  1. des faits **décrits avec le même vocabulaire que le formulaire** (robe, tanins, texture, boisé, arômes…) ;
  2. une **notion de fréquence** (le Malbec existe à Bordeaux, mais il est rare) ;
  3. un **moteur unique** qui croise les deux et explique ses pistes.

## Proposition

### 1. Un vocabulaire commun : les réponses du formulaire

Chaque fait de la base est exprimé avec les mêmes mots que ce que le dégustateur coche : robe (rubis clair → brun), intensité et texture des tanins (soyeux, veloutés, granuleux…), acidité, corps ou texture (légère → grasse), boisé, minéralité (craie, silex, iode…), maturité du fruit, longueur, familles et arômes précis. La vérification refuse tout autre mot.

### 2. Des « signatures » avec des fréquences en mots simples

Chaque cépage, région, appellation (par couleur) et assemblage porte une **signature** : ce qu'on y observe, et à quelle fréquence. On écrit **toujours / souvent / parfois / rarement / jamais** ; l'app traduit en chiffres. On ne décrit que ce qui distingue ; ce qui n'est pas écrit est considéré comme neutre.

```yaml
# appellations.yaml
- id: fr-aoc-pessac-leognan
  nom: Pessac-Léognan
  frequence: courante            # rare | peu courante | courante | très courante (au restaurant, chez le caviste)
  couleurs:
    blanc:
      cepages: { Sauvignon Blanc: majoritaire, Sémillon: fréquent }
      signature:
        boise: souvent           # élevage en barriques
        texture: { onctueuse: souvent, grasse: parfois, legere: rarement }
        aromes: { Agrumes: souvent, Boisé: souvent, Fruits à chair blanche: parfois }
        mineralite: { fume: parfois }
    rouge:
      cepages: { Cabernet Sauvignon: majoritaire, Merlot: majoritaire, Cabernet Franc: minoritaire }
      signature:
        robe: { Grenat: souvent, Pourpre: parfois }
        tanins_texture: { soyeux: souvent, granuleux: parfois }
        aromes: { Fruits noirs: souvent, Terreux: parfois, Animal: parfois }   # le « fumé, tabac » des Graves
  sols: [graves, sable]
  a_propos: >-
    Le berceau des Graves, au sud de Bordeaux : des rouges fins et fumés, et de grands blancs
    élevés en barriques, gras et vifs à la fois.
```

```yaml
# regions.yaml — la part de chaque cépage, pas seulement sa présence
- nom: Bordeaux
  par_couleur:
    rouge:
      cepages: { Merlot: majoritaire, Cabernet Sauvignon: majoritaire, Cabernet Franc: fréquent,
                 Petit Verdot: minoritaire, Malbec: rare, Carménère: rare }
```

```yaml
# assemblages.yaml — nouveau : les cépages qu'on trouve ensemble
- nom: Grenache – Syrah – Mourvèdre
  cepages: [Grenache, Syrah, Mourvèdre]
  ou: [Rhône, Languedoc, Provence]
  frequence: très courante
  a_propos: Le Grenache donne le fruit et la chaleur, la Syrah la couleur et le poivre, le Mourvèdre la structure.
```

### 3. Un seul moteur, qui raisonne comme un enquêteur

Pour chaque piste possible (cépage, région, appellation, assemblage), l'app part de **sa fréquence** : une piste courante est plus probable qu'une rareté. Puis elle fait **monter ou baisser** la piste selon chaque observation : « souvent » la renforce, « rarement » l'affaiblit, « jamais » l'écarte presque. Elle garde les meilleures, **avec leurs raisons**.

Les déductions s'enchaînent dans les deux sens :

- notes → cépages → régions → appellations : « robe pourpre, tanins granuleux, poivre » → Syrah → Rhône nord → « as-tu pensé à Crozes-Hermitage ? » ;
- choix du joueur → pistes affinées : « Bordeaux » + « blanc » + « beurré, boisé » → Pessac-Léognan devant Entre-deux-Mers (où le boisé est rare) ;
- assemblages : « Grenache » choisi → « il est souvent assemblé avec Syrah et Mourvèdre ».

Chaque piste est présentée comme une **tendance** (règle 12), avec ce qui colle et ce qui s'en écarte.

### 4. Ce que le moteur a le droit de dire, selon le niveau

| | Débutant | Amateur | Confirmé | Expert |
|---|---|---|---|---|
| Pistes proposées | Oui, expliquées simplement, peu nombreuses | Oui, classées, avec raisons | **Seulement s'il demande un indice** | Jamais pendant la dégustation |
| Après la révélation | « Pour comprendre » : ce qui collait, ce qui s'écartait, pour tous | | | |

Anti-révélation inchangée : pendant la dégustation, le moteur ne part que des notes et des choix du joueur, jamais de la vraie bouteille.

### 5. Des cas de test écrits par les œnologues

Pour savoir si la base « marche », les œnologues écrivent aussi des **cas** : « un Margaux typique se décrit ainsi (robe, tanins, arômes) → l'app doit proposer Margaux, ou au moins le Médoc, parmi ses 3 premières pistes ». La vérification les rejoue à chaque modification : on voit tout de suite si un ajout améliore ou dégrade les déductions.

```yaml
# cas.yaml
- nom: Margaux typique
  notes: { type: rouge, robe: Grenat, tanins: marqués, tanins_texture: soyeux, acidite: fraiche,
           aromes: [Fruits noirs, Floral] }
  attendu: { region: Bordeaux, appellation_dans_top: 3 }
```

## Conséquences

- La base change de forme : les profils de 1 à 5 deviennent des signatures (migration automatique, comme pour la base éditable), et les listes de cépages deviennent des parts (majoritaire → rare).
- Le raisonnement actuel (`utils/reasoning.js`), les déductions d'origine et le petit cours sont remplacés par ce moteur unique, testé par les cas des œnologues.
- `sols` et `a_propos` des appellations entrent dans ce modèle : le sol devient comparable à la révélation pour le Confirmé.
- Mise en œuvre proposée par étapes :
  1. le format (signatures, fréquences, assemblages, cas) et sa vérification ; migration de l'existant ;
  2. le moteur et ses explications, branché sur l'écran Hypothèses par niveau ;
  3. un premier lot de contenu de référence (Bordeaux complet, par exemple) pour montrer le résultat aux œnologues ;
  4. un rapport de **couverture** : quelles appellations n'ont pas encore de signature, quels cas échouent.

## Mise en œuvre (2026-12-02)

- Vocabulaire commun : `web/src/data/vocabulary.js` (tous les types : rouge, blanc, rosé, pétillant, orange, clairet).
- Moteur : `web/src/utils/engine.js` — fréquence × signatures ; une région sans signature propre combine celles de ses appellations puis de ses cépages ; une appellation sans signature, celle de ses cépages puis de sa région.
- Nouveaux fichiers : `assemblages.yaml`, `sols.yaml`, `millesimes.yaml`, `producteurs.yaml`, `cas.yaml`.
- Écran Hypothèses : pistes d'origine et « As-tu pensé à… » (Débutant, Amateur), piste sur demande comptée dans l'aide (Confirmé), rien pour l'Expert ; assemblages.
- Révélation : texte de l'appellation, sols comparés au sol supposé, caractère du millésime.
- Étiquette : producteurs connus reconnus, et leur appellation déduite.
- Lot de référence : Bordeaux (région et 33 appellations) ; 16 cas de test, tous réussis.
- Limites connues : les autres régions n'ont encore que des fréquences et des listes de cépages ; les pistes y sont plus floues tant que leurs signatures ne sont pas écrites.
- **2026-12-03** : toutes les régions françaises rédigées par le skill `oenologue` (304 appellations, 63 cépages, 109 cas réussis), contrôlées par les propositions chiffrées tirées des notes Wine Enthusiast ; tout reste « à relire ».

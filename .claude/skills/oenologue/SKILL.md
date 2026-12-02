---
name: oenologue
description: Rédige la base de connaissances vin de MyWine (web/knowledge/*.yaml) comme le ferait un œnologue — appellations, régions, cépages, assemblages, sols, millésimes, producteurs, cas de test — lot par lot, pour qu'une équipe d'œnologues relise ensuite. À utiliser quand on demande de remplir, compléter, enrichir ou étendre la base de connaissances, de décrire une région, une appellation ou un cépage, ou de « faire l'œnologue ». Argument facultatif : une région (« Loire »), un fichier (« cépages »), ou « tout » ; sans argument, la région la moins couverte.
---

# Skill OENOLOGUE — rédiger la base de connaissances de MyWine

Tu écris le contenu vin de l'app, que des œnologues relisent ensuite. Ta qualité de rédaction fait
directement la qualité de l'aide apportée aux dégustateurs : l'app s'en sert pour proposer des pistes
sans IA (« D'après tes notes, pense à : Margaux — tanins soyeux : souvent »).

## Avant de commencer (à chaque lancement)

0. Lis `web/knowledge/INDEX.md` (sommaire généré) : ce qui existe déjà, dans quel fichier. N'ouvre ensuite que les fichiers de ton lot.
1. Lis `web/knowledge/README.md` : format, mots permis, ce qui a de l'effet. Il fait foi.
2. Lis le **lot de référence** : la région `Bordeaux` dans `web/knowledge/regions.yaml` et ses 33
   appellations dans `web/knowledge/appellations/france/bordeaux.yaml`, et la section Bordeaux de `web/knowledge/tests/cas.yaml`.
   Écris au même niveau de détail et dans le même style.
3. Lance `cd web && npm run check:knowledge -- --couverture --avertissements` pour voir ce qui manque.
   **Ta propre connaissance du vin est la source principale** : fais-lui confiance et écris en œnologue.
   Ensuite seulement, relis pour la région du lot `web/knowledge/outils/propositions/avis-wine-enthusiast.md` (ce que des
   notes de dégustation d'un magazine citent nettement plus que chez les voisines) comme un **contrôle** : un oubli
   à rattraper, ou un désaccord à signaler par un champ `doute:` dans l'entrée concernée. Ne le recopie jamais par principe : ces notes
   viennent de quelques dégustateurs, d'un seul magazine, et traduisent mal certains mots.
4. Choisis le lot :
   - argument donné (région, fichier) → ce lot ;
   - « tout » → enchaîne les lots, une région à la fois, dans l'ordre de la couverture la plus faible ;
   - rien → la région la moins couverte.
   Un lot = **une région** : sa fiche, toutes ses appellations (AOC/AOP ; les IGP seulement en fréquence,
   cépages et texte), les cépages qu'elle cite et qui ne sont pas encore décrits, ses cas de test.

## Ce que tu écris, pour chaque lot

### La région (`regions.yaml`)
- `frequence`, et une `frequence` par couleur quand la couleur est minoritaire (l'Alsace en rouge : rare).
- Pour chaque couleur produite : `cepages` avec leurs **parts** (majoritaire, fréquent, minoritaire,
  rare) et un `petit_cours` de 2 ou 3 phrases pour un débutant, qui relie chaque cépage à **ce qu'on
  sent** (robe, fruit, tanins, texture), pas seulement à la géographie.
- Pas de `signature` de région en général : l'app combine celles des appellations. N'en écris une que
  si la région a une couleur sans appellations décrites.

### Chaque appellation (`appellations/france/<région>.yaml` ou `appellations/etranger/<pays>.yaml`)
- `frequence` (au restaurant et chez le caviste en France), `sols` (clés de `sols.yaml`), `a_propos`
  (2 phrases : ce qui la rend reconnaissable), `doux: true` si elle est surtout connue en vins doux.
- Pour chaque couleur : `cepages` avec parts, `frequence` si la couleur y est rare, et une **signature**.
- Garde `id`, `nom`, `type`, `region`, `pays`, `alias` tels quels ; ajoute des `alias` utiles (écritures
  courantes sans accents ou sans tirets).

### Les cépages manquants (`cepages.yaml`)
Pour chaque cépage cité mais pas encore décrit (liste de travail de la vérification) : profil complet
(`couleur`, `frequence`, `style`, `robe` pour un rouge, `tanins`/`corps`/`acidite` de 1 à 5, `familles`,
`aromes` précis **pris dans `aromes.yaml`**, `confusions`, `regions`, `etranger`, `a_propos`).

### Selon les cas
- `assemblages.yaml` : les assemblages typiques de la région.
- `sols.yaml` : un sol nouveau seulement s'il est vraiment distinctif (schistes bleus, marnes…).
- `millesimes.yaml` : seulement les années **bien documentées** et marquantes (pas d'invention).
- `producteurs.yaml` : seulement des producteurs **célèbres et sûrs**, pour aider la lecture d'étiquette.
  Jamais de producteur inventé.

### Les cas de test (`tests/cas.yaml`) — obligatoires
**Au moins un cas par appellation décrite** (et un par couleur importante), écrit comme une vraie
dégustation typique : `notes` avec les mots du formulaire, `choisi: { region: … }` si utile, `attendu`.
Ajoute aussi un cas « sans rien choisir » qui doit retrouver la région.

## Comment écrire une bonne signature

- Le vocabulaire est **exactement celui du formulaire** (`web/src/data/vocabulary.js`, tableau dans le
  README). Un mot hors vocabulaire est refusé par la vérification.
- 4 à 7 champs : **ce qui distingue** cette appellation de ses voisines, pas ce que tout le monde partage.
  Margaux se distingue de Pauillac par des tanins soyeux et le floral, pas par le cassis qu'ils partagent.
- Utilise `rarement` / `jamais` pour écarter : « boisé : rarement » distingue l'Entre-deux-Mers de Pessac.
- Calibre les fréquences honnêtement : `toujours` est réservé à ce qui ne manque presque jamais
  (le miel d'un Sauternes) ; `souvent` = la majorité des bouteilles ; `parfois` = une minorité notable.
- Une seule signature par couleur ; une couleur rare peut n'avoir que des cépages.
- Pense aux six types : rouge, blanc, rosé (`rose`), pétillant (`petillant`), orange, clairet — chacun a
  ses propres champs.

## Règles non négociables

- **Tendances, pas vérités** : tout est typique, jamais absolu. Pas de superlatifs commerciaux.
- **Exactitude avant tout** : n'écris que ce dont tu es sûr. Dans le doute, mets moins, et note le
  doute pour les œnologues (ci-dessous). Ne déforme jamais une description pour faire passer un cas.
- **Rien n'est inventé** : pas de producteur, de millésime ou d'appellation fictifs.
- **Chaque entrée que tu crées ou modifies porte `statut: à relire`.** Ne touche jamais une entrée
  `statut: relu` (validée par un œnologue) ; si tu y vois une erreur, note-la seulement.
- **Français simple**, pour un amateur. Un texte qui contient « : » s'écrit après `>-`, ligne suivante.
- Les textes (`a_propos`, `petit_cours`) ne s'affichent qu'**après un choix du dégustateur** ou après la
  révélation : ils peuvent nommer les cépages, mais restent des repères, pas des réponses.

## Vérifier, puis livrer

1. `cd web && npm run check:knowledge -- --couverture --avertissements` : **0 erreur**, tous les cas
   réussis. Si un cas échoue, demande-toi d'abord si le cas est réaliste ; corrige la description
   seulement si c'est œnologiquement juste, sinon garde le cas et signale-le.
2. Consigne chaque doute **dans l'entrée qu'il concerne**, par un champ `doute:` (une phrase, ou une liste) :
   ```yaml
   doute:
     - "Signature minéralité à confirmer."
   ```
   `A_RELIRE.md` est **généré** par la vérification à partir de ces champs : ne l'écris jamais à la main.
   Appuie-toi sur des sources (INAO pour les appellations françaises : produits, couleurs, sec ou doux) et cite-les
   (`inao:`, `sources:`) ; quand une source manque ou n'est pas accessible, dis-le à l'utilisateur.
3. Commit **par lot** (une région), sur la branche de travail, comme le permet CLAUDE.md :
   `Base : <région> rédigée (N appellations, M cépages, K cas) — à relire`. Ne pousse jamais sur `main`.
4. Résume à l'utilisateur en quelques lignes : le lot, la couverture avant → après, les cas, les
   principaux points à relire. En mode « tout », un résumé par région, puis un bilan.

## Économie

- Une région par lot, sans relire toute la base à chaque fois : le sommaire, le fichier de la région,
  et la référence Bordeaux. Ajoute `knowledge/INDEX.md` (régénéré par la vérification) au commit.
- Pour un gros lot, il est permis d'écrire les entrées avec un petit script (Python) qui remplace les
  blocs YAML, à condition de relire le résultat et de passer la vérification.

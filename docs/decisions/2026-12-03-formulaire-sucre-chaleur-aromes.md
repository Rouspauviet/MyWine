# 2026-12-03 — Combler les trous du formulaire : sucre, chaleur, effervescence, arômes

**Statut : adoptée.** Complète les [grammaires de dégustation](../grammaires.md).

## Contexte

Le formulaire ne permettait pas de dire qu'un blanc est moelleux ou liquoreux, ni qu'un rouge est doux
(Porto, Banyuls), ni de noter la chaleur de l'alcool, un des meilleurs indices du climat. Un pétillant ne
pouvait être ni rouge ni perlant ; 34 arômes cités par les fiches cépage (pétrole, olive noire, garrigue,
fleur d'oranger…) ne pouvaient pas être cochés : le moteur ne pouvait donc pas s'en servir.

## Principes

- **Ajouter sans alourdir** : chaque nouveau champ est facultatif, une seule question courte, en jauge
  (un toucher) ; le Débutant ne voit que ce qui l'aide vraiment à trouver la région.
- **L'ordre suit la bouche** : on perçoit le sucre dès l'attaque, la chaleur en fin de bouche. Les champs
  s'insèrent à ces moments-là, pas en fin de liste.
- **Chaque réponse sert au raisonnement** : le moteur et l'aide « raisonner » s'en servent tout de suite,
  sans que les œnologues aient à tout réécrire (déductions tirées de ce que la base sait déjà).
- **La roue ne grossit presque pas** : les nouveaux arômes vont dans les familles existantes (ils
  apparaissent dans « Plus précisément ») ; seule une famille est ajoutée au blanc, au rosé et au pétillant.

## Décision

### Nouveaux champs (étape Structure)

| Type | Champ | Valeurs | Place | Débutant |
|---|---|---|---|---|
| Blanc | **Sucrosité** | Sec · Demi-sec · Moelleux · Liquoreux | en premier (l'attaque) | oui |
| Rouge | **Sucrosité** | Sec · Légèrement sucré · Doux | après la longueur, discrète (« rarement sucré ») | non |
| Rouge, blanc, rosé | **Chaleur (alcool)** | Légère · Équilibrée · Chaleureuse · Brûlante | avant la longueur | oui (rouge, blanc) |
| Pétillant | **Effervescence** | Perlant · Pétillant · Mousseux | en premier, avant la finesse des bulles | oui |
| Blanc | **Perlant** | une case « Petit perlant » | en dernier | non |

Le rosé avait déjà sa sucrosité. Acidité du rouge : ajout de **Vive** (Nebbiolo, Barbera, Pinot de climat frais).

### Robe et arômes

- Pétillant : robes **Rosé soutenu** et **Rouge violacé** (Lambrusco, Bugey-Cerdon).
- Familles ajoutées : **Pâtisserie** au blanc (beurre, brioche, noisette — l'élevage sur lies), **Épices** au
  rosé, **Floral** au pétillant.
- Arômes précis ajoutés dans leur famille : les 34 cités par les fiches cépage. La vérification de la base
  refuse désormais un arôme de fiche cépage qu'on ne peut pas cocher.

### Ce que le moteur en déduit (sans réécrire la base)

- **Sucre** : une appellation marquée `doux` attend un vin moelleux ou liquoreux (doux pour un rouge) ; une
  autre attend un vin sec. Une signature écrite par un œnologue l'emporte toujours.
- **Chaleur** : une région ou un pays attend la chaleur de son climat (chaud → chaleureuse, frais → légère) ;
  un cépage, celle de son corps (le Grenache chauffe, le Pinot Noir non).
- **Raisonner** : la chaleur entre dans le penchant climat (« une finale chaleureuse, donc plutôt un climat
  chaud ») ; pour un vin doux, le miel et la robe or ne sont plus lus comme des signes d'âge. Les régions
  et appellations de vins doux viennent des pistes du moteur, pas d'un texte écrit dans le code (règle 10).

### Complément (même jour) : trous trouvés par les vins de référence

- **Fumé** ajouté aux arômes minéraux (Pinot Gris, Etna, Pouilly-Fumé).
- **Oxydatif** ajouté à la roue du rouge (noix, rancio : Porto Tawny, Banyuls traditionnel) — 10 parts.
- **Terreux** ajouté à la roue du blanc (sous-bois, champignon, truffe : vieux blancs) — 12 parts, testé lisible sur iPhone.
- Arômes propres à une couleur (`seulement_rouge` / `seulement_blanc` dans `aromes.yaml`) : l'olive noire, la tomate
  séchée, le cèdre, la mine de crayon et l'humus ne sont plus proposés pour un blanc ; la pomme blette et le curry
  pas pour un rouge.

### Bandeau « nouvelle version prête »

Quand le téléphone a reçu une mise à jour en arrière-plan, l'**accueil** affiche « Une nouvelle version est
prête — toucher pour l'ouvrir ». Seulement à l'accueil : il ne recouvre rien et ne coupe jamais une
dégustation. Sans toucher, la nouvelle version s'ouvre au prochain lancement.

## Conséquences

- Les fiches existantes restent valables : un champ absent est « non noté ».
- Le Débutant voit au plus deux questions de plus (sucrosité du blanc, chaleur) ; le Confirmé et l'Expert
  voient tout.
- Base : `sucrosite`, `alcool`, `effervescence`, `perlant` deviennent des mots de signature permis.

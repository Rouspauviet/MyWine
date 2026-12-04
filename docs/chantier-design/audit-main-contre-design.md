# Audit : `main` contre `design` (2026-12-04)

Pas de recul demandé par l'utilisateur : « on a perdu en simplicité, en lisibilité sur certains sujets. La carte est
dans un carré, les taches de vin sont dans des carrés. Ce orange est très très prégnant. »

Méthode : les deux branches construites et servies côte à côte, mêmes vins (8 bouteilles publiques), 11 écrans en
375 px. Skills invoqués : `redesign-existing-projects` (grille d'audit), `minimalist-ui` (retenue : un geste fort par
écran, compter surfaces, boîtes et couleurs), `frontend-design` (critique sur captures, liste des tics).

## Mesure : la place de la couleur

Part de l'écran (au-dessus de la ligne de flottaison) couverte par la couleur principale.

| Écran | `main` (bordeaux) | `design` (terre cuite) |
|---|---|---|
| Accueil | 7 % | 28 % |
| Avant de goûter | 7 % | 0 % |
| Dégustation (Structure) | 4 % | 23 % |
| Comparaison | 6 % | 19 % |
| Fiche | 0 % | 21 % |
| Journal | 0 % | 30 % |
| Mon palais | 0 % | 18 % |
| Souvenir | 6 % | 24 % |
| La table (hôte) | 0 % | 29 % |
| Réglages | 0 % | 11 % |
| Cépage | 0 % | 13 % |

Sur `main`, la couleur marque l'action (le bouton principal). Sur `design`, elle couvre un quart de chaque écran,
quel que soit son contenu. Le nombre de boîtes, lui, a baissé (le kit de cartes a disparu) : la perte de simplicité
ne vient pas des cartes, elle vient de la couleur et des plaques.

## Ce que `design` a gagné (à garder)

- La typographie : Gloock pour les titres, Instrument Sans pour le texte, plus de capitales ni de points médians
  (sauf une exception, ci-dessous).
- Le journal en livre de cave : rangées numérotées (N°), sans boîte ni badge ; il se lit mieux que les cartes de `main`.
- La fiche sans encadrés : sections à titre, lignes fines.
- L'action à l'encre, une seule par écran.
- Les gestes : bandes arrachées à la révélation, longueur doigt posé, carte des saveurs pendant la dégustation.

## Ce que `design` a perdu

1. **La couleur n'est plus un moment, c'est un papier peint.** Le champ terre cuite revient sur dix écrans sur onze.
   Répété partout, il ne désigne plus rien. La règle « la couleur est un champ entier » a été appliquée comme
   un gabarit d'écran, alors que `minimalist-ui` demande un seul geste fort par écran et `frontend-design` de
   « dépenser son audace à un seul endroit ». Sur Réglages, le champ ne porte qu'un titre : décor pur.
2. **Des carrés dans des carrés.** Sur le champ, la carte était illisible ; je l'ai posée sur une plaque de lin. Ça a
   donné trois couches (feuille, champ, plaque) pour la carte du journal, le nuancier des robes et le QR code. C'est
   un correctif posé sur un choix discutable : le vrai problème était de mettre la carte sur la couleur.
   Sur `main`, la carte de France est posée sur la page, sans cadre.
3. **Le nuancier ressemble à une palette de couleurs.** Huit taches identiques rangées dans une plaque blanche, sans
   nom de vin : on voit des pastilles, pas des vins.
4. **Mon palais est moins lisible.** Sur `main`, « Ce que je bois » se lit en deux secondes (barres rouge et blanc,
   cépages les plus goûtés). Sur `design`, la carte sous brouillard empile les noms (Gamay, Bobal, Cabernet Franc,
   Cabernet Sauvignon se chevauchent) et demande d'apprendre à lire une carte avant de comprendre.
5. **La comparaison répond moins vite à « ai-je juste ? ».** Sur `main`, le tableau hypothèse et réalité est à l'écran
   dès l'arrivée. Sur `design`, le bilan est dans le champ, puis la carte des saveurs ; le tableau passe sous la
   ligne de flottaison.
6. **La dégustation crie la consigne.** Une phrase de trois lignes en Gloock sur fond terre cuite occupe un quart de
   l'écran avant le premier choix. Sur `main`, l'étape commence tout de suite.
7. **L'accueil est plus chargé.** Deux grandes tuiles texturées, une étiquette décorative (« N° 9 » et ses filets),
   et **« DÉGUSTER » en capitales au-dessus du titre** : un tic interdit, resté en place. « À plusieurs » n'est plus
   visible depuis l'accueil.
8. **Avant de goûter** : les niveaux, présentés sur `main` en liste avec leur description, sont devenus un
   contrôle segmenté qui n'en montre qu'une, et qui passe sur deux lignes depuis mon changement d'hier pour la
   grande taille de texte (régression). Les deux liens du bas sont en terre cuite : la couleur sert d'accent, contre
   la règle.
9. **Écran Cépage** : contenu identique à `main` ; la seule différence est le champ coloré. Coût sans gain.

## Recommandation

Garder la typographie, l'encre, le livre de cave, la fiche sans boîtes et les gestes. **Rendre la couleur rare** :

- **Lin partout** ; titre en Gloock à l'encre, sans champ.
- **La terre cuite seulement là où il se passe quelque chose**. Deux candidats : la révélation (la bouteille
  masquée qu'on dépouille) et la tuile « Déguster à l'aveugle » de l'accueil.
- **Cartes et taches posées directement sur le lin**, sans plaque ni cadre. Le nuancier, s'il reste, se range avec
  les vins (une tache à côté de chaque nom), ou disparaît.
- **Comparaison** : le tableau d'abord, la carte ensuite.
- **Mon palais** : d'abord ce qui se lit (ce que je bois, mes cépages), la carte ensuite, sans noms superposés.
- **Dégustation** : la consigne en une ligne de texte courant, pas un titre.
- Corriger tout de suite : « DÉGUSTER » en capitales, les liens terre cuite, les niveaux sur deux lignes.

## Vérification sur captures, après la « couleur rare » (2026-12-04)

Parcours capturé en 375 px : révélation (début, pays, milieu, fin), comparaison qui suit, étapes 1 à 3, journal
vide, entraînement, souvenir, rejoindre, à plusieurs. Erreurs trouvées et corrigées :

- **Étiquette de la révélation** : à mi-parcours, « Saint-Joseph » passait sur deux lignes et chevauchait « Rhône »
  (la ligne pouvait rétrécir sous son texte). Les lignes ne rétrécissent plus, le nom est plus petit tant que
  l'étiquette n'est pas complète.
- **« Toi » à l'encre** depuis que `--primary` est l'encre : il se confondait avec les points des cépages. « Toi »
  porte maintenant la terre cuite partout (carte, glissières, légendes) : la seule couleur hors révélation, et
  elle te désigne.
- **La carte des saveurs gardait son cadre** (fond et filet) : elle est posée sur le lin, sans cadre.
- **Le zoom de la carte de France** à la révélation se coupait en rectangle : il se fond dans le lin.
- **Tics restants** : « → » dans « Un autre » et « Ouvrir l'invitation », le libellé « Mémoriser un vin » au-dessus
  du titre, le tiret dans « Intensité aromatique — 3/5 ». Retirés.

Constaté sans correction (à trancher) : la comparaison empile cinq actions en bas (près de 40 % de l'écran) ; les
noms de cépages se tassent autour de « Toi » quand trois voisins sont proches ; les en-têtes secondaires
(Rejoindre, À plusieurs, Souvenir) restent en petit texte alors que les principaux sont en Gloock.

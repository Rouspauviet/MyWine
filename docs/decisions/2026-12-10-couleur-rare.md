# 2026-12-10 — La couleur devient rare

## Contexte
Audit `main` contre `design` du 2026-12-04 ([audit](../chantier-design/audit-main-contre-design.md)) : la terre cuite
couvrait 11 à 30 % de chaque écran (0 à 7 % pour le bordeaux de `main`). Le champ coloré, répété sur dix écrans, ne
désignait plus rien ; pour rester lisibles sur la couleur, cartes, robes et QR code étaient posés sur des plaques de
lin (des carrés dans des carrés). Mon palais et la comparaison se lisaient moins vite que sur `main`. L'utilisateur
a validé la recommandation : « rendre la couleur rare ».

## Décision
- **Une seule page de lin** par écran : titre en Gloock à l'encre, puis ce qui identifie l'écran, puis le contenu.
  Plus de champ coloré ni de feuille arrondie par défaut.
- **La terre cuite en champ entier, à deux endroits seulement** : la révélation (la bouteille qu'on dépouille de ses
  bandes) et la tuile « Déguster à l'aveugle » de l'accueil. Ailleurs, ce qui est choisi ou actionnable s'écrit à
  l'encre (`--primary` devient l'encre).
- **Rien dans des plaques** : la carte du journal, la carte des saveurs et les robes sont posées sur le lin. Le QR
  code garde son fond clair (il en a besoin pour être lu).
- **Comparaison** : le tableau « tes hypothèses, la réalité » d'abord, la carte et la leçon de goût ensuite.
  Adapte la décision 2026-12-06-comparaison-gout-d-abord.
- **Mon palais** : « Ce que tu bois » d'abord (répartition, robes, cépages les plus goûtés), les cartes ensuite.
- **Dégustation** : la consigne tient en une ligne de texte courant, plus en titre.
- **Accueil** : « Déguster à l'aveugle » sans capitales au-dessus, sans trame ; l'étiquette « Me souvenir » posée sur
  la page, sans tuile.

## Conséquences
- `tokens.css` : `--primary*` à l'encre ; `--field` reste la terre cuite. `app.css` : `.landscape` est lin par
  défaut, `.landscape.on-field` porte le champ (seule `RevealSequence` l'utilise).
- `test:ecrans` : la vérification d'ordre de la comparaison suit le nouvel ordre.
- Pour tout nouvel écran : pas de champ coloré sans un moment qui le justifie, et jamais de cadre pour rendre un
  élément lisible sur la couleur.

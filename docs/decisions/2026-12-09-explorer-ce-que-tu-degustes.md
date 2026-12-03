# Explorer ce que tu dégustes : fil rouge, direction terre cuite et lin, nouvel accueil

**Statut : validée par l'utilisateur le 2026-12-03 (chantier design, branche `design`).**

## Contexte

Le chantier design (docs/chantier-design/PLAN.md) repart du pourquoi : « Oser déguster, en parler, et apprendre à se
connaître, un verre après l'autre ». Après l'atelier, trois pistes visuelles et douze idées d'expérience, l'utilisateur a
choisi une direction, un accueil et un fil rouge. Pistes écartées : le verre animé (qualité jugée insuffisante), le
personnage dessiné par nous (confié à un illustrateur, pour le crapaud seulement).

## Décision

1. **Fil rouge : « Explorer ce que tu dégustes ».** La carte des saveurs devient la colonne de l'app :
   - déguster : on situe son vin sur la carte, à mesure des notes (sans rien sur la vraie bouteille, règle 5) ;
   - révéler : on découvre où était le vrai cépage, et ses voisins ;
   - Mon palais : une carte sous brouillard que chaque verre lève ; au bord, ce qui est à essayer ;
   - à plusieurs : chacun pose son vin sur la même carte, sans classement.
2. **Direction visuelle « terre cuite et lin »** : fond lin `#F4EDE4`, encre brune `#2E211A`, terre cuite `#A4532F`,
   lin foncé `#E6D8C5`, papier d'étiquette `#FBF6EE`. La couleur est un champ entier, pas un accent.
3. **Polices embarquées** : Gloock (titres, noms de vins et de cépages) et Instrument Sans 400, 500, 600 (texte) ;
   78 Ko, hors ligne.
4. **Accueil** : seulement deux choix, en verbes, et deux liens.
   - « Déguster à l'aveugle » : champ terre cuite, une bouteille dont l'étiquette est masquée par des bandes de papier ;
     « Seul ou à plusieurs » ;
   - « Me souvenir » : une étiquette de vin (double filet, vignette de château au trait, numéro du prochain vin du
     journal), « Prendre une photo de l'étiquette » ;
   - « Journal » et « Mon palais » ; les réglages restent en haut.
   - Ni nom d'app, ni phrase de présentation : le nom **Gumi** reviendra quand son logotype sera dessiné.
   - « À plusieurs » s'ouvre depuis l'écran qui précède la dégustation.

## Conséquences

- Les jetons de `tokens.css` changent de valeurs (mêmes noms) : tout l'app passe d'un coup à la nouvelle palette.
- Les écrans sont repris un par un (lots du chantier), en commençant par l'accueil, puis la carte des saveurs :
  dégustation, révélation, Mon palais.
- Routes, clés de stockage et formats de liens inchangés (règle 11).

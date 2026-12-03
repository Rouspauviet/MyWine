# Phase 2 — Trois directions visuelles

Méthode frontend-design : partir du sujet, poser un plan (couleurs, typo, mise en page, principes), le relire contre
les réflexes génériques, puis dessiner. Écrans témoins : Accueil, un moment de dégustation à l'aveugle, Révélation
(et début de la leçon), Journal. Maquettes : canevas, page « Directions ».

## Le sujet, avant le style

- **Qui** : des amateurs, souvent à table, le soir, entre amis ; un verre dans une main, le téléphone dans l'autre.
  → Tout ce qui se touche vit dans la moitié basse, à portée de pouce ; des cibles larges ; peu à lire.
- **Quoi** : deviner un vin (un jeu bienveillant, qui apprend) ; garder un souvenir (un objet qu'on aime revoir).
- **Le monde du vin** donne ses propres matières : la robe (la couleur du vin), l'étiquette, le carnet de dégustation,
  la table, la cire du bouchon, le verre. Le reste de l'app (réglages, listes) doit s'effacer.
- **Contraintes produit** : hors ligne, données locales, iPhone/Safari ; polices embarquées (titres et texte) ≤ 120 Ko au total ;
  pas de mode sombre. Poids mesurés (woff2 latin, par graisse) : Familjen Grotesk 12 Ko, Instrument Sans 17 Ko,
  Fraunces 18 Ko, Newsreader 23 Ko, Schibsted Grotesk 25 Ko, Zilla Slab 26 Ko.
- **Gardé de l'existant** : logogramme en anneau d'encre, gouttes de robe, roue des arômes, carte des saveurs, ton.

## A · Encre — le carnet, où seul le vin a de la couleur

- **Couleurs** : papier `#FBFAF8` (presque blanc, neutre, pas crème) · encre `#1A1614` · graphite `#5C5550` ·
  filet `#E2DED9`. **Aucune couleur d'interface** : la seule couleur est celle du vin (les gouttes de robe).
- **Typo** : Newsreader 400 et 600 (titres, noms de vins ; 46 Ko) + Instrument Sans 400 et 600 pour le texte (34 Ko) : 80 Ko.
- **Mise en page** : une colonne alignée à gauche, marges de 24 px, des filets au lieu de cartes, un grand nom de vin.
- **Juste / proche / à revoir** sans couleur : ● ◐ ○ à l'encre.
- **Élément mémorable** : la note de dégustation **s'écrit en phrase** pendant qu'on touche les mots
  (« Une robe rubis, un nez intense de fruits noirs… ») — le formulaire devient un texte.
- **Curseurs** (design-taste) : originalité 3 · mouvement 2 · densité 4. Proche de minimalist-ui.
- **Risque relu** : la presse en colonnes à filets fins (réflexe 3) → une seule colonne aérée, formes de robe organiques.

## B · Robe — la couleur du vin est l'interface

- **Couleurs** : blanc `#FFFFFF` · encre `#17120F` · gris `#6B625C` · pourpre lie-de-vin `#5A1640` (identité, quand aucun
  vin n'est en jeu) · **et la robe de chaque vin** en grands aplats.
- **Typo** : Familjen Grotesk 400, 500, 600 et 700 pour tout (48 Ko), grande et serrée en titre.
- **Mise en page** : des champs de couleur pleine largeur, des formes arrondies (la goutte), une action principale pleine
  largeur en bas.
- **Élément mémorable** : à la révélation, **la robe du vin envahit l'écran** ; le journal est un **nuancier** de tout
  ce qu'on a bu.
- **Curseurs** : originalité 7 · mouvement 6 · densité 3.
- **Risque relu** : des tuiles identiques (réflexe 4) → les tuiles du journal varient en taille (coups de cœur plus grands).

## C · Table — la dégustation à l'aveugle comme un jeu de cartes

- **Couleurs** : vert bouteille `#173A2F` (la table, le verre) · papier `#FFFDF8` (les cartes) · encre `#1B1B18` ·
  rouge cire `#B3261E` (le sceau à briser) · sauge `#8FA89A`.
- **Typo** : Zilla Slab 600 et 700 (52 Ko), des cartes à jouer + Instrument Sans 400 et 600 pour le texte (34 Ko) : 86 Ko.
- **Mise en page** : une carte = une question ; la pile se devine derrière ; grandes réponses en 2 × 2 dans la zone du pouce.
- **Élément mémorable** : la **révélation = briser le sceau de cire** puis retourner la carte de la bouteille.
  À plusieurs, chacun a son paquet ; jamais de classement entre joueurs.
- **Curseurs** : originalité 6 · mouvement 6 · densité 3.
- **Risque relu** : fond sombre + accent vif (réflexe 2) → le vert est celui du verre de bouteille, le rouge ne sert
  qu'au sceau, les cartes restent claires et lisibles.

## Ce qui vaut pour les trois

Rien sous 13 px · contraste ≥ 4,5 · cibles ≥ 44 px · « optionnel » n'est plus écrit à chaque champ · une seule action
dominante par écran · pas d'étiquettes en capitales ni de points médians décoratifs.

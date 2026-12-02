# Logogramme MyWine

`logogramme.svg` est la source de l'icône de l'app (`web/public/icon-512.png`, `icon-192.png`,
`apple-touch-icon.png`, rendues depuis ce fichier, 24 couleurs, 2 à 7 Ko).

Le rond laissé par un verre sur la page du carnet, tracé comme un logogramme à l'encre : un cercle
ouvert (la question, l'intrigue de la dégustation à l'aveugle) et une goutte détachée (le point de la
question, la première goutte). Couleurs : `--primary` (#6B2D3E) sur `--bg` (#F8F5F0), liseré `--primary-mid`.

Dans l'app : composant `web/src/components/Logogram.jsx` (même dessin, généré dans le code, une trace unique par graine) — accueil, révélation, journal ; voir la [décision](../../60_Decisions/2026-12-03-logogramme.md).

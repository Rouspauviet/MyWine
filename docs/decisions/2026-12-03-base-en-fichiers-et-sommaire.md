# 2026-12-03 — La base en un fichier par région et par pays, avec un sommaire généré

**Statut : adoptée.** Prolonge [la base éditable](2026-12-01-base-de-connaissances-editable.md).

## Contexte

`appellations.yaml` avait atteint 426 Ko (447 appellations, ~120 000 tokens) : impossible à lire d'un bloc pour
un agent, difficile à relire pour un œnologue qui ne connaît qu'une région, et des diffs illisibles. Aucun
sommaire ne disait ce que contient la base sans tout ouvrir.

## Décision

1. **Un fichier par région française et par pays** : `web/knowledge/appellations/france/<région>.yaml` et
   `web/knowledge/appellations/etranger/<pays>.yaml` (nom en minuscules, sans accents). Le Vin de France a le sien
   (`france/vin-de-france.yaml`). La vérification refuse une appellation rangée dans le mauvais fichier.
2. **L'app voit toujours une seule liste** : `import appellations from '…/appellations/*.yaml'`, que Vite et Node
   lisent pareil (`web/scripts/knowledge-dir.mjs`) ; France d'abord, puis l'étranger, par ordre alphabétique.
   Aucune donnée ni aucun écran ne change.
3. **Un sommaire généré**, `web/knowledge/INDEX.md` (~20 Ko) : fichiers, appellations par fichier avec type et
   couleurs, régions et pays décrits, cépages, sections des cas. Réécrit par `npm run check:knowledge` (donc à
   chaque build) ; la vérification en ligne échoue s'il n'est pas à jour. On ne l'écrit jamais à la main.
4. **Un agent lit le sommaire d'abord**, puis seulement les fichiers de son lot.

## Conséquences

- Relire ou compléter une région = ouvrir un fichier de 10 à 90 Ko au lieu de 426 Ko.
- Les autres fichiers de la base (cépages, régions, pays, cas) restent d'un seul tenant : ils sont 10 fois plus petits.

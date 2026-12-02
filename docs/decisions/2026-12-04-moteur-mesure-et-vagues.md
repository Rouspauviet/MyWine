# Moteur : mesurer avant de régler — BASE, température, vagues

**Statut : mesuré le 2026-12-02 — aucun réglage du moteur changé (aucun gain établi).**

## Contexte

Chantier « modèle probabiliste » : faut-il recaler BASE et la température T, passer les fiches cépage du
moteur en continu (cloche ou vague, comme l'affichage depuis la v4.7), et faire de même pour les régions et pays ?
Règle posée : aucune modification sans mesure.

## Méthode — `npm run mesure:moteur` (mode projet, jamais chargé dans l'app)

- **Données** : les 469 vins de référence utilisables (`knowledge/tests/references/`), pas les cas de `cas.yaml`,
  qui ont été ajustés pour passer.
- **4 tâches**, celles de l'app : origine au niveau Débutant, origine avec toutes les notes, cépage principal une
  fois l'origine choisie, appellation une fois l'origine choisie (1 797 questions).
- **Mesures** : bonne réponse en tête et dans les 3 premières ; *log-loss* (la surprise moyenne devant la bonne
  réponse, calculée sur toutes les pistes et non sur les premières) ; justesse des « pistes fortes » ; écart de
  calibration (la confiance affichée face à la justesse réelle).
- **Contre le surajustement** : réglages choisis sur 4/5 des lieux d'origine et jugés sur le 5e (validation croisée
  par lieu) ; intervalle de confiance à 95 % par bootstrap sur les lieux. Un gain dont l'intervalle contient 0
  n'est pas établi.
- **Réglages rendus variables** dans `utils/engine.js` (`PARAMS`, `resetEngine`) ; leurs valeurs par défaut sont
  celles d'avant : les résultats de l'app sont identiques (vérifié par `check:knowledge`).

## Résultats

| Essai | Résultat | Verdict |
|---|---|---|
| BASE ∈ 0,1…0,6 · plancher ∈ 0,01…0,06 · T ∈ 0,6…3 | le meilleur est le réglage actuel (0,3 · 0,01 · 1) ; gain en validation croisée −0,014 [−0,05 ; 0,01] | **ne pas changer** |
| Parts des pistes calculées sur toute la liste au lieu des 9 premières | justesse des « pistes fortes » quasi identique | **ne pas changer** |
| Fiche cépage en **cloche** (σ 0,7…2,2) | meilleure à σ 1,3 : équivaut aux crans actuels ; gain 0,019 [−0,006 ; 0,036] | pas établi |
| Fiche cépage en **vague** (tirée des appellations) | tâche cépage nettement moins bonne : −0,083 [−0,18 ; −0,01] | **rejeté** |
| Débordement des signatures, un seul réglage | l'origine veut des signatures tolérantes (0,6–0,75), l'appellation tranchées (0,25–0,35) | compromis actuel 0,45 |
| Deux largeurs : lieux 0,6, le reste 0,45 | origine : top 1 37→39 %, « piste forte » juste 44→47 % ; gain 0,075 [−0,02 ; 0,15] | prometteur, pas établi |

## Ce qu'on en apprend

- **Les crans actuels sont déjà une cloche large.** Leur tolérance (voisin à 0,4, puis × 0,45 par cran) est ce
  qu'il faut à des dégustateurs dont la perception varie d'un cran : une cloche étroite ou centrée sur la fiche
  fait moins bien. Le passage au continu a du sens pour *montrer* l'incertitude, pas pour mieux deviner.
- **La vague trahit les cépages d'assemblage** : Syrah, Grenache et Mourvèdre héritent de la signature des
  mêmes vins du Rhône, donc ils se ressemblent dans le moteur, alors que la fiche les distingue. Elle reste juste
  pour l'affichage d'une appellation, pas pour départager des cépages.
- **La confiance affichée est honnête** (écart de calibration de 3 à 9 points), mais le mot est généreux :
  une « piste forte » d'origine n'est juste que 44 à 46 % du temps. Piste de produit, à décider : relever le seuil
  ou dire « piste probable ».
- **469 vins ne suffisent pas** à établir des gains de cet ordre, et ils ont été écrits par la même main que la
  base. La prochaine étape utile n'est pas un nouveau réglage, ce sont des données indépendantes (dégustations
  réelles, exportées volontairement et sans donnée personnelle — décision à prendre).

## Conséquences

- Le moteur de l'app ne change pas. L'outil et les réglages encore utiles restent (base, plancher, température,
  largeurs `decay` / `decayPlace`, sucre des cépages), pour remesurer à chaque évolution de la base. Les variantes
  écartées (fiche en cloche ou en vague, sucre en tout-ou-rien, sucre gradué des régions) ont été retirées du code
  le 2026-12-02 : leurs résultats restent ici.
- 11 fiches cépage ont été recalées à part (contenu, `A_RELIRE.md`) ; la mesure a été faite après.
- À rejouer quand des données indépendantes existeront : « lieux plus tolérants » d'abord.

## Suites (2026-12-02)

- Libellé : « piste forte » devient « piste la plus probable », réservé à la première piste (validé).
- Partage anonyme des dégustations pour mesurer le moteur : **écarté**. Un envoi (par fichier ou vers un service)
  ouvrirait une surface d'attaque (données injectées, adresse de collecte publique dans un dépôt public) et
  romprait la règle 1. Le moteur reste mesuré sur les vins de référence.
- Régions et pays : un sucre gradué (part de vins doux parmi leurs appellations) n'apporte rien, gain nul sur
  toutes les tâches — ils tiennent déjà compte du sucre appellation par appellation. Réglage gardé (`sweetPlace`).

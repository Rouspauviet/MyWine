# Carte des saveurs v2 : peu de taches, toutes nommées, à la couleur du vin

**Statut : validée le 2026-12-02 — en ligne en v4.8.0.** Mon palais retrouve une carte (une seule tache, « Ce que tu aimes ») : [mon-palais-ce-que-tu-aimes](2026-12-06-mon-palais-ce-que-tu-aimes.md). Placement des cépages revu : [carte-placee-par-cepage](2026-12-05-carte-placee-par-cepage.md).

## Contexte

La carte v4.7 additionne les taches floues de tous les cépages : on y lit une grande masse bordeaux qui
ne veut rien dire (on ne peut pas savoir ce qu'elle est), bordeaux même pour les blancs, et trop étalée.
Question plus large : une carte pour les rosés, les bulles, avec raisins blancs et noirs ?

## Ce que la carte doit faire

Répondre à une seule question : **« à quoi ressemble ce cépage en bouche, et avec quoi le confond-on ? »**
Selon l'écran, la question change de sujet :

| Écran | Ce qu'on y cherche | Taches | Points nommés |
|---|---|---|---|
| Révélation | où était le vrai cépage, où était ma piste, où était ma perception | le vrai cépage (pleine) + ma piste (pointillé) | ces deux, plus quelques repères |
| Fiche cépage | ce cépage et ceux avec qui on le confond | le cépage (pleine) + ses voisins (contour léger) | ces cépages, plus quelques repères |
| Aveugle, en cours (« Toi ») | les cépages proches de ce que je sens — rien sur la bouteille (règle 5) | aucune | mes pistes |
| Mon palais | ce que j'ai bu | aucune (points à la taille du nombre de bouteilles) | ceux bus, plus quelques repères |

## Décision proposée

1. **Une tache = un cépage nommé.** Plus de fond de taches anonymes. Au plus deux ou trois taches à la fois ;
   tous les autres cépages sont de petits points, et seuls les plus courants sont nommés (6 à 8 repères), sans
   chevauchement et dans le cadre — les autres restent touchables.
2. **Des taches plus serrées et mieux dessinées** : un contour net au cœur (1 écart-type : « la plupart de ces
   vins »), un dégradé qui s'éteint juste après. Plein = la bonne réponse ; pointillé = ta piste.
3. **La couleur du vin, pas celle de la marque** : rouge pour les rouges, or pour les blancs, rose pour les rosés
   (jetons `--wine-*` existants, avec un contour plus foncé pour le contraste sur fond crème). « Toi » est un point
   d'encre, sans couleur de verdict.
4. **Les vins doux sortent des cartes des vins secs.** Sauternes étirait le Sauvignon et le Sémillon vers
   « ample » : un liquoreux n'est pas un blanc sec ample. (Une carte des vins doux pourra venir plus tard.)
5. **Chaque carte est cadrée sur ses cépages** (au lieu d'une échelle fixe de 0,5 à 5,5) : les rouges, serrés au
   centre, prennent toute la place. Le cadrage reste le même d'une visite à l'autre pour une couleur donnée,
   pour qu'on apprenne la géographie de la carte.
6. **Une carte par type de vin dégusté, avec les raisins qui le font, blancs ou noirs.** Les axes viennent du
   formulaire de chaque type (tanins pour un rouge, vivacité pour un rosé ou des bulles) : une seule carte pour
   tout mélangerait des mesures différentes. Un raisin y figure s'il compte dans des appellations de ce type :
   le Pinot Noir apparaît sur les rouges, les rosés et les bulles ; le Chardonnay sur les blancs et les bulles.
   Point plein = raisin noir, anneau = raisin blanc. Un blanc de noirs se lit ainsi sur la carte des bulles.
   - **Rouges, blancs** : prêts.
   - **Rosés** : possibles dès maintenant (15 cépages), carte maigre mais juste.
   - **Bulles** : pas encore — seules 6 signatures de pétillants décrivent le corps. Il faut d'abord écrire le corps
     et la vivacité des ~20 appellations de bulles (Champagne, Crémants, Cava, Prosecco…) : travail de base
     (skill œnologue), puis la carte vient seule.
   - **Orange** : trop peu de données, plus tard.

## Conséquences

- L'utilisateur voit ce qu'il cherche à chaque écran, et peut nommer chaque tache.
- Les recouvrements restent visibles et deviennent une leçon (« Chenin et Sauvignon se chevauchent : voilà
  pourquoi on les confond ») au lieu d'une masse.
- Aucune donnée nouvelle pour rouges, blancs, rosés ; la carte des bulles dépend d'un lot de base.

## Plan de test

- `test:ecrans` : à la révélation d'un blanc, la tache est dorée et nommée, la piste en pointillé ; aucune tache
  sans nom ; noms dans le cadre et sans chevauchement en 390 px ; carte d'un rosé révélé affichée.
- `check:knowledge` : chaque cépage d'une carte a une position ; les appellations `doux` exclues des cartes sèches.
- À l'œil, vue iPhone : révélation d'un blanc, d'un rouge, d'un rosé ; fiche cépage ; Mon palais ; aveugle en cours.

## Mise en œuvre (2026-12-02)

- `utils/distribution.js` : vagues par type de vin (`grapeDistribution(nom, type)`, `grapesOf(type)`), vins doux exclus ;
  `components/FlavorMap.jsx` réécrit ; carte de la révélation pour les quatre types, avec la piste du dégustateur.
- Base : corps et vivacité écrits pour 21 appellations de bulles (à relire).
- **Mon palais** : sa carte des saveurs est mise en pause (avec 50 bouteilles et 20 cépages, elle serait illisible) ;
  l'écran sera repensé d'un bloc (roadmap). La route `/palate` ne change pas.
- Design : exception documentée (taches translucides à la couleur du type, `design.md` §2.6) ; jetons `--wine-*-ink`.
- Constats : sur les bulles, Pinot Noir, Meunier et Chardonnay se superposent, et en rosé Grenache et Cinsault — la
  base décrit des appellations d'assemblage, pas des styles par cépage (roadmap : blanc de blancs, blanc de noirs).
- Vérifié : `check:knowledge` (positions de tous les cépages de chaque carte), `test:ecrans` 22/22 (tache dorée et
  piste d'un blanc, carte d'un rosé, noms dans le cadre sans chevauchement), vue iPhone des quatre types.

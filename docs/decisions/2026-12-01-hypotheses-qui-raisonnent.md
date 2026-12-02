# 2026-12-01 — Un écran Hypothèses qui raisonne avec le joueur

Complète [La région d'abord](2026-12-01-region-d-abord-et-souvenir.md).

## Contexte

- L'écran Hypothèses posait chaque question seule : la région, puis le pays, puis le climat, alors que « Bordeaux » dit déjà « France » et « climat tempéré ». Le formulaire paraissait statique et répétitif, malgré des mois d'ajustements.
- L'app connaît pourtant les liens entre ces réponses : le pays et le climat d'une région, les cépages typiques d'une région, les endroits où pousse un cépage.
- Risque à éviter : **aider ne doit pas souffler la réponse**. Proposer au Confirmé les seuls cépages compatibles reviendrait à lui donner la bonne réponse par élimination, alors que trouver lui-même fait partie du jeu.

## Décision

1. **Une seule question pour l'origine : « D'où vient-il ? »**, à laquelle on répond par une région **ou** par un pays.
   - Une région connue (« Bordeaux ») donne le pays et le climat. Ils s'affichent comme **déduits**, touchables pour corriger, et ne sont plus demandés.
   - Un pays (« Afrique du Sud ») donne le climat. La région devient facultative.
   - Une origine inconnue de la base (« Rioja ») est gardée telle quelle, et le pays est demandé à part.
2. **Le climat n'est demandé que si l'origine ne le dit pas.**
3. **Ce que l'app fait de ses connaissances dépend du niveau :**

| | L'origine déduit pays et climat | Le cépage éclaire l'origine, et inversement | Ordre de l'écran |
|---|---|---|---|
| Débutant | Oui | Oui : petit cours de la région, cépage choisi parmi ceux de la région (en bonus) | Origine → petit cours → cépage (bonus) → âge → confiance |
| Amateur | Oui | Oui : les cépages typiques de l'origine choisie remontent en tête et sont signalés ; un cépage choisi d'abord indique où il pousse surtout | Origine → cépage pas à pas → âge → confiance ; bonus : appellation de la région |
| Confirmé | Oui | **Non** : aucune liste triée ni filtrée par la base, pour ne rien souffler | Origine → cépage(s) → âge ou millésime → confiance ; bonus : sol, appellation, producteur |
| Expert | Oui (corrigeable) | **Non** | Du plus large au plus précis : origine → appellation → cépage(s) → millésime → producteur → sol → confiance |

4. Le type de vin choisi au début reste une hypothèse du joueur : il ne filtre rien, à aucun niveau.
5. En dégustation à plusieurs, les propositions de l'hôte (une seule bonne) restent les choix offerts au Débutant et à l'Amateur. Les déductions (pays, climat) s'appliquent aussi aux origines proposées.

## Conséquences

- Aucun nouveau champ obligatoire. Pays et climat déduits sont enregistrés comme les autres hypothèses, et le champ `hypotheses.deduced` (liste) dit lesquels l'app a déduits. Les fiches existantes se lisent sans lui.
- Nouvelle connaissance : où pousse chaque cépage hors de France (`data/grapeOrigins.js`), à côté des cépages par région (`data/regionGrapes.js`).
- La comparaison ne change pas : un pays déduit d'une région juste est juste, un pays déduit d'une région fausse est faux. C'est une conséquence logique de l'hypothèse du joueur, pas un jugement de plus.

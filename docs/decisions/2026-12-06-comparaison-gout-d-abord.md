# Comparaison : la leçon de goût d'abord

**Statut : validée le 2026-12-02 — appliquée sur `dev`.**

## Contexte

Le « pourquoi » de MyWine : apprendre à reconnaître ce qu'on aime et pourquoi, en se fiant à ses sens. Or la
comparaison s'ouvrait sur un score (« 1 juste ») et un tableau de faits (type, pays, région), le profil comparé
était caché dans « Pour comprendre », plus bas. Et sans cépage noté à la révélation, ni profil du cépage ni carte des
saveurs : un dégustateur qui note « Morgon » sans écrire « Gamay » passait à côté du meilleur de l'app.

Réserve de l'utilisateur : déduire le cépage est une aide pour un débutant, pas pour un confirmé. Un sommelier qui
cherchait « plus compliqué » qu'un Pessac-Léognan ne doit pas recevoir la réponse « parce qu'elle est évidente » :
faire ce lien fait partie de son exercice.

## Décision

1. **Ordre de la comparaison** : « Ce que tu as goûté » (ta perception face au profil typique, en vagues), puis la
   carte des saveurs, puis le score et le tableau hypothèses / réalité, la carte d'origine, « Pour comprendre » (les
   textes) et « À retenir ». Même ordre dans la partie aveugle de la fiche.
2. **Cépage d'une appellation à cépage unique** : si aucun cépage n'est noté et que la couleur de l'appellation n'a
   qu'un cépage majoritaire (les autres rares) — Morgon rouge → Gamay, Condrieu → Viognier, Muscadet → Melon de
   Bourgogne : 275 couleurs d'appellations dans la base —, ce cépage sert de repère au profil, à la carte et à
   « Pour comprendre », avec une phrase qui le dit. **Seulement au Débutant, à l'Amateur, et en Mémoire** (pas un
   exercice). Jamais au Confirmé ni à l'Expert. IGP et Vin de France exclus.
3. Le cépage déduit **n'est pas écrit sur la fiche** et ne compte pas dans le tableau des réponses : c'est un repère
   pour comprendre, pas une réponse.

## Conséquences

- Code : `lessonRecord` et `grapeOfAppellation` (`utils/pedagogy.js`), `TasteCard` (`Comparison.jsx`), ordre de
  `Comparison` et `Entry`.
- Aucune donnée nouvelle ; les fiches existantes en profitent à l'affichage.

## Plan de test

`test:ecrans` : « Ce que tu as goûté » et la carte avant le tableau ; Morgon sans cépage à l'Amateur → repère Gamay ;
à l'Expert → rien de déduit. Vue iPhone d'une comparaison de Débutant. Fait le 2026-12-02 (32/32).

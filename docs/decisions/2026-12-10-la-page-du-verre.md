# 2026-12-10 — La page du verre : le fil rouge, c'est ta dégustation

## Contexte
Après cinq lots visuels, l'app restait un formulaire bien habillé (audit du 2026-12-04). Le pourquoi
([pourquoi.md](../chantier-design/pourquoi.md)) dit « le héros, c'est toi ; le vin sert de miroir » : le fil rouge
ne peut pas être le vin (ni une carte de France ou du monde), mais ta dégustation. Maquette validée par
l'utilisateur le 2026-12-04 : https://claude.ai/artifact/QfquViGq2ehRqxjL7XKfhB

## Décision
- **Chaque dégustation remplit une page qui est à toi.** Un geste à la fois, en bas de l'écran ; chaque réponse
  dépose une trace sur la page, en haut : la tache de la robe, tes mots du nez dans l'ordre où tu les as trouvés,
  ton point sur la carte des saveurs (on le glisse), la ligne de la longueur (doigt posé), ton idée.
  Tout ce qui est sur la page est à l'encre : la page entière est à toi.
- **La révélation est une énigme, pas une bouteille.** L'écran passe en terre cuite (le seul champ de couleur de la
  dégustation) ; on touche l'écran, un indice s'écrit comme une encre qui monte, du plus vague au plus précis
  (pays, région, le raisin décrit, le cépage, le millésime, l'appellation), le nom en dernier. Au plus simple :
  un toucher par indice. Les indices sont **composés à partir de la base** (aucun texte écrit à la main dans le
  code), sous chacun ce que tu pensais : juste, proche ou à revoir. La bouteille aux bandes et le zoom sur la carte
  de France disparaissent (la France seule ne vaut pas pour un vin du monde).
- **Ta page face au vin** : la comparaison relit tes propres mots, un par un, sans note.
- **À plusieurs** : chacun a sa page et son énigme. Rien de ce que les autres ont répondu n'apparaît dans ta page
  ni dans ton énigme ; on compare à voix haute, après.
- **Mon palais** : tes pages superposées ; tes mots qui reviennent grossissent, tes points dessinent ton goût.
- Pour tous les niveaux (un débutant laisse trois traces, un expert dix) et tous les vins.

## Conséquences
- Réalisé par lots (plan dans `docs/chantier-design/PLAN.md`) : énigme, page pendant la dégustation, comparaison,
  à plusieurs, Mon palais et journal.
- Le moteur ne change pas : il lit toujours les champs du formulaire ; la page n'est qu'une autre façon de les
  remplir et de les montrer. Rien de réel avant l'énigme (règle 5).
- « Toi » revient à l'encre : la terre cuite n'est plus un accent (règle tranchée le 2026-12-03).
- Remplace [2026-12-10-revelation-bandes-et-zoom](2026-12-10-revelation-bandes-et-zoom.md).

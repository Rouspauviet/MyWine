# 2026-12-03 — Une base de vins de référence pour mesurer le formulaire et le moteur

**Statut : adoptée (mode projet).**

## Contexte

Les cas de test (`tests/cas.yaml`) vérifient des situations choisies ; ils ne disent ni si le formulaire permet de
décrire tous les vins qui existent, ni à quel point le moteur aide vraiment un dégustateur, niveau par niveau.

## Décision

- `web/knowledge/tests/references/*.yaml` : environ 500 **vins typiques réels** (appellation, cépages, style), décrits
  avec les mots du formulaire comme les noterait un dégustateur confirmé. Rouges, blancs secs, doux et mutés,
  rosés, pétillants, orange, clairets ; France et étranger ; jeunes et vieux vins, styles marginaux.
- **Écrits indépendamment des signatures de la base** : le moteur ne se teste pas contre lui-même. Tout est
  « à relire » par des œnologues.
- **Jamais chargés dans l'app** (mode projet). `npm run check:knowledge` les rejoue et affiche une ligne de
  résultats ; `-- --references` détaille :
  1. **couverture** : les options du formulaire qu'aucun vin n'utilise (inutiles, mal nommées, ou vins à ajouter) ;
     un mot refusé signale au contraire un trou du formulaire ;
  2. **justesse par niveau** : origine dans les 3 premières pistes avec les seuls champs du Débutant ; avec toutes
     les notes ; cépage principal quand l'origine est choisie (Amateur) ; appellation quand l'origine est choisie
     (Confirmé).
- Plus tard, si les résultats le justifient : embarquer un ou deux exemples par appellation pour rendre concrète
  l'aide « raisonner ».

## Conséquences

- Premier passage (477 vins) : toutes les options du formulaire servent ; quatre trous trouvés (« fumé » pour un
  blanc — corrigé ; rancio/noix pour un rouge muté ; sous-bois/champignon pour un vieux blanc ; arômes de rouge
  proposés à un blanc). Justesse : origine 63 % (Débutant), 68 % (toutes notes), cépage 87 %, appellation 75 %.
- Ces chiffres servent à régler le moteur sur des faits ; ils ne bloquent pas la construction.

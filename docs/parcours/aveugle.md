# Parcours Aveugle

> **La page du verre** ([décision](../decisions/2026-12-10-la-page-du-verre.md), branche `design`) : aux étapes 1 et 2,
> l'écran montre en haut ta page (la tache de la robe, tes mots, ton point, la longueur, ton mot à toi) et en bas une
> seule question. Bouche : les tanins (rouge), puis **ton point qu'on glisse sur la carte des saveurs** (il note le
> corps et l'acidité ou la vivacité ; pas de carte à l'Expert ni pour l'orange), puis « préciser, si tu veux »
> (une question par champ au Débutant), puis la longueur au doigt posé. Pour un pétillant, les bulles avant la carte.
> La révélation est une énigme composée depuis la base (un toucher par indice).

*Source de vérité du parcours "Dégustation à l'aveugle". Implémentation : `web/src/screens/` (Sleep, Tasting, Reveal, Comparison).*

> Intention : "Je veux déguster sans savoir ce que je bois, puis découvrir si j'ai deviné juste."

```
Accueil
  → /sleep                 rituel de transition
  → /tasting/:id  étape 0  type de vin (hypothèse)
  → /tasting/:id  étapes 1-3  Perception, Structure, Hypothèses : la page du verre, une question à la fois
  → /reveal/:id            moment de vérité : « Tu as aimé ? » (étiquette encore cachée), puis saisie de la bouteille
  → /comparison/:id        hypothèses vs réalité
  → /souvenir/:id          ton souvenir : coup de cœur, impression, ressenti, occasion, accords
  → /entry/:id             fiche complète au journal
```

**Règle anti-révélation** : aucun écran avant `/reveal` n'affiche ni ne demande une information réelle sur la bouteille (pas de photo, pas de nom, pas de prix).

---

## 1. Accueil `/`

- Bouton primaire "Dégustation à l'aveugle" → `/sleep`.
- Si une dégustation est en cours, une carte "Reprendre la dégustation en cours" (type, étape, date) ramène au wizard.

## 2. Sommeil `/sleep`

Rituel : "Avant de découvrir ce vin… Ne regarde pas l'étiquette." En solo, l'app ne connaît pas la bouteille : le texte s'adresse au dégustateur, il ne prétend pas qu'elle est cachée quelque part.

- Choix du **niveau** (Débutant / Amateur / Confirmé / Expert) : il règle le degré d'aide à chaque étape — voir [Group.md](a-plusieurs.md#les-quatre-niveaux). Le dernier niveau choisi est proposé par défaut.
- "Commencer la dégustation" → **crée le brouillon** (`mode: 'blind'`, `status: 'draft'`) puis ouvre le wizard. Le brouillon n'est pas créé avant ce clic : pas de brouillon orphelin.
- Lien "Tu connais déjà ce vin ? → Mémorise-le" → `/memory/new`.

## 3. Type de vin — étape 0

Rouge · Blanc · Rosé · Pétillant · Orange · Clairet · Autre.

- Le type est une **hypothèse**, jamais une vérité : il pilote le contenu des étapes Perception et Structure (voir [grammaires.md](../grammaires.md)).
- Changer de type après avoir saisi robe, arômes ou structure demande confirmation et efface ces trois éléments. Hypothèses et style sont conservés.
- Clairet et Autre n'ont pas de grammaire dédiée : l'étape Structure passe en saisie libre (corps, longueur, notes).
- Retour depuis l'étape 0 sans type choisi → le brouillon vide est supprimé.

## 4. Wizard — étapes 1 à 4

Le tableau décrit le niveau **Amateur**. Débutant : moins de champs et hypothèses en choix à cocher. Expert : section avancée toujours ouverte.

| Étape | Contenu |
|---|---|
| 1 · Perception | Robe sur un **nuancier** de pastilles colorées · intensité aromatique 1–5 · familles aromatiques sur une **roue des arômes** à toucher · notes libres |
| 2 · Structure | Une grammaire par type : tanins (rouge), tension (blanc), fraîcheur (rosé), effervescence (pétillant), phénolique (orange). Dans l'ordre de la bouche : la sucrosité d'un blanc d'abord, la chaleur de l'alcool avant la longueur, la sucrosité d'un rouge en dernier ([décision](../decisions/2026-12-03-formulaire-sucre-chaleur-aromes.md)). Les échelles ordonnées (tanins, acidité, corps, longueur…) se saisissent sur une **jauge**, les choix non ordonnés restent des pastilles. Aides `?` à la demande. Champs conditionnels (ex : texture des tanins seulement si tanins présents). |
| 3 · Hypothèses | « D'où vient-il ? » (région ou pays) : pays et climat sont déduits et ne sont plus demandés ; puis le cépage pas à pas (style, cépage ; le climat seulement si l'origine ne le dit pas) · âge · confiance. Bonus : l'appellation de la région. Le détail par niveau est dans [Group.md](a-plusieurs.md#les-quatre-niveaux). |

Le côté journal ne fait plus partie du formulaire de dégustation — décision [`2026-12-01`](../decisions/2026-12-01-region-d-abord-et-souvenir.md) : « Tu as aimé ? » se demande à la Révélation, avant de voir l'étiquette ; le reste (coup de cœur, impression, **ressenti**, occasion, accords tout en bas) sur la page « Ton souvenir », après la Comparaison.

Comportements :

- **Saisie sensorielle** : on désigne ce qu'on voit et sent plutôt que de choisir un mot. Les valeurs enregistrées sont inchangées — décision [`2026-11-14`](../decisions/2026-11-14-experience-visuelle.md).
- **Arômes précis** (Confirmé, Expert) : sous la roue, "Plus précisément" propose les arômes des familles touchées (cassis, mûre, poivre…).
- **Repère du Débutant** : à l'étape Structure, "Par rapport à {son dernier vin du même type}" — plus léger, pareil, plus ample — règle la jauge du corps.
- **Carte des saveurs** à l'étape Hypothèses (Amateur, dans le raisonnement guidé) : "Voici où tes notes te placent", parmi les cépages de la base — des points, sans tache (rien sur la bouteille).
- **Pistes d'origine regroupées** : « Plutôt Loire, Bourgogne ou Alsace », avec une barre et « à peu près 7 chances sur 10 d'après tes notes » ; toucher le groupe déplie la liste pour choisir (décision [profil-roses-bulles-et-pistes-groupees](../decisions/2026-12-05-profil-roses-bulles-et-pistes-groupees.md)). Dans la liste, la première porte « piste la plus probable » si le moteur y croit assez, les suivantes « piste possible » ou « piste » (décision [moteur-mesure-et-vagues](../decisions/2026-12-04-moteur-mesure-et-vagues.md)).
- **Tout est optionnel** : on peut avancer sans rien remplir.
- **Autosave** : chaque modification est enregistrée (délai 400 ms) et à chaque changement d'étape. Fermer l'app ne perd rien.
- "Abandonner" demande confirmation et **supprime** le brouillon. Pour faire une pause, on quitte simplement l'écran.
- "Terminer" à l'étape 3 → `/reveal/:id`.

## 5. Révélation `/reveal/:id`

*Dégustation à plusieurs : l'invité ne voit pas ces deux états mais un champ "code de révélation" — voir [Group.md](a-plusieurs.md).*

**État A — Le moment de vérité.** L'app ne sait rien de la bouteille : elle invite à aller la regarder et à la photographier, sans laisser croire qu'elle va la révéler elle-même. Quatre actions :

- "Photographier l'étiquette" (bouton principal) → ouvre l'appareil photo, puis état B avec la photo déjà ajoutée (et la fiche remplie par l'assistant s'il est activé).
- "Saisir la bouteille sans photo" → état B.
- "Je ne connais pas la bouteille" → après confirmation, la fiche est enregistrée sans réalité (comparaison impossible, complétable plus tard).
- "Revenir à mes notes" → retour au wizard.

**État B — La réalité.** Formulaire bouteille partagé avec le mode Mémoire : photos, type, cuvée, producteur, appellation (autocomplétion → région et pays déduits), région, pays, millésime, alcool, cépages, prix, lieu d'achat, vignerons.

"Comparer et enregistrer" → calcule la comparaison, passe la fiche en `status: 'done'`, ouvre la comparaison sur la mise en scène.

**État C — La mise en scène.** Les réponses se dévoilent une à une, de la plus large à la plus précise (type, pays, région, appellation, cépage, millésime, producteur), puis la bouteille (nom, photo). Chaque carte rappelle l'hypothèse puis montre la réalité et son badge. On avance au toucher ; "Tout révéler" saute la séquence. Elle ne joue qu'une fois : rouvrir la comparaison ou la fiche montre directement le résultat. Vaut aussi pour l'invité d'une dégustation à plusieurs, après le code.

## 6. Comparaison `/comparison/:id`

La leçon de goût vient d'abord, le score ensuite — décision [comparaison-gout-d-abord](../decisions/2026-12-06-comparaison-gout-d-abord.md). Dans l'ordre :

- Carte "Ce que tu as goûté" : **le profil comparé** — une vague par axe (tanins, corps, acidité ; corps et vivacité pour un rosé ou des bulles) : où se situent la plupart des vins de l'appellation révélée (sinon du cépage), avec le repère "Toi" et un mot (« au cœur », « un peu plus que la plupart »…), puis les arômes typiques, ceux qui ont été sentis mis en avant.
- Carte "Sur la carte des saveurs", celle du type de vin (rouges, blancs, rosés, bulles) : la tache du cépage de la bouteille, à la couleur du vin (« la plupart des Chenin Blanc »), la piste du dégustateur en pointillé, et l'endroit où sa perception plaçait le vin. Les autres cépages sont des points (plein = raisin noir, anneau = raisin blanc), quelques repères nommés. Toucher un cépage ouvre sa fiche (`/grape/:name`) — décision [carte-des-saveurs-v2](../decisions/2026-12-05-carte-des-saveurs-v2.md).
- Résumé : "3 justes · 1 proche · 1 à revoir" + confiance annoncée.
- Tableau côte à côte **Mes hypothèses | badge | La réalité** pour : type, cépages, pays, région, appellation, millésime, producteur.
- Carte "D'où il vient" : carte de France avec la région de la bouteille et, si elle diffère, la région supposée reliée par un trait. Absente pour un vin étranger ou une région hors de la base.
- Carte "Pour comprendre" : le profil typique du cépage et de la région, de l'appellation, des sols et du millésime, et le rapprochement avec la perception. Une perception identique au profil est confirmée ("Des tanins marqués : c'est typique du cépage Syrah"), une perception opposée est expliquée sans jugement, une perception voisine n'est pas commentée.
- Carte "À retenir" : jusqu'à 2 indices déduits de la structure perçue, plus climat et sol perçus.

**Cépage d'une appellation à cépage unique** (Débutant, Amateur ; jamais Confirmé ni Expert) : si aucun cépage n'a été noté à la révélation et que l'appellation n'en a qu'un (Morgon → Gamay), il sert de repère au profil, à la carte et à « Pour comprendre », avec une phrase qui le dit. Il n'est ni écrit sur la fiche ni compté dans le tableau.

Règles de comparaison (`web/src/utils/comparison.js`) :

| Champ | Juste | Proche | À revoir |
|---|---|---|---|
| Type | identique | — | différent |
| Cépages | au moins un cépage commun | un nom en contient un autre | aucun |
| Pays, région, appellation, producteur | identique (sans casse ni accents) | l'un contient l'autre | sinon |
| Millésime | identique | écart ≤ 2 ans | sinon |
| Millésime en tranche (Débutant) | la réalité est dans la tranche | à 2 ans de la tranche | sinon |

Un champ n'est comparé que si l'hypothèse **et** la réalité sont renseignées. Pas de score global chiffré.

"Partager mon résultat" (en solo comme à plusieurs) envoie une **image** : nom du vin, réponses et verdicts, niveau. Si le téléphone ne sait pas partager une image, le résumé texte est envoyé.

## 6 bis. Mon palais `/palate`

Ouvert depuis l'accueil et le journal. Un portrait calculé à l'affichage, sans score ni classement, qui réunit l'Aveugle et la Mémoire — décision [mon-palais-ce-que-tu-aimes](../decisions/2026-12-06-mon-palais-ce-que-tu-aimes.md) :

- **Ce que tu aimes**, par type de vin, dès trois vins aimés (4 ou 5 étoiles, ou coup de cœur) : une phrase (« Tes rouges préférés sont plutôt légers et vifs », d'après la place typique de leurs cépages sur la carte des saveurs), la carte du type avec **une seule tache, « Ce que tu aimes »**, tes bouteilles en points d'encre (pleins : aimées), **À essayer** (jusqu'à trois cépages au cœur de la tache, absents du journal) et tes mots de ressenti les plus fréquents. Avant trois vins aimés : ce qu'il manque. Puis les régions les mieux notées et les coups de cœur.
- **Ton palais à l'aveugle** : juste / proche / à revoir, champ par champ ; puis **tes penchants** : "Tu perçois souvent les tanins plus marqués que le profil typique" — affiché à partir de trois dégustations et d'un écart moyen d'un demi-niveau.
- **Ce que tu bois** : répartition par type, cépages les plus goûtés.
- **Ton tour de France** : la carte, un point par région goûtée, plus gros avec le nombre de bouteilles ; toucher une région donne son détail et un lien vers ses bouteilles. Vins étrangers listés par pays.
- En bas, "M'entraîner à reconnaître les cépages" ouvre l'entraînement (`/quiz`) : un profil, quatre propositions, l'explication. Sans score.

## 7. Fiche `/entry/:id`

Photos, bouteille, impression, puis résumé + tableau de comparaison, perception et structure.

Modifier une fiche à l'aveugle ne permet de corriger que **la réalité et l'impression** : les notes et hypothèses restent figées, et la comparaison est recalculée.

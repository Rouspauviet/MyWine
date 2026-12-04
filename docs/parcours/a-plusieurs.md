# Parcours Dégustation à plusieurs

*Source de vérité du parcours "Dégustation à plusieurs" et des niveaux. Implémentation : `web/src/screens/` (HostNew, HostSession, Join, Reveal) + `web/src/utils/session.js`. Décision : [2026-11-13](../decisions/2026-11-13-degustation-a-plusieurs.md).*

> Intention de l'hôte : "J'ai acheté cette bouteille, je veux la faire deviner à mes invités."
> Intention de l'invité : "Je déguste à l'aveugle à mon niveau, puis je découvre ce que c'était."

```
Hôte    : Accueil → /group → /host/new (bouteille) → /host/:id (QR code, puis code de révélation)
Invité  : lien ou QR → /join/:token (niveau) → /tasting/:id → /reveal/:id (code) → /comparison/:id → fiche
          avec l'app installée : Accueil → /group → /join (lecteur de QR code) → /join/:token → …
```

Aucun serveur : la bouteille voyage **chiffrée dans le lien**. Chaque participant garde sa fiche dans son propre journal.

---

## Les quatre niveaux

Choisis par chaque dégustateur (invité, ou en solo sur l'écran Sommeil). Le dernier choix est proposé par défaut la fois suivante. Le niveau règle le **degré d'aide**, il ne juge pas — décisions [`2026-11-14`](../decisions/2026-11-14-guidage-par-niveau.md), [`2026-12-01` — la région d'abord](../decisions/2026-12-01-region-d-abord-et-souvenir.md) et [`2026-12-01` — un écran qui raisonne](../decisions/2026-12-01-hypotheses-qui-raisonnent.md).

| | Débutant | Amateur | Confirmé | Expert |
|---|---|---|---|---|
| Perception | Couleur, arômes, notes ; une consigne concrète par geste | + intensité aromatique | idem Amateur | idem Amateur |
| Structure | 2 à 3 champs clés par type, aides affichées d'office | Grille complète, aides `?` à la demande | idem Amateur | idem Amateur |
| Hypothèses | **D'où vient-il ?** (région ou pays, à cocher), pays et climat **déduits** ; un **petit cours** de la région ; bonus : le cépage parmi ceux de la région ; âge ; confiance | Origine (région ou pays), pays et climat déduits ; cépage **pas à pas**, ceux de l'origine en tête (« Fréquent en Loire ») ; un cépage choisi d'abord dit où il pousse ; bonus : l'appellation de la région | Origine, déductions corrigeables ; cépage(s), millésime, confiance en saisie libre, **rien n'est trié par la base** ; bonus : sol, appellation, producteur | Tout ouvert, du plus large au plus précis : origine → appellation → cépage(s) → millésime → producteur → sol → confiance |
| Indices (à plusieurs) | Oui | Oui | Oui, sur demande | Aucun |
| Piste de l'assistant | Oui | Oui | Non | Non |
| Souvenir (après la Comparaison) | Identique pour tous : « Tu as aimé ? » avant la Révélation, puis coup de cœur, impression, ressenti, occasion, accords | | | |

**Raisonnement guidé de l'Amateur** (rouges et blancs tranquilles — c'était celui du Débutant jusqu'au 2026-12-01)

L'app part de ce que le joueur a noté aux étapes Perception et Structure, jamais de la vraie bouteille :

1. *Un climat frais ou chaud ?* — elle rappelle ses notes et dit vers quoi elles penchent ("un corps léger : plutôt frais").
2. *Quel style de vin ?* — léger et fruité, rond et souple, structuré, puissant et épicé (ou vif, ample, très parfumé pour un blanc).
3. *Quel cépage ?* — chaque proposition indique son style et **en quoi elle colle ou non avec ses notes** ("Colle avec tes notes : tanins, fruits rouges", "S'en écarte : corps").

- À plusieurs : 4 propositions préparées par l'app de l'hôte — le cépage dominant + 3 leurres **plausibles** (cépages qu'on confond réellement). **Plusieurs cépages peuvent toujours être choisis** (assemblages) : après un premier choix, une seconde série apparaît — les autres cépages de la bouteille (2 au plus), 2 des 3 leurres de la première série, et de nouveaux leurres. Aucun autre cépage de la bouteille ne figure parmi les leurres.
- En solo (pas de vérité connue) : les 4 cépages les plus compatibles avec ses notes, puis "Voir d'autres cépages".
- Rosé, pétillant, orange : pas de marches (la base de cépages ne décrit pas ces vins), le cépage reste un choix à cocher.
- L'origine : région si le vin est français, sinon pays ; à plusieurs, la bonne réponse + 3 voisins.

**Petit cours du Débutant** : une fois la région choisie, deux ou trois phrases disent quels cépages on y trouve pour ce type de vin (« Rive droite : surtout du Merlot… »), et le cépage se choisit parmi eux, en bonus. À plusieurs, les propositions de cépage restent celles de l'hôte. Contenu : `web/src/data/regionGrapes.js`, France seulement pour l'instant.

- L'âge : toujours les 4 mêmes tranches de millésime, calculées sur l'année en cours.

---

## Côté hôte

### 1. Bouteille `/host/new`

Prénom de l'hôte (mémorisé) + formulaire bouteille **allégé** : photo, type, appellation, cépages, millésime — ce qui sert aux propositions des invités ; le reste replié sous « Compléter la bouteille » (décision [la-table](../decisions/2026-12-06-la-table.md)).

- Minimum : nom du vin, producteur ou appellation.
- Cépage, région (ou pays) et millésime alimentent les choix multiples : un bandeau le rappelle.
- **Ton mot pour la révélation** (optionnel, 280 caractères) : une anecdote, un avis. Chiffré avec la bouteille, lu par les invités à la révélation.
- Avec une clé d'API : la fiche se remplit toute seule dès qu'une photo est ajoutée, et l'interrupteur "Préparer l'accompagnement des invités" (activé par défaut) demande à l'assistant une piste d'attention par niveau, deux indices sur mesure, des propositions plausibles pour le quiz et ce qu'on attend de ce vin.
- "Créer l'invitation" → la bouteille est enregistrée dans le journal de l'hôte (fiche de type Souvenir) et l'invitation est générée.

### 2. Invitation `/host/:id`

Quatre cartes, dans l'ordre de la soirée :

1. **Invite tes convives** — QR code + bouton "Partager le lien" (feuille de partage du téléphone).
2. **Laisse-les déguster** — rappel : servir sans montrer la bouteille.
3. **Révèle la bouteille** — le code de révélation (4 lettres) est **masqué par défaut** ; l'hôte l'affiche quand tout le monde a fini et l'annonce à voix haute.
4. **La table** — l'hôte scanne le QR code du résultat de chaque invité (ou colle le lien qu'un invité lui a envoyé). Un résultat d'une autre dégustation ou abîmé est refusé. Dès le premier, la carte **« La table »** s'affiche (aussi sur la fiche de la bouteille) :
   - « À table : Léa, Max, Sam. 2 sur 3 ont aimé. »
   - **Ce que la table a perçu** : la moyenne de la table sur chaque axe face au profil typique de la bouteille (les vagues de la comparaison, « La table » à la place de « Toi »), d'accord ou avis partagés, les arômes les plus cités ;
   - **les cépages et origines proposés**, comptés, la bonne réponse cochée — jamais de prénom à côté d'une réponse (pas de classement).
   Les résultats sont rangés dans la fiche de l'hôte (`table`), sur son téléphone seulement.

L'écran se rouvre depuis la fiche de la bouteille ("Rouvrir l'invitation et le code").

L'hôte ne déguste pas à l'aveugle : il connaît la bouteille.

---

## Côté invité

### 0. Depuis l'app installée `/group` → `/join`

Sur iPhone, un QR code scanné avec l'appareil photo s'ouvre dans Safari, dont le journal est séparé de celui de l'app installée. Celui qui a l'app passe donc par elle : "Dégustation à plusieurs" → "Rejoindre une dégustation" ouvre un lecteur de QR code, avec un champ pour coller le lien en secours. Sa fiche est alors rangée dans son journal. Décision [`2026-11-14`](../decisions/2026-11-14-rejoindre-depuis-l-app.md).

- Appareil photo refusé ou indisponible : un message le dit, le collage du lien reste possible.
- QR code ou lien qui n'est pas une invitation MyWine : message, la lecture continue.

### 1. Arrivée `/join/:token`

"{Hôte} t'invite à déguster à l'aveugle" + choix du niveau + "Commencer la dégustation".

- Rouvrir le même lien sur le même appareil reprend la dégustation en cours (ou ouvre la fiche si elle est terminée) : pas de doublon.
- Lien abîmé → message clair, pas de plantage.
- Ouvert dans un navigateur (pas dans l'app installée), l'écran rappelle sous le bouton qu'on peut passer par l'app pour ranger la fiche dans son journal.

### 2. Dégustation `/tasting/:id`

Le wizard du mode Aveugle, adapté au niveau. L'en-tête rappelle "Organisée par {Hôte}".

**Indices à la demande.** À l'étape Hypothèses, l'invité peut demander jusqu'à trois indices, du plus vague au plus précis :

1. le climat d'origine ("Ce vin vient d'un climat plutôt frais.") ;
2. le style du cépage ("C'est un cépage qui donne des rouges puissants et épicés.") ;
3. Débutant et Amateur : deux cépages sont écartés des propositions. Autres niveaux : l'initiale de la région (ou du pays).

Si l'hôte a activé l'assistant, les deux premiers indices sont ceux qu'il a rédigés pour cette bouteille ; le troisième reste le même.

**Piste d'attention.** Avec l'assistant, un bandeau en haut des étapes Perception et Structure dit au Débutant et à l'Amateur sur quoi se concentrer avec ce vin ("Regarde la finesse des bulles…"), sans rien révéler. L'Expert n'en reçoit pas.

Un indice n'apparaît que si la bouteille permet de le calculer. Le nombre d'indices demandés figure dans le résultat et dans le texte partagé : ce n'est pas une pénalité, c'est une information.

### 3. Révélation `/reveal/:id`

Pas de formulaire bouteille : un champ "code de révélation". Code faux → message, on peut réessayer. Code juste → la bouteille est déchiffrée, la comparaison calculée, la fiche enregistrée.

### 4. Comparaison

Identique au mode Aveugle, **sans score ni classement** : juste après le code, **ton énigme** (décision 2026-12-10-la-page-du-verre), composée de ta seule fiche, puis **ta page face au vin**. Rien de ce que les autres ont répondu n'y entre : chacun a sa page et son énigme, on compare à voix haute après. Viennent ensuite le mot de l'hôte et la carte **« Pour la table »** : « Montrer mon résultat à l'hôte » → son prénom (mémorisé), un QR code à faire scanner, et « Envoyer le lien » pour un hôte à distance. Ce résultat contient : prénom, niveau, type supposé, cépages, origine et millésime devinés, les trois axes perçus, les familles d'arômes, « Tu as aimé ? » ; avec en plus le mot de l'hôte et la fiche "Pour comprendre" (profil typique du cépage et de la région, rapproché de ce que l'invité a perçu, plus le texte de l'assistant si l'hôte en a joint un). Bouton "Partager mon résultat" : une image à envoyer dans la messagerie du groupe ; à défaut, ce résumé texte :

```
Ma dégustation à l'aveugle — Les Vignes de Test
3 justes · 1 proche · niveau Débutant
✔ Type : Rouge
✔ Cépage(s) : Syrah
✔ Région : Rhône
≈ Millésime : 2021 à 2023
```

---

## Règle anti-révélation

- Chez l'invité, la vraie bouteille n'existe que chiffrée jusqu'à la saisie du code.
- Les propositions de choix multiples et les codes d'indices sont en clair dans le lien : c'est voulu, ils ne disent rien de plus que ce que l'invité peut voir en jouant.
- Le mot de l'hôte et le texte de l'assistant sont chiffrés avec la bouteille.
- Le code de 4 lettres protège de la curiosité, pas d'un tricheur déterminé.

## Limites connues

- Pas de salle d'attente ni de révélation simultanée : il faudrait un serveur. La vue de groupe passe par l'hôte, qui scanne chaque résultat.
- Un lien de résultat ouvert ailleurs que sur la carte « La table » mène à l'accueil.
- Les photos de l'hôte ne sont pas transmises aux invités.
- Modifier la bouteille après avoir créé l'invitation ne met pas à jour le lien déjà partagé.
- Nécessite HTTPS : ne fonctionne pas sur l'adresse de test en Wi-Fi local.
- Un invité qui scanne le QR code avec l'appareil photo du téléphone arrive dans Safari, pas dans l'app installée (d'où le lecteur intégré, s'il a l'app) : sa fiche est rangée dans le stockage de Safari, que l'iPhone peut effacer après quelques semaines sans visite. S'il veut la garder, il exporte son journal ou installe l'app et l'y importe.

# Chantier design — plan de travail (branche `design`)

> Lu en premier par tout agent qui reprend le chantier. Le **journal d'avancement** en bas de page dit où on en est :
> le mettre à jour à chaque étape terminée (et commiter).

## Mandat

L'utilisateur demande de retravailler **en profondeur** le design de l'app et ses parcours, « en faisant fi des règles
déjà établies (pour cette fois) ». Tout se fait sur la branche `design` (partie de `dev`). Rien sur `dev` ni `main`
sans accord explicite.

## Garde-fous (confirmés par l'utilisateur)

- **Rien ne sort de l'appareil** : pas de police ni d'image chargée depuis un CDN ou un service d'images (picsum,
  unsplash…). Une police nouvelle serait **embarquée** dans le bundle (hors ligne). Pas de dépendance lourde
  (Tailwind, framer-motion…) sans décision.
- **ui-ux-pro-max = bibliothèque d'inspiration, pas verdict** : ses recommandations de style sont génériques
  (police manuscrite, accent violet pour « journal de dégustation »). On cite, on justifie par le produit.
- **Gardé malgré le mandat** : vie privée et données locales, « rien de réel avant la révélation », bienveillance
  (pas de note globale ni de classement), pas de secret dans le dépôt, stabilité des routes / clés / liens (règle 11).
  Tout le reste (écrans, ordre, vocabulaire visuel, tokens) est rediscutable.
- Une refonte de parcours retenue → décision écrite dans `docs/decisions/`.

## Rôle de chaque skill (`.claude/skills/`, provenance dans `PROVENANCE.md`)

| Skill | Usage | Écarté |
|---|---|---|
| redesign-existing-projects | Grille d'audit (typo, couleur, layout, états, contenu, composants, icônes, code, oublis) | Le parti pris « site premium » |
| frontend-design | Ancrage dans le sujet, plan en 2 passes (tokens → critique), liste des tics d'IA | — |
| design-taste-frontend | 3 curseurs par direction (variance, mouvement, densité), tics interdits | Tailwind, framer-motion, bento animés |
| minimalist-ui | Une direction candidate (éditorial, monochrome chaud) | Images en ligne |
| ui-ux-pro-max | Règles UX vérifiables (contraste, cibles tactiles, focus, mouvement réduit, formulaires, graphiques), base de palettes/polices | Ses styles imposés |

Constat de départ : l'app coche plusieurs « tics » listés par frontend-design (fond crème + accent unique, étiquettes
en capitales au-dessus des titres, points médians « A · B · C », cartes identiques). À trier dans l'audit : sens ou
réflexe ?

## Phases

1. **Audit** (pas de code produit) — livrable : rapport (artifact privé) avec captures annotées, constats P0/P1/P2.
   - 1a Parcours & intentions : touchers jusqu'au but, texte à lire, impasses, moments forts (Mémoire, Aveugle,
     À plusieurs, Mon palais, Journal).
   - 1b Visuel : grille redesign + tics d'IA, écran par écran.
   - 1c Mesures Playwright (iPhone) : contrastes, cibles < 44 px, safe areas, textes trop petits, reduced-motion.
   - 1d Code de style : respect de `tokens.css`, valeurs en dur, doublons dans `app.css`.
2. **Directions visuelles** — 3 directions (palette 4–6 hex, typo, wireframe ASCII, curseurs, l'élément mémorable),
   dont minimalist-ui, appliquées à 3 écrans témoins (Accueil, une étape Aveugle, Révélation→Comparaison), posées sur
   le canevas (rangée « Directions »). **L'utilisateur choisit.**
3. **Parcours** — refonte proposée par parcours, avant/après sur le canevas, décision écrite. **Validation par parcours.**
4. **Réalisation** sur `design` : tokens + composants de base, puis écrans par priorité d'audit ; un parcours par lot,
   `npm run test:ecrans` + captures mobiles à chaque lot ; canevas mis à jour.
5. **Revue** : critique frontend-design + tics, mesures avant/après, bilan, fusion vers `dev` sur accord.

## Tranché par l'utilisateur (2026-12-03)

1. **Police embarquée : oui, 120 Ko maximum** (total des fichiers de police).
2. **Mode sombre : non**, pas prioritaire.
3. **Formulaire de dégustation : carte blanche**, jusqu'à abandonner la forme « formulaire ».
4. **Ordre : Aveugle → Mémoire → À plusieurs → Mon palais** ; Aveugle et Mémoire sont les deux parcours principaux.
5. Écrans témoins de la phase 2 : Accueil, une étape Aveugle, Révélation → Comparaison, **Journal**.
6. **Les recommandations ignorent la technologie** (React, JS) : seules comptent les contraintes produit
   (hors ligne, données locales, iPhone / Safari) ; une limite de Safari est signalée au cas par cas.

## Code ou canevas : qui fait quoi

- **Le code (branche `design`) fait foi.** L'audit mesure l'app réelle.
- **Le canevas sert à explorer** (phases 2 et 3) : directions côte à côte, avant/après des parcours, retouches
  possibles par un designer. On ne code pas trois directions pour en jeter deux.
- **Phase 4 : le code d'abord**, le canevas remis à jour à chaque jalon (un parcours terminé), pas en continu.
- **Le rapport d'audit** est une page à part (artifact privé), pas une rangée du canevas.

## Ressources

- Rapport d'audit (privé) : https://claude.ai/artifact/1xxfZz4JnQQtwLh6GpPUzj — source et mesures dans `docs/chantier-design/audit/`.
- Canevas design (privé) : https://claude.ai/artifact/GCSyxdcv2DectQB5QxpLwd — captures + écrans modifiables.
- Compte rendu de la journée du 2026-12-03 (changements, décisions, erreurs) : [journee-2026-12-03.md](journee-2026-12-03.md).
- Scripts de capture utilisés jusqu'ici : hors dépôt (scratchpad de session) ; les nouveaux outils d'audit vivent dans
  `docs/chantier-design/outils/`.

## Plan en cours (2026-12-04) : la page du verre

Décision : [2026-12-10-la-page-du-verre](../decisions/2026-12-10-la-page-du-verre.md). Maquette :
https://claude.ai/artifact/QfquViGq2ehRqxjL7XKfhB. Le fil rouge n'est ni le vin ni une carte : c'est **ta
dégustation**, une page à toi qui se remplit geste après geste. À faire **dans cet ordre**, chaque lot avec les
skills (plan frontend-design, critique sur captures, check-list ui-ux-pro-max), testé, commité, noté au journal.

1. **L'énigme** remplace la bouteille aux bandes : champ terre cuite, un toucher par indice, encre qui monte,
   indices composés depuis la base, le nom en dernier ; sous chaque indice, ce que tu pensais. « Toi » à l'encre.
   *Fait le 2026-12-04* : `utils/enigme.js` compose les indices (pays, région, le raisin décrit par la base, cépage,
   millésime, appellation, producteur, nom) ; un toucher par indice, l'encre monte depuis le doigt (cercle qui
   s'ouvre, flou qui se dissipe ; fondu simple en mouvement réduit). La bouteille masquée disparaît partout
   (révélation, accueil, invitation) ; l'accueil pose « Qui suis-je ? ». Skills : frontend-design (critique sur
   captures : tuile d'accueil vide sans la bouteille), ui-ux-pro-max (contrastes sur la terre cuite : l'opacité
   0,85 des petites lignes tombait à 4,1:1, retirée).
2. **La page pendant la dégustation** : la page en haut (tache, mots, point, longueur, idée), une seule question en
   bas ; à la Structure, on glisse son point sur la carte, le détail se précise ensuite si on veut. Tous niveaux,
   tous types (doux et oxydatifs : le formulaire reste).
   *Fait le 2026-12-04* : `components/GlassPage.jsx` (la page : date, tache, mots, point, mots de la bouche,
   longueur, ton mot) ; `Tasting.jsx` pose une question à la fois (robe, il sent fort, le nez, plus précisément,
   un mot à toi ; tanins, ton point glissé sur la carte, préciser, la longueur). La carte accepte `onPlace` ; le
   point vaut aussi pour rosés et bulles. Le N° du vin dans l'en-tête. Vérifié en captures pour les 4 niveaux et
   6 types. Skills : frontend-design (critique sur captures : pétillant, bulles avant la carte ; doublon d'en-tête et
   de date, aide de la longueur dite deux fois). Invoqués après coup, le même jour (le journal les citait à tort
   avant) : ui-ux-pro-max (« dragging movements », WCAG 2.5.7 : un toucher pose le point, les flèches le déplacent ;
   la jauge double l'appui long ; captures à 150 % de texte sans débordement) et redesign-existing-projects (audit :
   titres de question coupés sur un mot seul, `text-wrap: balance` et `pretty` ajoutés ; noms de cépages qui se
   tassent autour de « Toi » sur la carte, reporté au lot 3).
3. **Ta page face au vin** : la comparaison relit tes mots un par un (juste, proche, à revoir), puis le tableau.
   *Fait le 2026-12-04* : `components/FacePage.jsx` remplace « Ce que tu as goûté » (comparaison et fiche) : tes
   familles d'arômes (« typique du cépage Syrah », ou « moins typique…, mais tu l'as senti ici »), tes mots de bouche
   suivis de leur tendance et de leur vague, ce qu'on y sent souvent aussi, puis « le reste est à toi » (finale, ton
   mot), sans commentaire. Les mots s'encrent l'un après l'autre (rien en mouvement réduit). Puis le tableau,
   « Partager » dessous ; le pied d'écran passe de 5 actions à une action et deux liens. Skills : frontend-design
   (plan, puis critique sur captures : liens du pied sur deux lignes, « dans le Syrah » faux en genre, « longueur
   longue »), redesign-existing-projects (audit des 5 actions empilées).
4. **À plusieurs** : chacun sa page et son énigme ; rien des autres n'influe sur ta page ni ton énigme.
   *Fait le 2026-12-04* : vérifié dans le code puis par deux tests d'écran. L'énigme et la page de l'invité ne lisent
   que sa fiche (ses pistes, ses mots ; les résultats des autres ne voyagent que vers l'hôte, après). Sa page face
   au vin passe désormais avant le mot de l'hôte et « Pour la table ». Parcours `a-plusieurs.md` mis à jour.
5. **Mon palais et le journal** : tes mots qui reviennent, tes pages superposées ; le journal comme un carnet.
   *Fait le 2026-12-04* : Mon palais ouvre sur « Tes mots » (`yourWords` dans `utils/palate.js`) : tes familles,
   tes notes et tes mots courts, dans l'ordre où tu les as trouvés, sur quatre tailles selon qu'ils reviennent ; une
   phrase dit lequel revient le plus. Tes points sur les cartes restaient déjà superposés (lot 4 précédent). Le journal
   devient un carnet : chaque rangée porte la trace de sa page (petite tache de robe, robe et premiers mots du nez).
   Skills : frontend-design (plan : refus du nuage de mots tourné en tous sens, une page qui court à la place ;
   critique sur captures), redesign-existing-projects (audit du journal : rangées sans trace de la dégustation).

Retenu de l'utilisateur (2026-12-04) : « au plus simple, avec un degré de *nice* » (exemple : appuyer aussi
longtemps que la longueur en bouche) ; texte des énigmes composé automatiquement depuis la base d'abord.

## Plan précédent (validé le 2026-12-03 après-midi, terminé) : reprendre les idées d'expérience

Constat : on a gardé la carte comme fil rouge, mais pas les trois idées recommandées dans la page
« Idées d'expérience » (https://claude.ai/artifact/N5FCWYBcih8cf6if3P8yDv). D'où la crainte de retomber dans des écrans
basiques. Ordre validé par l'utilisateur, à faire **dans cet ordre**, chaque point avec les skills (voir `CLAUDE.md`) :

1. **La note qui s'écrit**, sur la feuille de la dégustation. Une phrase de dégustation à trous (« Une robe *rubis*,
   un nez *discret* de *fruits rouges*… ») ; on touche un trou, les mots s'offrent en bas ; chaque mot déplace ton
   point sur la carte du champ. Le formulaire disparaît. Adaptée aux 4 niveaux et aux 6 types de vin.
   Décision écrite d'abord (règle 8).
   *Mis de côté le 2026-12-03 après un essai* : la phrase à trous contraint trop (avis de l'utilisateur). Code
   retiré, rien de livré.
2. **La révélation** : on arrache les bandes de la bouteille, du pays jusqu'au nom ; puis la carte zoome jusqu'au
   vrai lieu, ton idée épinglée et reliée par un trait.
   *Fait le 2026-12-03* (décision 2026-12-10-revelation-bandes-et-zoom) : bouteille masquée sur le champ, bandes
   arrachées une à une, carte de France qui se cadre sur la région avec ton idée reliée par un trait. Skill
   frontend-design : plan, puis critique sur captures (doublon nom/appellation retiré, zoom élargi pour garder la
   France autour, la dernière réponse avant la carte, bouteille réduite pour laisser voir la feuille).
3. **Le journal** : le champ du haut devient la carte de tes vins (un point par région) ; la liste numérotée reste
   sur la feuille, avec la recherche.
   *Fait le 2026-12-03* (décision 2026-12-10-journal-carte-de-tes-vins). Skill redesign-existing-projects : audit
   (compte en libellé au-dessus du titre, icône de graphique pour Mon palais, pas de champ, point médian sur la
   carte), puis critique sur captures (plaque recadrée sur la France). Reste : la liste n'a que le bas de l'écran.
4. **Ensuite** : la longueur au geste (doigt posé), le nuancier des robes dans Mon palais, puis la table à plusieurs
   (le téléphone au milieu, ou qui circule).
   *Fait le 2026-12-03* : la longueur au geste (décision 2026-12-10-longueur-au-geste) et le nuancier
   (décision 2026-12-10-nuancier-mon-palais), avec frontend-design. Au passage, plus aucun point médian affiché.
   La table à plusieurs : **un téléphone par personne** (tranché par l'utilisateur le 2026-12-03, le modèle existant).
   Fait : chez l'hôte, le champ porte le QR code sur une plaque de lin, puis le code de révélation en grand ; chez
   l'invité, la bouteille masquée et l'invitation. Audit redesign-existing-projects (libellés au-dessus des titres,
   icône centrée, « ○ », « → » retirés). Au passage, lot 5 : boutons secondaires, pastilles, robes et jauges
   choisies passent à l'encre ; la terre cuite ne reste qu'en champ.

**Retour utilisateur sur le prototype « paysage et feuille »** : sur le fond terre cuite, **la carte ne se voit pas**.
À régler avant de poser d'autres cartes sur un champ (révélation, journal).

Structure de tous les écrans : **le paysage et la feuille** (champ terre cuite en haut, feuille de lin dessous,
action à l'encre). Prototype en place sur la dégustation (commit 45ad59f).

### L'ancien plan (phases 1 à 5) : ce qui a été suivi, ce qui a été sauté

- Phase 1, audit : **suivie**.
- Phase 2, directions sur 4 écrans témoins (Accueil, une étape Aveugle, Révélation → Comparaison, Journal) :
  **à moitié**. Trois pistes faites sur l'accueil seulement ; les trois autres écrans témoins n'ont jamais eu de
  direction posée ni choisie.
- Phase 3, parcours proposés avant/après sur le canevas, une décision et une validation par parcours :
  **sautée**. Une seule décision (le fil rouge), puis du code lot par lot, sans validation par parcours.
  Le tranché n° 3 (« carte blanche, jusqu'à abandonner la forme formulaire ») n'avait pas été exercé.
- Ordre des parcours (Aveugle → Mémoire → À plusieurs → Mon palais) : **pas tenu**. Mon palais a été fait avant
  Mémoire, et le parcours Mémoire n'a pas été repris.
- Phase 4, canevas mis à jour à chaque jalon : **pas fait** depuis le choix de l'accueil.
- Phase 5, revue avant/après : à venir.

Pour la suite : chaque point ci-dessus est un parcours. Il passe par la phase 3 en version courte : proposition en
captures, accord, décision écrite, code, puis canevas mis à jour. Le parcours Mémoire vient après le point 3.

## Journal d'avancement

- 2026-12-03 — Branche `design` créée, skills installés (031936d), plan validé. **Phase 1 lancée.**
- 2026-12-03 — **Phase 1 terminée.** Outil `outils/audit.cjs` (29 écrans, 0 erreur). 3 P0 mesurés (contraste du gris
  « désactivé » sur du texte utile ; cibles < 44 px : aides 26 px, croix 14 px, puces 36 px ; 325 textes en 11 px),
  9 P1 visuels/parcours, 3 P2. Proposé : ajouter le Journal aux écrans témoins de la phase 2.
  Réponses reçues (section « Tranché par l'utilisateur »).
- 2026-12-03 — **Phase 2 : planches livrées.** Trois directions (`directions.md`) × quatre écrans témoins (Accueil,
  Dégustation, Révélation, Journal), page « Directions » du canevas (DA*, DB*, DC*). Polices de texte embarquées
  proposées dans le budget de 120 Ko. **En attente** : choix de l'utilisateur (une direction, ou un mélange) avant la phase 3.
- 2026-12-03 — **Pas de recul demandé par l'utilisateur** (« j'ai du mal » face aux trois directions). On revient à l'étape
  de cadrage d'un designer : atelier à remplir (cadre, curseurs de personnalité, paires « ceci ou cela », planches de
  polices, couleurs, matières, références) : https://claude.ai/artifact/HCwBubeogpDXTEpPHptAAC (réponses dans sa base,
  document `atelier/reponses`). **Ensuite** : lire les réponses, rédiger 3 à 5 principes de design à faire valider,
  puis seulement refaire des pistes. Les directions A, B, C restent sur le canevas comme matière à réagir.
- 2026-12-03 — **Le pourquoi est tranché** : voir [pourquoi.md](pourquoi.md) (oser, déguster, se parler, travailler son
  palais, se connaître). Phrase et cinq principes proposés, à valider. Toute la suite (atelier, directions, parcours)
  part de ce texte, plus des usages.
- 2026-12-03 — Atelier rempli. Synthèse : [atelier-synthese.md](atelier-synthese.md) (« élégance canaille », Gloock,
  papier et lin, dessins à l'encre produits par nous). Palettes recadrées : papier + encre + une touche (section 9).
  **Ensuite** : vote des touches, puis 3 pistes sur un seul écran, du plus « maison » au plus « canaille ».
- 2026-12-03 — Nom **Gumi** retenu (décision 2026-12-08), personnage **Bok** le crapaud. Palettes non figées : terre
  cuite et lin, sanguine sur papier, tabac et lie-de-vin restent ouvertes. Planche de personnage (6 poses + 2 logos +
  icône) : https://claude.ai/artifact/GDMDbGorYa1cTWRVXnq8UU (source dans le scratchpad, à verser dans le dépôt quand
  le style sera validé). **Ensuite** : retours sur Bok, puis 3 pistes sur un écran.
- 2026-12-03 — Bok : silhouette validée de face (proportions, pierre, paupières), mais nos rendus (crayon généré,
  trait vectoriel) ne sont ni réalistes ni engageants. **Le dessin est confié à un illustrateur** ; brief dans
  [atelier-synthese.md](atelier-synthese.md). Palettes retenues à l'atelier : terre cuite et lin, sanguine, tabac et
  lie-de-vin. **Trois pistes sur l'accueil**, de la maison à la canaille (place de Bok réservée) :
  https://claude.ai/artifact/RhbW4AHkf2Vvq9yDsQnCb3. **Ensuite** : choix d'une piste (ou mélange), puis l'appliquer
  à une étape de dégustation, la révélation et le journal.
- 2026-12-03 — Pistes refaites avec les skills (frontend-design en deux passes, design-taste-frontend, minimalist-ui,
  ui-ux-pro-max) : l'écran ne montre que ce qu'il faut pour agir (ni nom d'app, ni phrase de présentation ; le nom
  **Gumi** reviendra quand un agent aura dessiné son logotype). **Piste retenue : la maison** (terre cuite et lin),
  variante C : https://claude.ai/artifact/MPSaifYjnt2itjRAongJBB. En haut **« Déguster à l'aveugle »**, une bouteille
  dont l'étiquette est masquée par des bandes de papier ; en bas **« Me souvenir »**, une vraie étiquette de vin
  (double filet, N° du vin dans le journal, petit mot puis grand nom, ligne rouge). Les choix sont des verbes. Vignette :
  un château au trait (recommandé) ou rien, à trancher. **Ensuite** : appliquer la piste à une étape de dégustation,
  à la révélation et au journal.
- 2026-12-03 — **Recul demandé** : on ne décline pas d'écrans tant que le thème n'est pas choisi. « La maison » n'était
  qu'un nom de travail (la piste la plus calme) : la direction s'appelle **terre cuite et lin**. Accueil : « Me souvenir »
  sur une ligne, château retenu, « Prendre une photo de l'étiquette ». Douze idées d'expérience croquées, par moment
  (déguster sans formulaire, révéler, garder, à plusieurs) et deux fils rouges (la carte, l'étiquette) :
  https://claude.ai/artifact/N5FCWYBcih8cf6if3P8yDv. **En attente** : choix du fil rouge et des idées à pousser.
- 2026-12-03 — Idée « le verre qui se remplit » (et les deux verres côte à côte) **écartée** : prototype en shader essayé
  (verre de dégustation sans pied), jugé loin du niveau de qualité attendu. Dix idées restent sur la page d'idées.
- 2026-12-03 — **Fil rouge proposé, tiré du pourquoi : « Explorer ton goût »** (candidats écartés : tes mots, le miroir,
  la table). La carte des saveurs en est l'objet : déguster = situer son vin, révéler = découvrir où il était,
  Mon palais = une carte sous brouillard que chaque verre lève, avec « à essayer » au bord. Trois écrans avec les vraies
  positions des 48 cépages rouges de la base : https://claude.ai/artifact/FdPqV1BZW3prAKvEar3pfr.
  **En attente** : validation du fil rouge.
- 2026-12-03 — **Fil rouge validé : « Explorer ce que tu dégustes »** ; décision
  [2026-12-09-explorer-ce-que-tu-degustes](../decisions/2026-12-09-explorer-ce-que-tu-degustes.md). **Phase 4 lancée.**
  Lot 1 (fondations) : palette terre cuite et lin dans `tokens.css`, Gloock et Instrument Sans embarquées (78 Ko),
  échelle de texte relevée (13 px minimum, P0 de l'audit), nouvel accueil (bouteille masquée, étiquette au château,
  « Me souvenir », Journal, Mon palais), « À plusieurs » depuis l'écran qui précède la dégustation.
  `test:ecrans` 42/42. **Ensuite** : lot 2, la carte des saveurs au cœur de la dégustation (« Où est ton vin ? »).
- 2026-12-03 — **Lot 2 : la carte des saveurs suit la dégustation.** À l'étape Structure (Débutant, Amateur), une
  section « Où est ton vin ? » place le point « Toi » sur la carte des cépages du type dégusté, dès que la matière et
  l'acidité sont notées, et nomme en clair les trois cépages les plus proches (rien de la bouteille, règle 5). Aux
  Hypothèses, toucher un cépage de la carte le choisit (en solo). Carte redessinée : courbes de niveau où les cépages
  se tassent (dépendance `d3-contour`, calcul local, hors ligne), noms en Gloock, placement des noms sans chevauchement
  (positions éloignées reliées par un trait). `test:ecrans` 44/44.
  **Ensuite** : lot 3, la révélation sur la carte (le vrai cépage, ta piste, toi).
- 2026-12-03 — **Lot 3 : la révélation sur la carte.** Pendant la mise en scène, la carte remplace l'ancien logogramme :
  « Toi » et ta piste dès le départ (tes notes seulement), puis la tache du vrai cépage s'allume au moment où le cépage
  est révélé (opacité seule, coupée si le mouvement est réduit). La comparaison s'ouvre sur la carte, avec une phrase
  sans jugement (« Tu l'as trouvé plus puissant que la plupart des Gamay : chaque vin a le droit de s'en écarter »).
  Libellés en capitales retirés (en-têtes, badges, tableau, révélation). `test:ecrans` 44/44.
  **Ensuite** : lot 4, Mon palais sous brouillard.
- 2026-12-03 — **Lot 4 : Mon palais sous brouillard.** Une carte par type de vin bu, dès la première bouteille : un
  brouillard couvre les cépages, chaque bouteille en dégage les alentours. Seuls les cépages bus sont nommés ;
  « à essayer » au cœur de ce que tu aimes (dès trois vins aimés), sinon au bord du brouillard (cépages jamais goûtés,
  proches de ceux bus). « Tu as goûté 4 cépages sur les 48 de cette carte » : un état d'exploration, pas une note.
  Prototypes `?vue=` de Mon palais retirés (`PalateProto`, `palateViews`). `test:ecrans` 45/45.
  **Ensuite** : lot 5, journal, souvenir, à plusieurs, réglages et écran d'avant dégustation.
- 2026-12-03 — **Lot 5, première partie (skill `frontend-design`, plan dans le scratchpad, critique sur captures).**
  Constat du skill : notre palette validée tombe dans le trait n° 1 du « AI slop » (crème, serif, terre cuite) et les
  écrans dans le n° 4 (le kit de cartes identiques). **Erreur de ma part** : j'ai conclu « on garde la palette », alors
  que la règle tranchée le matin même avec les skills est « la couleur est un champ entier, jamais un simple accent ».
  Les lots 2 à 5 l'ont enfreinte (fond crème et accents terre cuite partout) : à corriger avant d'aller plus loin. Fait : `Card` devient une section sans boîte (titre Gloock), journal en livre de cave
  (rangées numérotées N°, liseré à la couleur du vin, sans point médian), journal vide qui propose d'agir, « Avant de
  goûter » et « À plusieurs » alignés à gauche sans icône décorative, niveaux en contrôle segmenté, « Réglages »,
  logogramme retiré. Carte : toute la carte se touche (cible ≥ 44 px, cépage le plus proche), carte au niveau
  Confirmé sans cépages proches (demande utilisateur). `test:ecrans` 47/47.
  **Reste** : en-tête N° de la fiche, Souvenir, Rejoindre ; audit des lots 2 à 4 avec `redesign-existing-projects`
  et `ui-ux-pro-max`.
- 2026-12-03 — **Lot 5, fin (skills `redesign-existing-projects` pour l'audit, `ui-ux-pro-max` pour la recherche
  et la check-list `pro-rules.md`).** Le paysage et la feuille gagnent la fiche (le N° du vin en titre, son nom en
  grand dans le champ), la comparaison (le bilan juste/proche/à revoir dans le champ, plus de carte « résumé »),
  le souvenir et les réglages. Actions des réglages à l'encre. Check-list en 375 px : aucun débordement, aucun texte
  sous 12 px, aucune erreur ; pastilles portées à 44 px, zone de toucher de 44 px autour des « ? », étoiles non
  écrasées. `test:ecrans` 49/49.
  **Reste** : les tailles sont en px, la grande taille de texte d'iOS ne s'applique donc pas (à décider) ; la liste du
  journal n'a que le bas de l'écran ; un deux-points orphelin dans Mon palais ; un libellé au-dessus du titre sur
  l'écran Cépage et « M'entraîner ».
- 2026-12-03 — **Les restes du lot 5 faits** (skill `ui-ux-pro-max`, vérification en 375 px à 17, 23 et 28 px de
  texte). Le texte suit la taille choisie sur le téléphone (décision 2026-12-10-grande-taille-de-texte) ; la carte du
  journal se replie quand on parcourt la liste ; deux-points tenus par une espace insécable ; plus aucun libellé
  au-dessus d'un titre (Cépage passé au paysage et à la feuille). `test:ecrans` 49/49. Compte rendu de la journée :
  [journee-2026-12-03.md](journee-2026-12-03.md).
  **Ensuite** : le parcours Mémoire, le canevas à remettre à jour, puis la revue (phase 5).
- 2026-12-04 — **Pas de recul : audit `main` contre `design`** ([audit-main-contre-design.md](audit-main-contre-design.md)),
  skills `redesign-existing-projects`, `minimalist-ui`, `frontend-design`. Constat : la terre cuite couvre 11 à 30 %
  de chaque écran (0 à 7 % pour le bordeaux de `main`), cartes et robes enfermées dans des plaques, Mon palais et la
  comparaison moins lisibles. Recommandation : couleur rare (révélation, accueil), lin partout, rien dans des cadres.
  **En attente** : choix de l'utilisateur.
- 2026-12-04 — **Recommandation de l'audit appliquée** (décision 2026-12-10-couleur-rare ; skill `frontend-design` :
  plan puis critique sur captures face à `main`). Lin partout, terre cuite seulement à la révélation et sur la tuile
  de l'accueil, plus de plaques, tableau d'abord à la comparaison, « Ce que tu bois » d'abord dans Mon palais,
  consigne de dégustation en une ligne, « DÉGUSTER » en capitales retiré, niveaux de nouveau sur une ligne.
  `test:ecrans` 49/49.

- **2026-12-04, vérification sur captures** : révélation parcourue bande par bande, écrans non couverts capturés ; étiquette qui débordait, « Toi » à l'encre, cadre de la carte, zoom coupé en carré et derniers tics corrigés. Détail : [audit](audit-main-contre-design.md#vérification-sur-captures-après-la--couleur-rare--2026-12-04).
- **2026-12-04, page du verre, lot 1 (l'énigme)** : la bouteille aux bandes remplacée par une énigme composée depuis la base ; « Toi » revenu à l'encre. 49/49, base sans erreur.
- **2026-12-04, page du verre, lot 2** : la dégustation devient une page qui se remplit, une question à la fois ; ton point se glisse sur la carte. 52/52, base sans erreur.
- **2026-12-04, page du verre, lot 3** : après l'énigme, ta page relue face au vin, mot par mot, puis le tableau ; pied d'écran allégé. 54/54, base sans erreur.
- **2026-12-04, page du verre, lot 4** : à plusieurs, chacun son énigme et sa page, avant le mot de l'hôte et la table. 56/56.
- **2026-12-04, page du verre, lot 5** : tes mots en tête de Mon palais, le journal en carnet. 58/58. Les 5 lots du plan sont faits.

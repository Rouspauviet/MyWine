# 40 — QA

> **En bref** — Tests automatiques : `cd web && npm run check:knowledge` vérifie la base et rejoue les cas de
> dégustation (`knowledge/tests/cas.yaml`) et de lecture d'étiquette (`knowledge/tests/cas-etiquettes.yaml`) ; le build
> les lance aussi. Après `npm run build`, `npm run test:ecrans` parcourt les écrans clés en taille iPhone
> (accueil, journal, Mémoire, robe unique, révélation, écrans à la demande, hors ligne). Le reste se teste à la main, en vue mobile, avec la checklist ci-dessous ; noter en bas
> ce qui a été vérifié et quand.

Checklist de test manuelle.

## Avant de tester

- En local : `cd web && npm run dev`, puis ouvrir `http://localhost:5173` en vue mobile (outils de développement → mode appareil).
- Sur iPhone : voir [publier.md](publier.md).

Les points marqués **(auto)** sont vérifiés par `npm run test:ecrans` : à regarder à la main seulement sur iPhone.

## Checklist de régression

### Parcours Aveugle

- [ ] Accueil → "Dégustation à l'aveugle" → Sommeil → "Commencer" ouvre le choix du type
- [ ] "Continuer" désactivé tant qu'aucun type n'est choisi
- [ ] Pour chaque type (Rouge, Blanc, Rosé, Pétillant, Orange) : les étapes Perception et Structure affichent le bon vocabulaire
- [ ] Clairet / Autre : étape Structure en saisie libre
- [ ] Champs conditionnels : "Texture des tanins" n'apparaît que si tanins ≠ quasi absents ; "Type de minéralité" que si minéralité ≠ absente
- [ ] Aide `?` : s'ouvre et se referme
- [ ] Cépages : autocomplétion, ajout par virgule, par Entrée et en quittant le champ, suppression d'une étiquette
- [ ] Changer de type après saisie → confirmation → robe, arômes et structure effacés, hypothèses conservées
- [ ] **Anti-révélation** : aucun champ réel (nom, photo, prix) avant l'écran Révélation
- [ ] Fermer l'onglet à l'étape 3, rouvrir → carte "Reprendre" sur l'accueil → retour à l'étape 3 avec les données
- [ ] "Abandonner" → confirmation → brouillon supprimé, plus de carte "Reprendre"
- [ ] Révélation en solo : "Photographier l'étiquette" ouvre l'appareil photo, puis le formulaire avec la photo ; annuler la prise de vue laisse sur le moment de vérité
- [ ] Révélation : choisir une appellation suggérée remplit région et pays
- [ ] Révélation → "Comparer et enregistrer" → résumé, badges Juste / Proche / À revoir cohérents
- [ ] Millésime à ± 2 ans → "Proche"
- [ ] Au moins un indice dans "À retenir" (ex : rouge, tanins marqués + corps ample)
- [ ] "Je ne connais pas la bouteille" → fiche enregistrée, "Comparaison impossible"

### Expérience visuelle (v4)

- [ ] Perception : nuancier en gouttes de vin, **une seule robe** (auto), roue des arômes (toucher une part la colore, le centre compte les familles)
- [ ] Structure : sucrosité d'un blanc en premier, chaleur avant la longueur (auto pour le rouge), sucrosité d'un rouge en dernier ; effervescence d'un pétillant en premier ; jauges pour tanins, corps, acidité, longueur ; retoucher le niveau choisi l'efface ; texture des tanins et maturité restent en pastilles
- [ ] Une fiche créée avant la v3 s'ouvre et se modifie sans perte
- [ ] Après "Comparer et enregistrer" (ou le code, à plusieurs) : le logogramme se trace puis se ferme (auto) ; réponses dévoilées une à une, puis la bouteille et sa photo ; "Tout révéler" saute ; rouvrir la comparaison ne rejoue pas
- [ ] Comparaison : carte "D'où il vient" (région réelle, hypothèse, trait), profil comparé en tête de "Pour comprendre"
- [ ] "Partager mon résultat" : la feuille de partage propose une image ; en solo aussi
- [ ] Accueil et journal → "Mon palais" : ce que tu aimes (phrase, tache « Ce que tu aimes », à essayer — dès trois vins aimés d'un type), palais à l'aveugle et penchants, ce que tu bois, carte de France (toucher une région) ; journal vide → message d'attente
- [ ] Débutant, étape Hypothèses (rouge ou blanc, corps ou tanins et acidité notés) : carte des saveurs avec le point "Toi" ; Amateur : la carte dans "Aide-moi à raisonner"
- [ ] Comparaison : carte des saveurs du type de vin (rouge, blanc, rosé, bulles) — tache du cépage à la couleur du vin, piste en pointillé, « Toi », noms lisibles dans le cadre ; toucher un cépage ouvre sa fiche
- [ ] Comparaison : profil comparé en vagues, comparé à l'appellation révélée (rouge, blanc, rosé, bulles : corps et vivacité)
- [ ] Hypothèses : pistes d'origine regroupées (« Plutôt Loire, Bourgogne ou Alsace », barre, liste au toucher)
- [ ] Mise en ligne : « Une nouvelle version est prête » sur l'accueil après une mise en ligne (revenir sur l'app depuis une autre)
- [ ] Fiche cépage : profil, arômes, voisins, carte de France, bouteilles du journal ; cépage hors base → message
- [ ] Confirmé : "Plus précisément" sous la roue ; retirer une famille retire ses arômes précis ; visibles sur la fiche
- [ ] Débutant avec une dégustation antérieure du même type : "Par rapport à…" règle la jauge du corps
- [ ] Entraînement : une réponse affiche la bonne, l'explication et "Un autre" ; aucun compteur
- [ ] Réglage "Réduire les animations" de l'iPhone : la révélation s'ouvre sans animation

### Niveaux

- [ ] Sommeil : quatre niveaux, le dernier choisi est présélectionné la fois suivante
- [ ] Débutant, rouge ou blanc, étape Hypothèses : rappel des notes, trois marches (climat, style, cépage), chaque cépage dit en quoi il colle ou s'écarte
- [ ] Débutant en solo : 4 cépages compatibles puis "Voir d'autres cépages" ; rosé ou pétillant : cépages à cocher, sans marches
- [ ] v3 — Amateur : « D'où vient-il ? » (région ou pays) → pays et climat affichés comme déduits ; pistes « D'après tes notes, pense à… » ; cépage pas à pas ; « As-tu pensé à… » pour l'appellation
- [ ] v3 — Confirmé : aucune piste tant qu'il ne touche pas « Demander une piste à l'app » ; « pistes de l'app » apparaît alors dans le résultat
- [ ] v3 — Révélation : « Tu as aimé ? » avant de voir l'étiquette ; photo souvenir → lecture discrète sur le téléphone ; bouton « Le dos de l'étiquette » après la 1ʳᵉ photo ; « Pour comprendre » : appellation, sols, millésime
- [ ] Base de connaissances : `npm run check:knowledge` → 0 erreur, tous les cas réussis
- [ ] Confirmé : pas de bouton d'aide ; Expert : ni bouton ni indices
- [ ] À plusieurs, bouteille d'assemblage : aucun autre cépage de la bouteille parmi les propositions, même écrit autrement ("Grenache noir")
- [ ] Débutant : Structure réduite à 2–3 champs avec aides ouvertes ; Hypothèses en choix à cocher ; Style réduit
- [ ] Débutant en solo : cépages courants du type supposé, liste des pays, 4 tranches d'âge
- [ ] Expert : appellation, millésime, producteur, climat, sol visibles sans déplier
- [ ] Tranche d'âge contenant le vrai millésime → "Juste" ; à 2 ans près → "Proche"

### Dégustation à plusieurs (site en HTTPS, idéalement deux téléphones)

- [ ] Accueil → "Dégustation à plusieurs" → choix "Faire deviner" / "Rejoindre"
- [ ] App installée → "Rejoindre" : l'appareil photo s'ouvre dans la page, le QR code de l'hôte mène à l'écran d'arrivée, la fiche finit dans le journal de l'app
- [ ] "Rejoindre" : lien collé → "Ouvrir l'invitation" ; texte quelconque → message ; appareil photo refusé → message, collage possible
- [ ] Écran d'arrivée dans Safari : ligne "Tu as déjà MyWine sur ton écran d'accueil ?" ; absente dans l'app installée

- [ ] Hôte : prénom obligatoire, puis au moins nom / producteur / appellation
- [ ] Invitation : QR code affiché, code de révélation masqué par défaut
- [ ] Le QR code se scanne avec l'appareil photo d'un autre téléphone, à distance de table
- [ ] "Partager le lien" ouvre la feuille de partage
- [ ] Invité : "{Hôte} t'invite…", choix du niveau, wizard avec "Organisée par {Hôte}"
- [ ] Invité Débutant : la bonne réponse figure parmi les 4 cépages et les 4 régions (ou pays)
- [ ] **Anti-révélation** : aucune info de la bouteille visible chez l'invité avant le code
- [ ] Code faux → message, nouvel essai possible ; minuscules acceptées
- [ ] Code juste → comparaison, fiche au journal de l'invité avec prix et appellation
- [ ] "Partager mon résultat" → texte lisible dans une messagerie
- [ ] Rouvrir le lien d'invitation → reprise de la dégustation, pas de doublon
- [ ] Fiche de l'hôte → "Rouvrir l'invitation et le code"
- [ ] Adresse de test en Wi-Fi (HTTP) → message expliquant qu'il faut la version en ligne

### Pour comprendre, indices, mot de l'hôte

- [ ] Rouge, Syrah, tanins marqués et corps ample saisis → "c'est typique du cépage Syrah"
- [ ] Perception opposée au profil → explication sans jugement ; perception voisine → rien
- [ ] Cépage absent de la base → pas de ligne sur le cépage, pas d'erreur
- [ ] Fiche Mémoire avec un cépage connu → texte sur le cépage, sans rapprochement
- [ ] Invité : "Demander un indice" → climat, puis style, puis dernier indice selon le niveau
- [ ] Débutant, dernier indice → deux cépages disparaissent des propositions, jamais le bon
- [ ] Le nombre d'indices apparaît dans le résumé, la fiche et le texte partagé
- [ ] Mot de l'hôte : absent du lien en clair, affiché à la révélation chez l'invité
- [ ] Leurres : pour une Syrah, les propositions contiennent Grenache, Mourvèdre ou Malbec

### Assistant IA (avec une clé d'API créditée)

- [ ] Sans clé : aucun bouton "Remplir depuis la photo", aucune carte IA chez l'hôte
- [ ] Paramètres : coller la clé → "Clé enregistrée (se termine par …XXXX)", jamais affichée en entier
- [ ] Ajouter une photo → "Lecture de l'étiquette…" puis « Lu sur la photo : … » ou une ligne discrète « Rien de sûr lu » ; **un champ déjà saisi n'est pas écrasé** ; durée de lecture sur iPhone à noter
- [ ] Sans clé, avec une photo → ligne "Astuce : avec une clé d'API Claude…"
- [ ] Modifier une fiche existante : ses photos ne déclenchent pas de nouvelle lecture
- [ ] Hôte avec assistant : chez un invité Débutant, bandeau de piste d'attention aux étapes 1 et 2, indices rédigés pour la bouteille
- [ ] **Anti-révélation** : ni la piste ni les indices ne nomment le cépage, la région, le producteur ou le millésime
- [ ] Étiquette courbe, puis face + contre-étiquette
- [ ] Hôte : "Ajouter ce qu'on attend de ce vin" → texte visible chez l'invité après le code
- [ ] Mode avion → message "Pas de connexion", le reste du formulaire reste utilisable
- [ ] Clé fausse → "La clé d'API est refusée"
- [ ] "Retirer la clé" → les boutons IA disparaissent
- [ ] "Partager mon assistant avec un ami" → avertissement, QR code, code de 8 lettres ; le lien envoyé ne contient pas le code
- [ ] Chez l'ami : lien ouvert, code faux → "Ce code ne correspond pas" ; bon code → "Assistant activé", lecture d'étiquette disponible
- [ ] Chez l'ami, paramètres : "Assistant prêté par un ami", pas de bouton de partage
- [ ] App installée sur iPhone : coller le lien dans le champ de la clé → "Ouvrir le lien de partage"
- [ ] La sauvegarde exportée ne contient pas la clé

### La table (à plusieurs)

- [ ] Invité : « Montrer mon résultat à l'hôte » → prénom, QR code ; « Envoyer le lien »
- [ ] Hôte : carte « 4 · La table » → scanner deux téléphones → « La table » : prénoms, perçu de la table, pistes comptées
- [ ] Un résultat d'une autre dégustation est refusé ; rescanner le même invité ne le compte pas deux fois

### Parcours Mémoire

- [ ] Accueil → "Mémoriser un vin" → enregistrer à vide → message de validation
- [ ] Une photo seule suffit pour enregistrer
- [ ] L'écran tient sans défiler ; « Compléter la bouteille » et « Plus de détails » déplient le reste
- [ ] Enregistrer pendant la lecture de l'étiquette → la fiche se complète d'elle-même, « Lu sur la photo… Vérifie »
- [ ] Prix avec virgule (`32,5`) → affiché `32,50 €` sur la fiche et dans le journal
- [ ] Date modifiable → le journal est trié en conséquence

### Photos

- [ ] iPhone : le bouton propose appareil photo et photothèque
- [ ] Plusieurs photos, suppression d'une photo avant enregistrement
- [ ] Vignette dans le journal, galerie sur la fiche, agrandissement au toucher
- [ ] Photo d'iPhone en portrait : orientation correcte

### Journal et fiche

- [ ] Recherche (sans accents : `rhone` trouve `Rhône`)
- [ ] Filtres À l'aveugle / Mémoire / Coups de cœur
- [ ] Modifier une fiche à l'aveugle : corriger la réalité recalcule la comparaison ; les hypothèses ne sont pas modifiables
- [ ] Supprimer une fiche → disparaît du journal, compteur de photos des paramètres mis à jour

### Sauvegarde

- [ ] Exporter → fichier `mywine-sauvegarde-AAAA-MM-JJ.json`
- [ ] Effacer toutes les données → journal vide
- [ ] Importer le fichier → fiches **et photos** restaurées
- [ ] Importer un fichier quelconque → message d'erreur clair

### Installation et hors ligne (site en HTTPS uniquement)

- [ ] Safari → Partager → Sur l'écran d'accueil → l'app s'ouvre sans barre d'adresse
- [ ] Encoche et barre d'accueil : rien n'est masqué, les boutons du bas restent accessibles
- [ ] Mode avion après une première visite → l'app s'ouvre et fonctionne, écrans chargés à la demande compris (auto dans Chromium ; à vérifier sur iPhone)
- [ ] Après une mise en ligne : l'accueil affiche « Une nouvelle version est prête » ; le toucher ouvre la nouvelle version
- [ ] Aucun zoom automatique en touchant un champ
- [ ] Clavier ouvert : le champ en cours de saisie reste visible

## Vérifié le 2026-12-03 (v4, navigateur, format mobile 393×852)

- **Assistant IA avec une fausse API** (aucune vraie clé ; requêtes interceptées) : clé enregistrée et affichée masquée ; modèle choisi envoyé ; sortie structurée ; fiche remplie depuis une photo ; un champ saisi n'est pas écrasé ; 2ᵉ photo → les deux envoyées ; invitation préparée par l'assistant ; clé refusée (401) → marquée refusée, lecture sur le téléphone en repli, plus aucun appel, bandeau dans les Paramètres, option masquée pour l'invitation. Note : le SDK 1.8.0 envoie la clé dans l'en-tête `Authorization: Bearer`, pas `x-api-key` (normal). Non vérifié : appel réel, iPhone.
- **Photo souvenir** : 53 photos réelles passées dans l'app ; appellation 31/43, millésime 27/41, ~2,5 s par photo sur ordinateur ; devant puis dos → « Lu sur les photos ».
- **Fin de parcours** : « Mon journal » / « Accueil » sur la comparaison et sur la fiche juste après un ajout ; absents quand la fiche est ouverte depuis le journal.

## Vérifié le 2026-11-13 (navigateur de bureau, viewport 375×812)

Parcours Aveugle complet (rouge), autocomplétion cépages et appellation, photo compressée, comparaison et indices, modification de fiche avec recalcul, parcours Mémoire et validation, journal avec filtres et vignette, aller-retour export → effacement → import, reprise de brouillon.

Même jour, après ajout des niveaux et de la dégustation à plusieurs : création d'une invitation (validations, QR code, code masqué, bouteille absente du lien en clair), invité Débutant de bout en bout (choix multiples, mauvais code refusé, bon code, comparaison, texte de partage, réouverture du lien sans doublon), niveau Expert.

Même jour, après ajout de la pédagogie et de l'assistant : leurres plausibles, indices (climat, style, deux cépages écartés), mot de l'hôte chiffré et révélé, fiche "Pour comprendre" (confirmation, écart, cépage inconnu, fiche Mémoire). Assistant IA testé **avec un faux serveur** (`window.fetch` remplacé) : enregistrement de la clé, lecture d'étiquette sans écraser un champ saisi, profil attendu joint à l'invitation et affiché chez l'invité.

**Assistant IA, essai réel du 2026-11-13** sur une photo d'étiquette plate et nette (Cour-Cheverny, réduite à 1600 px, une seule photo) :

| Modèle | Lecture | Coût mesuré (lecture + profil attendu) |
|---|---|---|
| Sonnet 5.5 | Tous les champs lisibles justes ; cépage Romorantin déduit de l'appellation | environ 1 centime (3 334 + 530 tokens en entrée, 102 + 145 en sortie) |
| Haiku 5.5 | Tous les champs lisibles justes ; cépage laissé vide | moins de 0,1 centime |

Une photo de cette taille compte environ 3 300 tokens. Même jour, préparation d'une dégustation (`prepareTasting`, Sonnet 5.5) sur un champagne et un malbec argentin : pistes, indices, leurres et profil pertinents, sans fuite ; environ 0,6 centime par invitation (≈ 1 350 tokens en entrée, 350 en sortie). Contre-étiquette de champagne lue sans erreur (4 960 tokens en entrée).

2026-11-14, partage de l'assistant : parcours complet vérifié dans le navigateur avec une fausse clé (code faux refusé, bon code accepté, clé marquée prêtée, lien collé dans les paramètres). À valider entre deux iPhone.

2026-11-14, guidage par niveau (étape 1) : raisonnement vérifié sur trois profils (rouge léger → Pinot Noir et Gamay, rouge puissant → Syrah, Mourvèdre, Malbec, blanc vif → Sauvignon), écran Hypothèses vérifié aux quatre niveaux en format mobile, en solo et à plusieurs ; 300 tirages de leurres sur un assemblage Syrah / Grenache noir / Mourvèdre / Cabernet-Sauvignon sans aucun cépage de la bouteille.

2026-11-14, rejoindre depuis l'app : écran de choix, collage d'un lien et arrivée vérifiés en format mobile ; décodage d'un QR code d'invitation de 760 caractères vérifié sur une image de synthèse. Le lecteur n'a pas pu être essayé avec une vraie caméra.

2026-11-14, expérience visuelle (branche `v3-visuel`) : sur six dégustations de test, vérifiés en format mobile la mise en scène de la révélation, la carte, le profil comparé, "Mon palais" (dont un penchant détecté), le nuancier, la roue des arômes, les jauges et l'image de partage générée. Non vérifiés : la feuille de partage d'image, le toucher sur la roue et les animations sur un vrai iPhone.

Même jour, second lot : carte des saveurs (comparaison, "Mon palais", étape Hypothèses), fiche cépage, entraînement, arômes précis et repère du Débutant vérifiés en format mobile sur des dégustations de test.

**Reste à valider** : toute l'expérience visuelle sur iPhone, lecteur de QR code sur iPhone (app installée et Safari), étiquettes courbes, reflets, face + contre-étiquette, étiquettes étrangères, et l'appel depuis le navigateur d'un vrai iPhone (l'essai a été fait hors navigateur).

**Non vérifié** : le scan réel du QR code entre deux téléphones, la feuille de partage, et tout ce qui dépend d'un vrai iPhone (appareil photo, installation, zones sûres, clavier, feuille de partage à l'export) et le mode hors ligne.

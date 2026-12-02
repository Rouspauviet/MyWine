# 30 — Engineering

> **En bref** — React + Vite, PWA hors ligne, données dans IndexedDB, sans serveur. Le contenu vin vient
> de `web/knowledge/` (YAML transformés en modules au build ; appellations : un dossier lu comme une liste),
> exploité par `src/utils/engine.js` (pistes) `src/utils/origines.js` (déductions) et `src/utils/etiquette.js` (lecture d'étiquette) ;
> les noms se retrouvent par les index de `src/data/knowledgeBase.js`. Lire selon le besoin : arborescence →
> Structure · URL → Routes · moteur → Base de connaissances et moteur · à plusieurs → Dégustation à
> plusieurs · IA → Assistant IA · iOS/Safari → Pièges.

Architecture technique, routes, pièges ; le modèle de données est en fin de page.

## Stack

| Couche | Techno | Notes |
|---|---|---|
| UI | React 19, fichiers `.jsx` | Pas de TypeScript |
| Build | Vite 8 | `base: './'` → fonctionne dans n'importe quel sous-dossier |
| Navigation | React Router 7, `HashRouter` | URLs en `#/…` : aucun réglage serveur nécessaire |
| Persistance | IndexedDB via `idb` | `web/src/db/db.js` |
| Icônes | `lucide-react` | |
| QR code | `qrcode` | Invitation de la dégustation à plusieurs |
| Assistant IA | `@anthropic-ai/sdk`, chargé à la demande | Optionnel — `web/src/utils/ai.js` |
| Chiffrement | Web Crypto (`crypto.subtle`) | AES-GCM, clé dérivée du code par PBKDF2 — `web/src/utils/session.js` |
| Style | CSS vanilla : `tokens.css` + `app.css` | Aucune valeur en dur hors `tokens.css` |
| Hors ligne | Service worker écrit à la main | `web/public/sw.js` |
| Base de connaissances | Fichiers YAML (`web/knowledge/`), lus par le paquet `yaml` à la construction | Plugin Vite `mywine-knowledge` dans `vite.config.js` |
| Lecture d'étiquette | `tesseract.js` + modèle français compact, servis par l'app (`ocr/`) | Chargés à la première photo — plugin Vite `mywine-ocr-files` |

Pas de store global : chaque écran charge ce dont il a besoin depuis IndexedDB (`useAsync`).

## Structure `web/`

```
index.html                 ← métadonnées PWA / iOS
vite.config.js             ← plugins : base de connaissances (YAML → modules), fichiers de lecture d'étiquette (ocr/)
knowledge/                 ← BASE DE CONNAISSANCES (contenu vin, YAML) — sommaire généré : knowledge/INDEX.md, guide : knowledge/README.md
  appellations/{france,etranger}/*.yaml  ← un fichier par région / par pays, importés comme une seule liste (scripts/knowledge-dir.mjs)
  cepages · regions · pays · appellations · styles · aromes · climats · assemblages · sols
  millesimes · producteurs · autres-cepages · cas (cas de test) .yaml ; A_RELIRE.md (doutes, généré depuis les champs `doute`)
scripts/
  check-knowledge.mjs      ← vérification de la base, rejeu des cas, couverture (npm run check:knowledge)
  node-loader.mjs, register-loader.mjs ← permettent à Node d'importer le code de l'app (YAML, imports sans extension)
public/
  manifest.webmanifest · sw.js · icônes
src/
  main.jsx                 ← montage React + enregistrement du service worker (production)
  App.jsx                  ← routes
  styles/
    tokens.css             ← source de vérité visuelle
    app.css                ← classes de l'app
  db/
    db.js                  ← modèle (newRecord, emptyReality…) + accès IndexedDB
  data/
    wineData.js            ← les mots du formulaire (options de chaque champ, par type de vin)
    formulaire.js          ← LE FORMULAIRE : champs de la bouche, ordre, niveaux, aides — seul endroit où l'on ajoute un champ
    vocabulary.js          ← le formulaire vu par la base (tiré de formulaire.js) : champs des signatures, mots de fréquence
    knowledgeBase.js       ← POINT D'ENTRÉE UNIQUE de la base (import des YAML, index des noms, parts des cépages)
    vues.js                ← la base présentée pour les écrans : cépages (findGrape, grapeKey), régions, appellations, autocomplétion
    levels.js              ← niveaux, préférences, cépages courants par couleur (tirés de la base)
    sensory.js, franceMap.js ← jetons de couleur de la saisie sensorielle, carte de France
  utils/
    text.js                ← normalize, dates, prix, libellés, titres de fiche
    comparison.js          ← computeComparison() + indices
    photos.js              ← compression, vignettes, usePhotoDraft, usePhotoUrls
    backup.js              ← export / import complet
    session.js             ← dégustation à plusieurs : invitation chiffrée, choix multiples, indices, révélation
    pedagogy.js            ← fiche "Pour comprendre" (calculée à l'affichage)
    ai.js                  ← assistant IA optionnel : clé locale (et clé refusée), lecture d'étiquette, profil attendu
    engine.js              ← MOTEUR DE PISTES : cépages, régions, appellations classés d'après les notes
    origines.js            ← déductions : appellation → région, pays, couleur ; origine choisie → pays, climat
    etiquette.js           ← lecture du texte d'une étiquette (vocabulaire fermé, ne devine rien)
    ink.js                 ← dessin à l'encre partagé (logogramme, gouttes de robe)
    ocr.js                 ← lecture de la photo d'étiquette sur l'appareil (Tesseract)
    reasoning.js           ← raisonnement guidé (notes en mots, climat, âge) bâti sur le moteur
    profile.js, distribution.js, palate.js, shareCard.js, aiShare.js ← v3 : profil comparé, Mon palais, image de résultat, prêt de l'assistant
  components/
    Layout.jsx             ← Screen, Header, Body, Footer, Card, InfoRow, ConfirmModal, useAsync
    Inputs.jsx             ← Field, TextField, ChipGroup, TagInput, SuggestInput, Slider, RatingStars, Switch
    Forms.jsx              ← PhotoPicker, LabelReader (lecture d'étiquette), BottleForm, ImpressionForm, AppellationInput
    Hypotheses.jsx         ← écran Hypothèses par niveau : origine et déductions, pistes, petit cours, assemblages
    Reasoning.jsx          ← cépage pas à pas (Amateur), GrapeChoice, Insight
    LevelPicker.jsx        ← choix du niveau
    Sensory.jsx, FlavorMap.jsx, FranceMap.jsx, Charts.jsx, RevealSequence.jsx, QrScanner.jsx ← v3 visuelle
  screens/
    Home · Sleep · Tasting · Reveal · Comparison · Souvenir · RecordEdit · Journal · Entry · Settings
    HostNew · HostSession · Join · Group · JoinScan   ← dégustation à plusieurs
    Palate · Grape · Quiz · AssistantJoin            ← Mon palais, fiche cépage, entraînement, prêt de l'assistant
```

## Routes

| Route | Écran | Mode |
|---|---|---|
| `/` | Home | — |
| `/sleep` | Sleep — rituel, crée le brouillon | Aveugle |
| `/tasting/:id` | Tasting — type + wizard 3 étapes (Perception, Structure, Hypothèses) | Aveugle |
| `/reveal/:id` | Reveal — « Tu as aimé ? », moment de vérité + formulaire bouteille (lecture de la photo) | Aveugle |
| `/comparison/:id` | Comparison — mise en scène, puis hypothèses vs réalité, « Pour comprendre » | Aveugle |
| `/souvenir/:id` | Souvenir — coup de cœur, impression, ressenti, occasion, accords | Aveugle |
| `/group` | Group — choix : faire deviner une bouteille ou rejoindre | À plusieurs |
| `/join` | JoinScan — lecteur de QR code (`components/QrScanner.jsx`, `jsqr` chargé à la demande) ou lien collé | À plusieurs |
| `/host/new` | HostNew — l'hôte saisit la bouteille | À plusieurs |
| `/host/:id` | HostSession — QR code, lien, code de révélation | À plusieurs |
| `/join/:token` | Join — arrivée de l'invité, choix du niveau | À plusieurs |
| `/memory/new` | RecordEdit (création) | Mémoire |
| `/journal` | Journal | commun |
| `/palate` | Palate — "Mon palais" : ce que tu aimes (tache sur la carte des saveurs), ton palais à l'aveugle, ce que tu bois | commun |
| `/grape/:name` | Grape — fiche d'un cépage de la base | commun |
| `/quiz` | Quiz — entraînement à reconnaître un cépage, sans score | commun |
| `/entry/:id` | Entry — fiche complète | commun |
| `/entry/:id/edit` | RecordEdit (modification) | commun |
| `/settings` | Settings — export, import, effacement, assistant IA et son partage | — |
| `/assistant/:token` | AssistantJoin — un ami prête son assistant : saisie du code de 8 lettres | — |

## Photos

- Saisie par `<input type="file" accept="image/*" multiple>` : sur iPhone, propose appareil photo et photothèque.
- Compression à l'ajout : 1600 px max, JPEG qualité 0,82 (~300 Ko).
- Stockées dans le magasin `photos` en `ArrayBuffer` + type MIME.
- Une **vignette** (240 px, data URL) de la première photo est copiée sur la fiche (`record.thumb`) : le journal n'ouvre jamais le magasin `photos`.
- Dans un formulaire, `usePhotoDraft()` garde les ajouts/suppressions en mémoire ; rien n'est écrit avant `commit()` à l'enregistrement.

## Dégustation à plusieurs (sans serveur)

`utils/session.js` :

- `createInvitation(reality, hostName)` tire un code de 4 lettres, dérive une clé (PBKDF2, 100 000 itérations, SHA-256, sel aléatoire) et chiffre la bouteille en AES-GCM. Le jeton regroupe, en JSON encodé base64url : identifiant de session, prénom de l'hôte, propositions de choix multiples **en clair**, sel, vecteur d'initialisation, données chiffrées.
- Le lien est `…/#/join/<jeton>`, affiché en QR code. Le jeton est compressé (`deflate-raw`, préfixe `~`) quand le navigateur le permet ; `readInvitation()` est donc asynchrone. Environ 500 caractères pour une bouteille simple, 1100 avec le mot de l'hôte et l'accompagnement de l'assistant.
- Chez l'invité, `Join` copie le jeton dans `record.session` ; `Reveal` appelle `revealInvitation(session, code)` qui renvoie la bouteille, ou `null` si le code est faux (échec d'authentification AES-GCM).
- `buildMcq()` fabrique les choix multiples : bonne réponse + 3 leurres, mélangés.

Le niveau (`record.level`) est lu par `Tasting.jsx` : `STRUCTURE_FIELDS` marque les champs gardés au niveau Débutant (`beginner: true`) ; l'écran Hypothèses (`components/Hypotheses.jsx`) a une variante par niveau.

## Base de connaissances et moteur

Décisions : [moteur de connaissances](decisions/2026-12-01-moteur-de-connaissances.md), [base éditable](decisions/2026-12-01-base-de-connaissances-editable.md), [modèle probabiliste](decisions/2026-12-02-modele-de-connaissances-probabiliste.md). Guide pour écrire le contenu : [`web/knowledge/README.md`](../web/knowledge/README.md).

**Règle** : aucun contenu vin dans le code. Tout est dans `web/knowledge/` ; `data/knowledgeBase.js` les importe (les appellations via `appellations/*.yaml`, un dossier lu comme une liste) (le plugin Vite les transforme en modules à la construction) et les modules de `data/` en présentent des vues.

**Le moteur** (`utils/engine.js`) :

- `observe(record)` : les notes du dégustateur dans le vocabulaire commun (`data/vocabulary.js`, tiré du formulaire, pour les six types de vin).
- Chaque piste a une **fréquence** (`COMMONNESS`) et une **signature** : `{ champ: { valeur: fréquence } }`, fréquences en mots (`FREQUENCIES` : toujours 0,95 → jamais 0,02). Score = log(fréquence) + log(part du cépage dans la région choisie) + Σ log(p(observation) / 0,3). Pour un champ à échelle, une valeur voisine de celle décrite compte à moitié ; une valeur non citée vaut `unlisted`.
- Signatures composées : un cépage a une signature tirée de son profil (notes 1 à 5, robe, arômes) puis corrigée par `signature` ; une appellation sans signature prend celle de ses cépages (pondérés par leur part), puis celle de sa région ; une région sans signature combine celles de ses appellations, puis de ses cépages.
- `rankGrapes`, `rankRegions`, `rankAppellations` → `[{ name, score, share, fits, gaps }]` ; `blendsWith` (assemblages) ; `appellationInfo`, `soilNamed`, `vintageInfo` (révélation).
- **Anti-révélation** : le moteur ne lit que les notes et les choix du joueur, jamais `record.reality` ni l'invitation.

**Qui s'en sert** : `components/Hypotheses.jsx` (pistes selon le niveau), `utils/reasoning.js` (`reason(record)` : notes en mots, climat, âge, candidats — bâti sur le moteur, utilisé par le cépage pas à pas et la carte des saveurs), `screens/Comparison.jsx` (appellation, sols, millésime), `utils/session.js` (leurres et indices de la dégustation à plusieurs), `utils/pedagogy.js` (« Pour comprendre »).

**Déductions et étiquette** (`utils/origines.js`, `utils/etiquette.js`) : `completeFromAppellation` (région, pays, couleur unique ; jamais les cépages), `withOrigin` (origine → pays et climat déduits, `hypotheses.deduced`), `parseLabelText` (appellation par mention légale, ligne seule ou correspondance approchée qui ne devine pas dans le doute ; millésime, degré, producteur — y compris ceux de `producteurs.yaml` —, type, cépages). `utils/ocr.js` lit la photo entière deux fois (noir et blanc par seuil local de Sauvola, puis gris agrandi ×1,5 ; mode « texte épars ») ; `LabelReader` (`Forms.jsx`) relit ensemble toutes les photos ajoutées (devant et dos de l'étiquette), ou passe par l'assistant IA si une clé valide existe. Sans résultat sûr, il ne dit qu'une ligne discrète ([décision](decisions/2026-12-03-photo-souvenir-lecture-bonus.md)).

**Vérification** : `npm run check:knowledge` (lancée par `npm run build` et par `.github/workflows/knowledge.yml`) — vocabulaire, références croisées, doublons, rejeu de `cas.yaml` par le moteur ; `--avertissements` (liste de travail), `--couverture` (avancement par région, entrées relues). Les entrées portent `statut: à relire | relu`.

**Rédiger la base** : skill `oenologue` (`.claude/skills/oenologue/SKILL.md`), une région par lot, Bordeaux servant de référence.

`grapeKey()` dans `data/vues.js` donne l'identité d'un cépage quel que soit son nom ("Grenache noir", "Cabernet-Sauvignon") : à utiliser pour toute comparaison de cépages.

## Expérience visuelle

Aucune bibliothèque de graphiques : tout est en SVG ou en HTML/CSS écrits dans l'app. Décision [`2026-11-14`](decisions/2026-11-14-experience-visuelle.md).

| Fichier | Rôle |
|---|---|
| `components/RevealSequence.jsx` | Mise en scène de la révélation. Jouée quand la Comparaison est ouverte avec `state: { reveal: true }` (posé par `Reveal.jsx`), puis l'état est retiré |
| `utils/profile.js` | `buildProfile(record)` : perception face à la vague de la référence la plus précise — l'appellation révélée, sinon le cépage principal (`reference`, `axes`, `aromas`, `extra`) ; `null` si la comparaison n'a pas de sens |
| `scripts/mesure-moteur.mjs` | Mode projet : rejoue les vins de référence avec différents `PARAMS` du moteur (log-loss, calibration, validation croisée par lieu, bootstrap) — décision 2026-12-04-moteur-mesure-et-vagues |
| `data/knowledgeBase.js` · `sugarOf`, `sweetShare`, `signatureFor` | Le sucre d'une appellation par couleur (`sucre` d'après l'INAO, sinon l'ancien drapeau `doux`) et la signature propre à un cépage dans une appellation de vins de cépage (`par_cepage`) : seules portes d'entrée sur ces faits pour le moteur, le profil et la carte |
| `data/formulaire.js` · `AXES_BY_TYPE` | Seule source des positions de 1 à 5 de chaque réponse (tanins, corps/texture, acidité/vivacité) : le profil (`perceivedOf`) et les répartitions (`POSITIONS`) en dérivent. Le moteur garde sa propre lecture « en crans » d'une fiche cépage, mesurée meilleure (décision moteur-mesure-et-vagues) |
| `utils/distribution.js` | Répartitions continues, tirées de la base (le moteur ne s'en sert pas) : `grapeIdentity(nom, type)` — l'identité d'un cépage, la même pour sa vague (fiche cépage), le profil comparé sans appellation décrite et sa tache sur la carte ; `grapeDistribution(nom, type)` (vins doux exclus ; un raisin noir a sa vague en rosé ou en bulles), `grapesOf(type)`, `referenceFor` (appellation révélée, sinon cépage dans ce type de vin), `curve`, `placeIn` (au cœur / en bordure / rare), `grapeSplat(nom, type)` (tache de la carte). Décisions profil-continu, carte-des-saveurs-v2, carte-placee-par-cepage, profil-roses-bulles |
| `utils/engine.js` · `PARAMS` | Réglages du moteur, valeurs de l'app par défaut ; `resetEngine()` après un changement (outil de mesure). `sweet: 'gradue'` : un cépage est doux selon la part de vins doux parmi ses appellations (décision cepages-doux) |
| `components/Charts.jsx` | `ProfileChart` (une vague par axe), `StackBar` (barre empilée), `BarList` (classement) |
| `data/franceMap.js`, `components/FranceMap.jsx` | Contour de France simplifié et position des quatorze régions, calculés à partir de coordonnées approximatives. Deux usages : `real` / `guess` (Comparaison) ou `counts` (Mon palais) |
| `utils/table.js`, `components/Table.jsx` | La table : `resultOf` / `resultLink` (invité), `readResult` (hôte : identifiant de la dégustation, chaque champ vérifié et borné, texte seulement), `tableSummary` (moyenne perçue → `buildProfile(record, perceived)`, pistes comptées). `TableShare`, `TableScan`, `TableRecap` |
| `utils/palate.js`, `screens/Palate.jsx` | `buildPalate(records)` : ce que je bois, reconnais, mes penchants, et `tastes` — par type, la zone des vins aimés sur la carte des saveurs (place du cépage, ou du cépage d'une appellation à cépage unique), la phrase, les cépages à essayer. Rien n'est stocké. `FlavorMap` reçoit `likedZone`, `mine`, `named` |
| `data/sensory.js`, `components/Sensory.jsx` | `RobePicker`, `AromaWheel`, `Gauge`. Chaque robe et chaque famille aromatique renvoie à un token `--robe-*` ou `--aroma-*`. Un champ de `STRUCTURE_FIELDS` marqué `scale: true` passe par la jauge |
| `data/vues.js` (profils) | Profils fins (1 à 5), arômes précis, régions et pays de chaque cépage ; `aromasOf(famille, type)` : arômes précis d'une famille pour une couleur de vin |
| `utils/profile.js` | Aussi : `perceivedOf(record)` (la saisie ramenée de 1 à 5), `typicalAxes(grape)`, `flavorPoint(profil, couleur)` |
| `components/FlavorMap.jsx` | Carte des saveurs v2, une par type (`color` : rouge, blanc, rose, petillant). Props : `real` (tache pleine), `guess` (contour pointillé), `near` (contours légers), `you` (perception), `onPick`. Cadrée sur les cépages du type ; tous les cépages en points (peau du raisin), 7 repères nommés ; les noms sont posés sans chevauchement ni débordement, ceux de `real` et `guess` toujours |
| `screens/Grape.jsx` (`/grape/:name`), `screens/Quiz.jsx` (`/quiz`) | Fiche cépage et entraînement. `grapePath(nom)` donne le lien vers une fiche |
| `utils/shareCard.js` | `buildShareImage()` : image 1080 × 1350 dessinée sur un canvas, couleurs lues dans les tokens |

Les valeurs enregistrées par la saisie sensorielle sont les mêmes libellés qu'avant : aucune migration.

## Assistant IA (optionnel)

`utils/ai.js`, via le SDK officiel `@anthropic-ai/sdk` importé dynamiquement (un fichier séparé, téléchargé seulement au premier usage).

- **Clé** : saisie dans les paramètres, stockée en `localStorage` (`mywine.apiKey`), jamais affichée en entier (4 derniers caractères), absente de la sauvegarde exportée. Modèle choisi dans `mywine.aiModel`.
- **Partage à un ami** (`utils/aiShare.js`, décision [`2026-11-14`](decisions/2026-11-14-partage-assistant.md)) : `createAssistantShare(apiKey, model)` chiffre la clé et le modèle (AES-GCM, PBKDF2 600 000 itérations) avec un code de 8 lettres tiré au hasard ; le lien `…/#/assistant/<jeton>` ne contient que le texte chiffré, le code se donne de vive voix. `openAssistantShare(token, code)` installe la clé chez l'ami et la marque prêtée (`mywine.apiKeyBorrowed`) : l'app ne propose pas de la repartager. Dans l'app installée, qui n'ouvre pas les liens, on colle le lien dans le champ de la clé. **Jamais dans le lien d'invitation** d'une dégustation : 4 lettres ne protègent pas une clé.
- **Appel** : `askClaude()` — `messages.create` avec `output_config: { effort: 'low', format: { type: 'json_schema', schema } }`, puis `JSON.parse` du bloc texte. `dangerouslyAllowBrowser: true` est assumé : la clé est celle de l'utilisateur, sur son appareil.
- **`readLabel(images)`** : une ou deux photos (base64) → champs de la bouteille. La consigne interdit d'inventer ; `LabelReader` (dans `Forms.jsx`) ne remplit que les champs vides.
- **`prepareTasting(reality)`** : un seul appel à la création de l'invitation → `profile` (320 caractères, chiffré, lu après la révélation), `clues` (2 indices), `focus` (piste d'attention Débutant et Amateur), `grapeDecoys` et `placeDecoys`. Un échec de l'assistant n'empêche jamais de créer l'invitation : on retombe sur la base intégrée.
- **Lecture automatique** : `LabelReader` lance `readLabel` dès qu'une photo *nouvelle* est ajoutée (pas pour les photos déjà enregistrées d'une fiche qu'on modifie), une seule fois par photo.
- **Anti-révélation** : `revealsBottle(text, reality)` dans `session.js` écarte tout indice ou piste qui nommerait la bouteille. À conserver absolument : ces textes voyagent en clair.
- **Erreurs** : converties en `AiError` avec un message en français (clé refusée, pas de crédit, limite atteinte, pas de connexion, refus du modèle).
- **Sans clé** : `hasApiKey()` est faux, aucun bouton ni carte IA n'apparaît hors des paramètres ; la lecture d'étiquette se fait sur l'appareil.
- **Clé refusée** (expirée, supprimée, sans crédit) : `askClaude` enregistre son empreinte (`mywine.apiKeyRefused`) ; `canUseAssistant()` devient faux, plus aucun appel automatique jusqu'au changement de clé ; les paramètres le signalent.

Tester sans dépenser : remplacer `window.fetch` pour les URL `api.anthropic.com` par une réponse simulée (voir la section "Vérifié" de [40_QA](qualite.md)).

## Hors ligne

`sw.js` : fichiers `assets/` (noms hachés) en cache d'abord ; page et fichiers racine en réseau d'abord avec repli sur le cache. À chaque ouverture, la page envoie au service worker les fichiers déjà chargés et la liste complète de la version (`precache.json`, écrite au build) : tout est mis en cache, écrans chargés à la demande compris, et les fichiers des versions précédentes sont effacés. Les fichiers hachés sont lus en ignorant « Vary » (un import de module envoie Origin).

Écrans chargés à la demande (`React.lazy` dans `App.jsx`) : réglages, à plusieurs, entraînement, Mon palais, fiches cépage. La base de connaissances est un fichier JavaScript à part (`assets/base-….js`, `build.rolldownOptions` dans `vite.config.js`) : son nom suit son contenu, donc une mise en ligne qui ne touche que le code ne la fait pas retélécharger, et inversement.

Dès qu'une fiche entre au journal, l'app demande au navigateur de ne pas purger ses données (`navigator.storage.persist`, dans `db.js`).

Le service worker n'est enregistré qu'en production et exige HTTPS (ou `localhost`).

## Pièges

| Piège | Règle |
|---|---|
| Safari iOS purge le stockage d'un site non visité pendant ~7 jours | L'app doit être **ajoutée à l'écran d'accueil** (exemptée). Rappel d'export sur l'accueil et dans les paramètres. |
| Zoom automatique d'iOS sur les champs | Police des champs ≥ 16 px (`--f-input`) |
| Un secret dans un dépôt public | Jamais de clé dans un fichier, un test ou une commande enregistrée. Pour un essai réel, passer la clé par une variable d'environnement, le temps de la commande |
| Genre des cépages ("la Syrah", "le Merlot") | Les phrases générées disent "le cépage X" |
| `crypto.subtle` absent en HTTP | La dégustation à plusieurs exige HTTPS ou `localhost` : `isSessionSupported()` désactive l'écran hôte et l'arrivée invité sinon |
| QR code trop dense = difficile à scanner | Garder le jeton court : ne rien ajouter au lien sans nécessité (pas de photo, pas de champ vide) |
| `crypto.randomUUID` absent en HTTP (test sur téléphone via Wi-Fi) | `generateId()` dans `utils/text.js` a un repli |
| Encoche et barre d'accueil iPhone | `viewport-fit=cover` + `env(safe-area-inset-*)` dans `app.css` |
| Hauteur d'écran sur mobile | `100dvh`, pas `100vh` |
| Sur iPhone, toucher une suggestion fait perdre le focus au champ avant le clic | La liste reste affichée 250 ms après le `blur` (voir `SuggestInput`). Ne jamais masquer une liste cliquable directement sur `blur`. |
| `"2026-11-13"` interprété en UTC par `new Date` | `formatDate()` force midi local |
| Blob dans IndexedDB peu fiable sur d'anciens Safari | Photos stockées en `ArrayBuffer` |
| Composant défini dans un composant | Toujours définir au niveau module (sinon perte de focus à chaque frappe) |
| Évolution du modèle | Fusionner avec les valeurs par défaut à la lecture (`{ ...emptyReality(), ...r.reality }`), ne jamais supposer qu'un champ existe |
| YAML : un texte qui contient « : » | L'écrire après `>-`, sur la ligne suivante ; sinon le fichier est illisible (la vérification le dit en clair) |
| Exécuter le code de l'app dans Node (tests, vérification) | `node --import ./scripts/register-loader.mjs …` : gère les `.yaml` et les imports sans extension |
| Barre d'état iPhone en mode app installée | iOS floute une bande sous l'heure : le haut des écrans utilise `--safe-top` (zone sûre + marge en `display-mode: standalone`) |


---

## Modèle de données

*Source de vérité : `web/src/db/db.js`. Base IndexedDB `mywine`, version 1.*

Deux magasins :

| Magasin | Clé | Index | Contenu |
|---|---|---|---|
| `records` | `id` | `status` | Fiches du journal **et** brouillons de dégustation à l'aveugle |
| `photos` | `id` | `recordId` | Photos compressées |

---

## `records`

```js
{
  id: 'uuid',
  mode: 'blind' | 'memory',
  status: 'draft' | 'done',        // draft = dégustation à l'aveugle en cours, absente du journal
  createdAt: 'ISO',
  updatedAt: 'ISO',
  tastedAt: 'YYYY-MM-DD',          // date de dégustation, modifiable ; sert au tri du journal
  level: 'debutant' | 'amateur' | 'confirme' | 'expert',   // règle le degré d'aide à l'aveugle ; absent des anciennes fiches → 'amateur'
  session: null | { … },           // dégustation à plusieurs, voir plus bas

  // ── Mode Aveugle uniquement (valeurs par défaut inertes en mode Mémoire) ──
  step: 0..3,                      // 0 = choix du type ; un ancien brouillon à 4 reprend à 3
  wineType: 'rouge' | 'blanc' | 'rose' | 'petillant' | 'orange' | 'clairet' | 'autre' | null,  // hypothèse
  perception: { robe: [], aromaIntensity: 1..5, aromaFamilies: [], notes: '' },   // robe et arômes stockés en libellés
  structure: { v: 2, wineType, data: { … } } | {},                                 // clés selon le type, voir wineData.js
  hypotheses: {
    grapes: [], confidence: 1..5, country: '', region: '',
    appellation: '', vintage: '', producer: '', climate: null, soil: null,
    styleGuess: null,              // style supposé (clé de STYLE_LABELS) — raisonnement guidé du Débutant ; absent des anciennes fiches
    vintageRange: null | { label, min, max },   // millésime donné en tranche (Débutant) ; exclusif avec vintage
    deduced: [],                   // v3 : champs déduits par l'app de l'origine choisie ('country', 'climate')
    pistesAsked: false,            // v3 : le Confirmé a demandé une piste au moteur (compté dans l'aide)
  },
  comparison: {
    matches: { type, grapes, country, region, appellation, vintage, producer },   // 'exact' | 'close' | 'miss', clé absente si non comparable
    insights: [],                                                                  // 0 à 2 phrases
  },
  // perception.aromaNotes: []      arômes précis (Confirmé, Expert) ; absent des anciennes fiches
  cluesUsed: 0,                    // indices demandés pendant une dégustation à plusieurs
  reasoningUsed: false,            // ancien bouton « Aide-moi à raisonner » (Amateur, v2) ; seulement lu sur les anciennes fiches
  // table: [{ id, n, l, t, g, o, y, p, f, k }]  fiche de l'hôte : résultats des invités scannés (décision la-table) ; absent des anciennes fiches
  readLater: [],                   // champs remplis par une lecture d'étiquette finie après l'enregistrement (« à vérifier ») ; effacé quand on corrige la fiche

  // ── Commun aux deux modes ──
  style: { category: null, feel: [], overallImpression: '', rating: 1..5 | null, favorite: false, pairings: [], context: '' },
  //   v3 : rating demandé avant la révélation (« Tu as aimé ? ») ; le reste sur la page « Ton souvenir »
  //   feel : Ressenti (léger, frais, gourmand, puissant, élégant, complexe, rustique, surprenant)
  //   category : ancien « Style » (v2), plus saisi, seulement affiché
  reality: {
    type: null, cuvee: '', producer: '', vignerons: '', vintage: '',
    grapes: [], appellation: '', region: '', country: '', abv: '',
    price: '', purchasePlace: '',
  },
  thumb: 'data:image/jpeg;base64,…' | null,   // vignette de la première photo
}
```

Notes :

- `style.overallImpression` = « Ton impression, en une phrase ». `style.context` = « Occasion ». `style.category` n'est plus saisi (v3) ; il reste affiché sur les anciennes fiches.
- Aucune donnée de la base de connaissances n'est stockée sur une fiche : tout est recalculé à l'affichage.
- `wineType` (hypothèse) et `reality.type` (vérité) sont deux champs distincts ; leur comparaison donne `matches.type`.
- `price` et `abv` sont des chaînes saisies librement (virgule acceptée) ; `formatPrice()` gère l'affichage.
- Une fiche à l'aveugle "bouteille inconnue" a une `reality` vide et `comparison.matches` vide.

### Dégustation à plusieurs (`session`)

```js
// Fiche de l'hôte (mode 'memory') — permet de rouvrir l'invitation
{ role: 'host', id, hostName, code: 'ABCD', token: '<jeton du lien>', hostNote: '', aiProfile: '' }

// Fiche de l'invité (mode 'blind')
{ role: 'guest', id, hostName,
  mcq: { grape: [4 cépages], region: [4 régions] | country: [4 pays] },   // en clair
  k: { c: 'frais', s: 'rouge-epice', i: 'R', p: 'pays'?, x: [1, 3] },      // codes des indices, en clair
  a: null | { q: [indices de l'assistant], f: { d: 'piste Débutant', a: 'piste Amateur' } },  // en clair, filtré
  hostNote: '', aiProfile: '',                                             // remplis à la révélation
  s: '<sel>', i: '<vecteur>', c: '<bouteille chiffrée>' }                  // base64url
```

`id` est commun à l'hôte et à tous ses invités. Après révélation, la bouteille déchiffrée est copiée dans `reality` ; les champs chiffrés restent sur la fiche sans être relus.

Le jeton du lien est le JSON `{ v: 1, id, host, mcq, k, a?, s, i, c }`, compressé (`deflate-raw`) puis encodé en base64url avec le préfixe `~` ; sans compression disponible, simple base64url. La partie chiffrée `c` contient les champs renseignés de la bouteille, plus `note` (mot de l'hôte) et `ai` (texte de l'assistant) s'ils existent.

### Structure par type (`structure.data`)

| Type | Clés |
|---|---|
| rouge | `taninIntensity`, `taninTexture[]`, `fruitMaturity`, `body`, `acidity`, `heat`, `finish`, `perceivedSweetness` |
| blanc | `perceivedSweetness`, `acidity`, `texture`, `minerality`, `mineralityType[]`, `boise`, `heat`, `finish`, `perlant` |
| rose | `vivacity`, `body`, `perceivedSweetness`, `lightStructure`, `heat`, `finish` |
| petillant | `effervescence`, `bubbleQuality`, `perceivedDosage`, `sparklingRegister`, `vivacity`, `body` |
| orange | `phenolicIntensity`, `phenolicType[]`, `bitterness`, `bitternessType[]`, `oxidativeRegister`, `residualAcidity`, `finish` |
| clairet, autre | `body`, `finish`, `paletteFree` |

Les valeurs sont les `value` des listes de `wineData.js` ; l'affichage passe par `labelOf()`. `perceivedSweetness` a des valeurs propres à chaque type (`SWEETNESS_WHITE`, `SWEETNESS_RED`, `PERCEIVED_SWEETNESS` pour le rosé) ; les clés ajoutées le 2026-12-03 (`heat`, `perlant`, `effervescence`, sucrosité du blanc et du rouge) sont absentes des fiches plus anciennes : « non noté ».

`perception.robe` reste une liste (format historique) mais ne contient plus qu'une robe.

---

## `photos`

```js
{ id: 'uuid', recordId: 'uuid', order: 0, type: 'image/jpeg', data: ArrayBuffer }
```

Supprimer une fiche supprime ses photos dans la même transaction.

---

## Fichier de sauvegarde

Produit par `utils/backup.js` — `mywine-sauvegarde-YYYY-MM-DD.json` :

```js
{
  app: 'mywine',
  version: 3,
  exportedAt: 'ISO',
  records: [ … ],                                              // tels quels, brouillons compris
  photos: [{ id, recordId, order, type, dataUrl: 'data:image/jpeg;base64,…' }],
}
```

L'import **fusionne par identifiant** : une fiche du fichier remplace la fiche locale de même `id`, les autres fiches locales sont conservées.

Clés `localStorage` (préférences de l'appareil, hors sauvegarde) : `mywine.lastExport` (rappel de sauvegarde), `mywine.level` (dernier niveau choisi), `mywine.name` (prénom de l'hôte), `mywine.apiKey` (clé d'API Claude de l'utilisateur), `mywine.apiKeyBorrowed` (`1` si la clé a été prêtée par un ami) et `mywine.aiModel` (modèle choisi).

La sauvegarde contient le code de révélation des invitations créées par l'hôte.

---

## Faire évoluer le modèle

- Ajouter un champ : l'ajouter dans `newRecord()` / `emptyReality()` / `emptyStyle()` et le lire avec une valeur par défaut. Pas besoin de changer la version de la base.
- Ajouter un magasin ou un index : incrémenter la version dans `openDB('mywine', N)` et compléter `upgrade()` sans toucher aux magasins existants.
- Changer le format de sauvegarde : incrémenter `version` et garder l'import des anciennes versions.

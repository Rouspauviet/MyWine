# 30 — Engineering

> **En bref** — React + Vite, PWA hors ligne, données dans IndexedDB, sans serveur. Le contenu vin vient
> de `web/knowledge/` (YAML transformés en modules au build ; appellations : un dossier lu comme une liste),
> exploité par `src/utils/engine.js` (pistes) et `src/utils/knowledge.js` (déductions, lecture d'étiquette) ;
> les noms se retrouvent par les index de `src/data/knowledgeBase.js`. Lire selon le besoin : arborescence →
> Structure · URL → Routes · moteur → Base de connaissances et moteur · à plusieurs → Dégustation à
> plusieurs · IA → Assistant IA · iOS/Safari → Pièges.

Architecture technique, routes, pièges. Modèle de données → [Data_Model.md](Data_Model.md).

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
  millesimes · producteurs · autres-cepages · cas (cas de test) .yaml ; A_RELIRE.md (doutes)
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
    wineData.js            ← vocabulaire du formulaire par type de vin (ce que l'on peut cocher)
    vocabulary.js          ← ce même vocabulaire, vu par la base : champs des signatures, mots de fréquence
    knowledgeBase.js       ← POINT D'ENTRÉE UNIQUE de la base (import des YAML, parts des cépages)
    wineKnowledge.js       ← vue « cépages, régions, pays, styles » de la base (findGrape, grapeKey…)
    grapeProfiles.js       ← vue « profils fins (1 à 5), arômes précis » de la base
    regionGrapes.js        ← vue « cépages et petit cours par région et couleur »
    appellationProfiles.js ← vue « couleurs et cépages par appellation »
    appellationList.js     ← liste des appellations (forme attendue par les écrans)
    appellations.js        ← recherche d'appellation, liste des régions
    grapeVarieties.js      ← noms de cépages pour l'autocomplétion (tirés de la base)
    levels.js              ← niveaux, préférences (niveau, prénom), cépages courants par couleur (tirés de la base)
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
    knowledge.js           ← déductions (appellation, origine) et lecture du texte d'une étiquette
    ocr.js                 ← lecture de la photo d'étiquette sur l'appareil (Tesseract)
    reasoning.js           ← raisonnement guidé (notes en mots, climat, âge) bâti sur le moteur
    profile.js, palate.js, shareCard.js, aiShare.js ← v3 : profil comparé, Mon palais, image de résultat, prêt de l'assistant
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
| `/palate` | Palate — "Mon palais" : portrait calculé à partir du journal | commun |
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

Décisions : [moteur de connaissances](../60_Decisions/2026-12-01-moteur-de-connaissances.md), [base éditable](../60_Decisions/2026-12-01-base-de-connaissances-editable.md), [modèle probabiliste](../60_Decisions/2026-12-02-modele-de-connaissances-probabiliste.md). Guide pour écrire le contenu : [`web/knowledge/README.md`](../../web/knowledge/README.md).

**Règle** : aucun contenu vin dans le code. Tout est dans `web/knowledge/` ; `data/knowledgeBase.js` les importe (les appellations via `appellations/*.yaml`, un dossier lu comme une liste) (le plugin Vite les transforme en modules à la construction) et les modules de `data/` en présentent des vues.

**Le moteur** (`utils/engine.js`) :

- `observe(record)` : les notes du dégustateur dans le vocabulaire commun (`data/vocabulary.js`, tiré du formulaire, pour les six types de vin).
- Chaque piste a une **fréquence** (`COMMONNESS`) et une **signature** : `{ champ: { valeur: fréquence } }`, fréquences en mots (`FREQUENCIES` : toujours 0,95 → jamais 0,02). Score = log(fréquence) + log(part du cépage dans la région choisie) + Σ log(p(observation) / 0,3). Pour un champ à échelle, une valeur voisine de celle décrite compte à moitié ; une valeur non citée vaut `unlisted`.
- Signatures composées : un cépage a une signature tirée de son profil (notes 1 à 5, robe, arômes) puis corrigée par `signature` ; une appellation sans signature prend celle de ses cépages (pondérés par leur part), puis celle de sa région ; une région sans signature combine celles de ses appellations, puis de ses cépages.
- `rankGrapes`, `rankRegions`, `rankAppellations` → `[{ name, score, share, fits, gaps }]` ; `blendsWith` (assemblages) ; `appellationInfo`, `soilNamed`, `vintageInfo` (révélation).
- **Anti-révélation** : le moteur ne lit que les notes et les choix du joueur, jamais `record.reality` ni l'invitation.

**Qui s'en sert** : `components/Hypotheses.jsx` (pistes selon le niveau), `utils/reasoning.js` (`reason(record)` : notes en mots, climat, âge, candidats — bâti sur le moteur, utilisé par le cépage pas à pas et la carte des saveurs), `screens/Comparison.jsx` (appellation, sols, millésime), `utils/session.js` (leurres et indices de la dégustation à plusieurs), `utils/pedagogy.js` (« Pour comprendre »).

**Déductions et étiquette** (`utils/knowledge.js`) : `completeFromAppellation` (région, pays, couleur unique ; jamais les cépages), `withOrigin` (origine → pays et climat déduits, `hypotheses.deduced`), `parseLabelText` (appellation par mention légale, ligne seule ou correspondance approchée qui ne devine pas dans le doute ; millésime, degré, producteur — y compris ceux de `producteurs.yaml` —, type, cépages). `utils/ocr.js` lit la photo entière deux fois (noir et blanc par seuil local de Sauvola, puis gris agrandi ×1,5 ; mode « texte épars ») ; `LabelReader` (`Forms.jsx`) relit ensemble toutes les photos ajoutées (devant et dos de l'étiquette), ou passe par l'assistant IA si une clé valide existe. Sans résultat sûr, il ne dit qu'une ligne discrète ([décision](../60_Decisions/2026-12-03-photo-souvenir-lecture-bonus.md)).

**Vérification** : `npm run check:knowledge` (lancée par `npm run build` et par `.github/workflows/knowledge.yml`) — vocabulaire, références croisées, doublons, rejeu de `cas.yaml` par le moteur ; `--avertissements` (liste de travail), `--couverture` (avancement par région, entrées relues). Les entrées portent `statut: à relire | relu`.

**Rédiger la base** : skill `oenologue` (`.claude/skills/oenologue/SKILL.md`), une région par lot, Bordeaux servant de référence.

`grapeKey()` dans `wineKnowledge.js` donne l'identité d'un cépage quel que soit son nom ("Grenache noir", "Cabernet-Sauvignon") : à utiliser pour toute comparaison de cépages.

## Expérience visuelle

Aucune bibliothèque de graphiques : tout est en SVG ou en HTML/CSS écrits dans l'app. Décision [`2026-11-14`](../60_Decisions/2026-11-14-experience-visuelle.md).

| Fichier | Rôle |
|---|---|
| `components/RevealSequence.jsx` | Mise en scène de la révélation. Jouée quand la Comparaison est ouverte avec `state: { reveal: true }` (posé par `Reveal.jsx`), puis l'état est retiré |
| `utils/profile.js` | `buildProfile(record)` : perception face au profil typique du cépage principal (`axes`, `aromas`, `extra`) ; `null` si la comparaison n'a pas de sens |
| `components/Charts.jsx` | `ProfileChart` (glissières), `StackBar` (barre empilée), `BarList` (classement) |
| `data/franceMap.js`, `components/FranceMap.jsx` | Contour de France simplifié et position des quatorze régions, calculés à partir de coordonnées approximatives. Deux usages : `real` / `guess` (Comparaison) ou `counts` (Mon palais) |
| `utils/palate.js`, `screens/Palate.jsx` | `buildPalate(records)` : ce que je bois, aime, reconnais, et mes penchants. Rien n'est stocké |
| `data/sensory.js`, `components/Sensory.jsx` | `RobePicker`, `AromaWheel`, `Gauge`. Chaque robe et chaque famille aromatique renvoie à un token `--robe-*` ou `--aroma-*`. Un champ de `STRUCTURE_FIELDS` marqué `scale: true` passe par la jauge |
| `data/grapeProfiles.js` | Profils fins (1 à 5), arômes précis, régions et pays de chaque cépage ; `AROMA_DETAILS` : arômes précis par famille |
| `utils/profile.js` | Aussi : `perceivedOf(record)` (la saisie ramenée de 1 à 5), `bandOf`, `typicalAxes(grape)`, `flavorPoint(profil, couleur)` |
| `components/FlavorMap.jsx` | Carte des saveurs. Props : `you` (perception), `real` (cépage de la bouteille), `near` (cépages à souligner), `counts` (journal), `onPick`. Les noms sont écartés automatiquement quand ils se chevauchent |
| `screens/Grape.jsx` (`/grape/:name`), `screens/Quiz.jsx` (`/quiz`) | Fiche cépage et entraînement. `grapePath(nom)` donne le lien vers une fiche |
| `utils/shareCard.js` | `buildShareImage()` : image 1080 × 1350 dessinée sur un canvas, couleurs lues dans les tokens |

Les valeurs enregistrées par la saisie sensorielle sont les mêmes libellés qu'avant : aucune migration.

## Assistant IA (optionnel)

`utils/ai.js`, via le SDK officiel `@anthropic-ai/sdk` importé dynamiquement (un fichier séparé, téléchargé seulement au premier usage).

- **Clé** : saisie dans les paramètres, stockée en `localStorage` (`mywine.apiKey`), jamais affichée en entier (4 derniers caractères), absente de la sauvegarde exportée. Modèle choisi dans `mywine.aiModel`.
- **Partage à un ami** (`utils/aiShare.js`, décision [`2026-11-14`](../60_Decisions/2026-11-14-partage-assistant.md)) : `createAssistantShare(apiKey, model)` chiffre la clé et le modèle (AES-GCM, PBKDF2 600 000 itérations) avec un code de 8 lettres tiré au hasard ; le lien `…/#/assistant/<jeton>` ne contient que le texte chiffré, le code se donne de vive voix. `openAssistantShare(token, code)` installe la clé chez l'ami et la marque prêtée (`mywine.apiKeyBorrowed`) : l'app ne propose pas de la repartager. Dans l'app installée, qui n'ouvre pas les liens, on colle le lien dans le champ de la clé. **Jamais dans le lien d'invitation** d'une dégustation : 4 lettres ne protègent pas une clé.
- **Appel** : `askClaude()` — `messages.create` avec `output_config: { effort: 'low', format: { type: 'json_schema', schema } }`, puis `JSON.parse` du bloc texte. `dangerouslyAllowBrowser: true` est assumé : la clé est celle de l'utilisateur, sur son appareil.
- **`readLabel(images)`** : une ou deux photos (base64) → champs de la bouteille. La consigne interdit d'inventer ; `LabelReader` (dans `Forms.jsx`) ne remplit que les champs vides.
- **`prepareTasting(reality)`** : un seul appel à la création de l'invitation → `profile` (320 caractères, chiffré, lu après la révélation), `clues` (2 indices), `focus` (piste d'attention Débutant et Amateur), `grapeDecoys` et `placeDecoys`. Un échec de l'assistant n'empêche jamais de créer l'invitation : on retombe sur la base intégrée.
- **Lecture automatique** : `LabelReader` lance `readLabel` dès qu'une photo *nouvelle* est ajoutée (pas pour les photos déjà enregistrées d'une fiche qu'on modifie), une seule fois par photo.
- **Anti-révélation** : `revealsBottle(text, reality)` dans `session.js` écarte tout indice ou piste qui nommerait la bouteille. À conserver absolument : ces textes voyagent en clair.
- **Erreurs** : converties en `AiError` avec un message en français (clé refusée, pas de crédit, limite atteinte, pas de connexion, refus du modèle).
- **Sans clé** : `hasApiKey()` est faux, aucun bouton ni carte IA n'apparaît hors des paramètres ; la lecture d'étiquette se fait sur l'appareil.
- **Clé refusée** (expirée, supprimée, sans crédit) : `askClaude` enregistre son empreinte (`mywine.apiKeyRefused`) ; `canUseAssistant()` devient faux, plus aucun appel automatique jusqu'au changement de clé ; les paramètres le signalent.

Tester sans dépenser : remplacer `window.fetch` pour les URL `api.anthropic.com` par une réponse simulée (voir la section "Vérifié" de [40_QA](../40_QA/README.md)).

## Hors ligne

`sw.js` : fichiers `assets/` (noms hachés) en cache d'abord ; page et fichiers racine en réseau d'abord avec repli sur le cache. À chaque ouverture, la page envoie au service worker les fichiers déjà chargés et la liste complète de la version (`precache.json`, écrite au build) : tout est mis en cache, écrans chargés à la demande compris, et les fichiers des versions précédentes sont effacés. Les fichiers hachés sont lus en ignorant « Vary » (un import de module envoie Origin).

Écrans chargés à la demande (`React.lazy` dans `App.jsx`) : réglages, à plusieurs, entraînement, Mon palais, fiches cépage. La base de connaissances est un fichier à part (`wineKnowledge-*.js`), retéléchargé seulement quand elle change.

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

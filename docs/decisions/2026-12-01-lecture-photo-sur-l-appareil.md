# 2026-12-01 — Lire la photo de l'étiquette sur le téléphone, sans IA

Remplace la règle 7 (« pas de pipeline OCR maison ») et la partie « Scanner le texte » de la décision [Étiquette sans IA](archives/2026-12-01-etiquette-sans-ia.md).

## Contexte

- Vision du produit : remplir la fiche d'une bouteille sans clé d'API (décision [moteur de connaissances](2026-12-01-moteur-de-connaissances.md)).
- Le geste « Scanner le texte » de l'iPhone, essayé juste avant, ne va pas : introuvable pour beaucoup (le propriétaire du produit ne l'a pas trouvé), et pas naturel. L'utilisateur prend déjà une photo de l'étiquette : c'est d'elle qu'il faut tirer les infos, quitte à demander 2 ou 3 photos.
- Les essais d'OCR d'avant le pivot ont échoué parce qu'on attendait de l'OCR un texte juste. Or l'app n'a pas besoin d'un texte juste : elle cherche un **vocabulaire fermé** (299 appellations, un millésime, un producteur). Une lecture approximative suffit si le moteur de connaissances sait corriger.

## Décision

1. **À l'ajout d'une photo, l'app la lit sur le téléphone** (Tesseract, logiciel libre, `web/src/utils/ocr.js`) : agrandie, en niveaux de gris, contraste étiré. La photo ne quitte jamais le téléphone.
2. **Le moteur de connaissances comprend le texte** (`web/src/utils/knowledge.js`) et corrige les lettres écorchées :
   - une ligne qui ressemble à un nom d'appellation est reconnue malgré les fautes (« SaviLLAG » → Pauillac, « P0MER0L » → Pomerol), en comptant moins cher les confusions typiques de lecture (u/v, c/g, o/q, 0/O…) ;
   - **dans le doute, il ne devine pas** : si deux appellations sont presque aussi proches (Pauillac, Cadillac, Gaillac), rien n'est rempli ; les mots de tête partagés (« Saint », « Côtes du ») ne comptent pas comme ressemblance ;
   - « Château » seul sur sa ligne est rattaché au nom de la ligne suivante.
3. **Plusieurs photos se complètent** : chacune est lue à son ajout et ne remplit que les champs encore vides. L'app suggère une 2ᵉ photo de plus près pour les petites mentions (appellation, millésime, degré).
4. **L'assistant IA reste un bonus** : avec une clé valide, c'est lui qui lit ; s'il échoue (clé expirée, pas de réseau), la lecture sur le téléphone prend le relais.
5. **Le moteur de lecture est servi par l'app elle-même** (dossier `ocr/`, copié depuis `node_modules` à la construction) : aucun site tiers, et il reste disponible hors ligne une fois chargé.
6. Le champ « Texte de l'étiquette » est retiré, et l'appellation ne remplit jamais les cépages : à la Révélation, on note la réalité, pas une tendance.

## Conséquences

- Premier usage : environ 4,5 Mo téléchargés une fois (moteur 3,9 Mo + modèle français compact 0,7 Mo), à la première photo seulement. Rien n'est chargé pour qui ne prend pas de photo.
- Mesuré sur des photos d'étiquette simulées (courbure de bouteille, bruit, flou) : environ 1,5 s par photo sur ordinateur. Appellation, millésime et producteur trouvés sur Pontet-Canet (Pauillac 2018) et Les Ricaudelles (Bordeaux 2022) ; sur Vacheron, l'appellation et le domaine, pas le millésime écrit petit. Sur 13 mots d'étiquette qui ne sont pas des appellations (« Réserve », « Vieilles vignes », « Saint Martin »…), aucune fausse détection.
- **À valider sur iPhone avec de vraies bouteilles** : vitesse, reflets, étiquettes très graphiques.
- La règle 7 de CLAUDE.md devient : pas d'OCR « qui doit tout lire » ; la lecture sur l'appareil ne sert qu'à alimenter le moteur de connaissances, au vocabulaire fermé.
- Nouvelles dépendances : `tesseract.js` et le modèle `@tesseract.js-data/fra` (licence Apache 2.0).

## Ajustement après un essai sur de vraies photos (2026-12-02)

Sur deux photos d'iPhone d'un Château Margaux 1990 (bouteille dans une cuisine, étiquette ancienne dorée sur crème), la première version ne lisait presque rien. Trois causes, trois corrections dans `web/src/utils/ocr.js` :

1. **L'étiquette n'occupe qu'une partie de la photo** → l'app repère la plus grande zone claire et peu colorée proche du centre et la recadre ; une bande centrale sert de secours si le repérage se trompe (une fenêtre, un plan de travail).
2. **L'or sur crème disparaît en niveaux de gris** → la photo est lue par son **canal minimum** (le plus faible de rouge, vert, bleu) : l'or, le rouge et le noir y sont sombres, le crème clair.
3. **Le verre sombre autour de l'étiquette fausse le seuil noir/blanc** du moteur de lecture → les bandes sombres sont retirées avant lecture.

Chaque zone est lue de deux façons (lignes en colonne, texte épars) ; la lecture s'arrête dès que l'appellation et le millésime sont trouvés. Le producteur retenu est la ligne la plus propre parmi toutes les lectures.

Résultat : photo 1 → Château Margaux, Margaux, Bordeaux, France, 1990, rouge ; photo 2 (plus de biais, millésime en partie masqué) → tout sauf le millésime. Environ 2,5 à 3 s par photo sur ordinateur, **plus sur iPhone, à mesurer**. Sous un échec, « Ce que le téléphone a lu » montre le texte brut, pour diagnostiquer.


## Remplacé en partie (2026-12-03)

Après un essai sur 58 vraies photos, le repérage d'étiquette et le canal minimum ont été abandonnés au profit
de deux lectures de la photo entière, et la lecture est devenue un bonus sans promesse : voir
[2026-12-03 — La photo est un souvenir](2026-12-03-photo-souvenir-lecture-bonus.md).

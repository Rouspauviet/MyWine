# 2026-12-01 — Lire une étiquette sans IA : l'iPhone lit, l'app comprend

> ⛔ **Remplacée** par [lecture-photo-sur-l-appareil](../2026-12-01-lecture-photo-sur-l-appareil.md) puis [photo-souvenir-lecture-bonus](../2026-12-03-photo-souvenir-lecture-bonus.md). Gardée pour l'historique.

> **Révisée le jour même** par [Lecture de la photo sur le téléphone](../2026-12-01-lecture-photo-sur-l-appareil.md) : le geste « Scanner le texte » est abandonné (introuvable, peu naturel) au profit de la lecture directe de la photo, et l'appellation ne remplit plus les cépages. Le moteur de compréhension décrit ici reste en place.

Fait partie du [moteur de connaissances](../2026-12-01-moteur-de-connaissances.md).

## Contexte

- La vision à terme : ne plus avoir besoin de l'assistant IA pour remplir la fiche d'une bouteille.
- Les essais d'OCR faits maison ont échoué : étiquettes arrondies, polices et tailles très variées, reflets. C'est pour ça que le pipeline OCR a été abandonné (règle 7).
- Lire une étiquette, c'est deux problèmes différents : **voir les lettres** (la vision) et **comprendre ce qu'elles disent** (quelle est l'appellation, le millésime, le producteur). Le second est un problème de connaissances, que l'app peut résoudre seule. Le premier est celui qui a fait échouer l'OCR.

## Décision

1. **La vision est confiée à l'iPhone.** iOS sait lire le texte d'une image sur l'appareil, sans réseau (« Texte en direct ») : dans n'importe quel champ de saisie, « Scanner le texte » ouvre l'appareil photo et insère ce qu'il lit. Il gère les étiquettes courbes bien mieux qu'un OCR qu'on écrirait nous-mêmes. On peut aussi copier le texte d'une photo dans l'app Photos et le coller.
2. **La compréhension est faite par l'app**, sans clé (`web/src/utils/knowledge.js`). Dans le texte, elle reconnaît :
   - l'**appellation**, en priorité dans la mention légale « Appellation … Contrôlée / Protégée », en tolérant les petites fautes de lecture, sinon la plus longue appellation citée (« Saint-Émilion Grand Cru » gagne sur « Saint-Émilion ») ;
   - le **millésime** (l'année près du mot « millésime », jamais une contenance ni un degré), le **degré**, le **producteur** (Château, Domaine, Clos, « mis en bouteille par… »), le **type** (rosé, crémant, brut…), les **cépages** écrits sur l'étiquette.
3. **L'appellation complète le reste** grâce aux profils des 255 AOC de la base (`data/appellationProfiles.js`) : région, pays, couleur quand elle est unique, cépages typiques pour la couleur choisie. Ça vaut aussi quand on tape simplement l'appellation.
4. L'app **ne remplit que les champs vides** et dit ce qu'elle a rempli : les cépages déduits sont « ceux qu'on trouve d'habitude dans cette appellation », à vérifier (règle 12).
5. L'assistant IA reste un bonus : lire directement la photo, sans geste de scan, et reconnaître ce qui est propre à une cuvée.

## Conséquences

- La règle 7 tient : l'app ne fait pas d'OCR, elle comprend un texte déjà lu.
- Ça ne marche que si l'appareil sait scanner du texte (iPhone récent ; sinon, copier-coller ou saisie de l'appellation). Les étiquettes très graphiques, sans mention d'appellation lisible, restent difficiles.
- Testé sur des textes d'étiquette types (Pauillac, Saint-Émilion Grand Cru, Sancerre rouge, Alsace Riesling, IGP Pays d'Oc Merlot, Champagne, faute de lecture « Appelation Crozes-Hermitag »). **À valider sur de vraies bouteilles avec le scan de l'iPhone.**
- Pistes suivantes, à décider le moment venu :
  - **Code-barres** de la contre-étiquette : reconnaître une bouteille déjà dans le journal (tout reste local).
  - Interroger une base ouverte de produits par code-barres (Open Food Facts) serait un envoi de données hors de l'appareil : contraire à la règle 1, donc une décision à part si on le veut un jour.
  - Une base de producteurs et de cuvées connues, pour reconnaître « Bollinger » ou « Pontet-Canet » sans le mot « Château ».

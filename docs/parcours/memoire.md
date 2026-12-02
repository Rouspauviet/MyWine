# Parcours Mémoire

*Source de vérité du parcours "Mémoriser un vin". Implémentation : `web/src/screens/RecordEdit.jsx` + `web/src/components/Forms.jsx`.*

> Intention : "Je viens de boire ce vin, je veux m'en souvenir rapidement."

```
Accueil → /memory/new → /entry/:id (fiche) → Journal
```

Pas de rituel, pas d'hypothèses, pas de comparaison. Un seul écran de saisie.

---

## 1. Accueil `/`

Bouton "Mémoriser un vin" → `/memory/new`. Aucune fiche n'est créée en base avant l'enregistrement.

## 2. Fiche rapide `/memory/new`

**Un écran qui tient sans défiler** (décision [`2026-12-06`](../decisions/2026-12-06-memoire-rapide.md)) : la photo de
l'étiquette, ou à défaut **« Ou son nom »** (une appellation reconnue va à l'appellation, « Domaine… », « Château… »
au producteur, tout autre nom à la cuvée) ; puis « Tu as aimé ? », le coup de cœur, **« Un mot ? »** ; « Ajouter au
journal ». Le reste est replié : **« Compléter la bouteille »** déplie la carte ci-dessous, **« Plus de détails »** le
reste de l'impression. Modifier une fiche montre tout, déplié.

La lecture de l'étiquette ne fait jamais attendre : si l'on enregistre avant qu'elle ait fini, elle se termine,
remplit les champs encore vides de la fiche et l'affiche en haut (« Lu sur la photo : … Vérifie », champ `readLater`,
effacé quand on corrige la fiche). Une fiche sans nom (une photo seule) propose **« Compléter la bouteille »** en premier.

**Carte "La bouteille"** (dépliée)

| Champ | Détail |
|---|---|
| Photos | Une ou plusieurs, d'abord pour le **souvenir**. Sur iPhone : appareil photo ou photothèque. Compressées à 1600 px. Après la 1ʳᵉ, le bouton devient « Le dos de l'étiquette ». Avec une clé d'API valide : l'assistant lit les photos (champs vides uniquement). |
| Lecture de l'étiquette | Bonus sans promesse — décision [`2026-12-03`](../decisions/2026-12-03-photo-souvenir-lecture-bonus.md). Sans clé : les photos sont lues ensemble sur le téléphone (devant et dos) ; l'app cherche l'appellation, le millésime, le producteur, le degré, le type. « Lu sur la photo : … Vérifie » si elle trouve, une ligne discrète sinon. Une appellation connue complète région, pays et couleur unique, jamais les cépages. Champs vides uniquement. |
| Type | Rouge · Blanc · Rosé · Pétillant · Orange · Clairet · Autre |
| Cuvée / Nom du vin | |
| Producteur / Domaine | |
| Appellation | Autocomplétion sur 299 appellations françaises ; choisir une suggestion remplit région et pays s'ils sont vides |
| Région · Pays | Suggestions |
| Millésime · Alcool | |
| Cépage(s) | Étiquettes avec autocomplétion |
| Prix (€) · Lieu d'achat | |
| Vignerons | Optionnel |

**Carte "Mon impression"**

Note (1–5 étoiles) · coup de cœur · accords mets · commentaire · occasion · date (aujourd'hui par défaut, modifiable pour noter un vin bu plus tôt).

**Validation minimale** : au moins un nom, un producteur, une appellation **ou une photo** (« Prends l'étiquette en photo, ou donne son nom »). Une simple photo d'étiquette suffit pour enregistrer un souvenir.

"Ajouter au journal" → fiche créée (`mode: 'memory'`, `status: 'done'`) → fiche complète, avec en pied d'écran **« Mon journal »** et **« Accueil »** (fin de parcours ; même sortie après une dégustation et après « Ton souvenir »).

## 3. Journal `/journal`

Commun aux deux modes.

- Carte par vin : vignette, pastille de type, titre, producteur · appellation · millésime, date, prix, badge "À l'aveugle", note, cœur.
- Recherche plein texte (nom, producteur, appellation, région, pays, cépages, millésime, lieu d'achat, occasion, commentaire).
- Filtres : À l'aveugle · Mémoire · Coups de cœur.
- Tri : date de dégustation décroissante.

## 4. Fiche `/entry/:id`

Photos (touche pour agrandir), carte bouteille, carte impression, et la fiche "Pour comprendre" si le cépage ou la région sont connus de la base. Actions : **modifier** (même formulaire) et **supprimer** (avec confirmation, photos comprises).

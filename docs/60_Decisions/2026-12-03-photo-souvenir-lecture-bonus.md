# 2026-12-03 — La photo est un souvenir ; la lecture de l'étiquette, un petit bonus sans promesse

**Statut : adoptée.** Ajuste [la lecture photo sur l'appareil](2026-12-01-lecture-photo-sur-l-appareil.md).

## Contexte

On a mesuré la lecture d'étiquette sur un jeu de 58 vraies photos de bouteilles (restaurant, cave, table
de fête), prises par l'utilisateur. Les photos restent hors du dépôt public.

- **Le plafond est bas, même avec une lecture parfaite.** Sur les 53 photos nettes, l'appellation n'est
  visible que sur 43 (81 %), le millésime sur 41 (77 %). Les Vins de France n'ont pas d'appellation. Beaucoup
  d'étiquettes de devant n'en portent pas : la loi impose les mentions dans un même champ visuel, souvent la
  contre-étiquette. Aucune mention n'est garantie sur le devant d'une bouteille.
- **La lecture sur le téléphone (Tesseract) est imparfaite** sur des photos prises au vol : reflets, papier
  crème, lettres dorées, étiquette petite dans l'image.
- **Ce qu'on peut en déduire sans clé** : l'appellation donne beaucoup (région, pays, couleurs, cépages
  typiques, sols, texte). Le millésime donne l'âge et le caractère de l'année. Le producteur ne donne
  presque rien hors des quelques producteurs de la base.

Essais comparés (photos nettes ; sur 43 appellations et 41 millésimes visibles) :

| Lecture | Appellation | Millésime | Temps estimé sur iPhone |
|---|---|---|---|
| Ancienne (étiquette recadrée, canal minimum) | ~50 % | ~54 % | ~10 s |
| **Retenue : 2 lectures** (noir et blanc par seuil local + gris agrandi) | **65 %, aucune fausse** | 66 % | ~4 à 6 s |
| 3 lectures (+ version très agrandie) | 70 % | 78 % | ~10 à 15 s |
| 7 lectures | 70 % | 85 % | trop lent |

Recto + verso (10 bouteilles photographiées des deux côtés) : 18 champs justes sur 30, contre 14 avec une seule
photo. Le gain porte surtout sur le millésime, souvent au dos.

## Décision

1. **La photo sert d'abord de souvenir**, partout (journal, révélation). Le formulaire se remplit à la main.
2. **La lecture est un bonus silencieux.** Elle ne remplit que les champs vides, avec « Vérifie, la lecture
   peut se tromper ». Si rien n'est sûr, elle le dit en une ligne discrète, sans écran d'échec ni texte brut.
   Elle ne promet rien dans les textes de l'app.
3. **Lecture retenue : 2 passes** sur la photo entière (noir et blanc par seuil local de Sauvola, puis gris
   agrandi ×1,5), en mode « texte épars ».
4. **Seconde photo facultative** : après la première, le bouton devient « Le dos de l'étiquette ». Toutes les
   photos sont relues ensemble.
5. **Moteur de connaissances** : une appellation se reconnaît aussi à un mot qui n'appartient qu'à elle, même
   écorché (« T GUILHEM LE DÉÉ » → Saint-Guilhem-le-Désert). Dans le doute, rien.
6. **On arrête ici la recherche sur la lecture** : une version stable plutôt qu'un chantier sans fin. En
   groupe, l'assistant Claude (avec clé) reste la voie confortable pour l'hôte.

## Conséquences

- `web/src/utils/ocr.js` est simplifié (plus de repérage d'étiquette ni de recadrage).
- `LabelReader` (`web/src/components/Forms.jsx`) ne montre plus d'écran d'échec ni le texte lu.
- Pour aller plus loin un jour : enrichir la base (appellations étrangères et IGP manquantes, producteurs),
  qui améliore la compréhension sans toucher à la lecture.

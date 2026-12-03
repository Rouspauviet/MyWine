# L'app s'appelle Gumi ; Bok le crapaud l'habite

**Statut : retenue par l'utilisateur le 2026-12-03 sur la branche `design` — à appliquer avec la refonte.**
Voir [le pourquoi](../chantier-design/pourquoi.md) et [la synthèse de l'atelier](../chantier-design/atelier-synthese.md).

## Contexte

Le chantier design a fixé le pourquoi : *oser déguster, en parler, et apprendre à se connaître, un verre après
l'autre*, et un style, l'élégance canaille (papier, encre, une touche de couleur, dessins à l'encre faits maison).
« MyWine » décrit un objet (mon vin), pas cette intention.

## Décision

- **Nom de l'app : Gumi.** En coréen, 구미 (口味) désigne le goût, l'appétit, l'envie de goûter (« éveiller le
  gumi » : donner envie). C'est le pourquoi en un mot.
- **Personnage : Bok le crapaud.** 복 = la chance, le bonheur ; dans les contes coréens, le crapaud protège la
  maison et lui porte bonheur ; la légende européenne lui prête un joyau caché dans la tête (ne pas juger un vin à
  son étiquette). Il apparaît aux moments clés, ne juge jamais, se moque de lui-même.
- **Le renard** garde un écran ou une communication ponctuelle (nom à trouver).

## Ce qui ne change pas (règle 11)

L'adresse https://rouspauviet.github.io/MyWine, le chemin `/MyWine/`, le service worker, les routes, les clés de
stockage `mywine.*` et le format des liens partagés restent **identiques** : seul le nom affiché change (titre,
manifeste `name`/`short_name`, textes, logo). Les fiches et liens existants continuent de fonctionner.

## Conséquences et points à vérifier avant la mise en ligne

- Prononciation : en français, « Gumi » se lit « gu-mi » (u français), le coréen dit « gou-mi ». À trancher : garder
  la graphie coréenne ou écrire « Goumi ».
- Homonymes : Gumi est aussi une ville industrielle de Corée du Sud ; « gummy » (bonbon) en anglais et en japonais.
- Vérifier la disponibilité du nom (marques déposées, apps existantes) avant de l'afficher chez les testeurs.
- Nouveau logo à dessiner dans le style encre (la tache de vin actuelle disparaît avec le nom).
- Écran d'accueil ou note de version expliquant le changement de nom aux testeurs.

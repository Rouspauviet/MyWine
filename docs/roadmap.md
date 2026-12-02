# Roadmap — MyWine

*Mise à jour : 2026-12-02*

## Historique

| Période | Étape | État |
|---|---|---|
| Février 2026 | Phases 0–2 — PWA journal (React/Vite) | 🗄️ Supprimée |
| Février → juin 2026 | Phases 4 → 5.x — app native Expo, modes Aveugle et Mémoire, OCR ML Kit | 🗄️ Supprimée ([décision 2026-11-13](decisions/2026-11-13-pivot-webapp.md)) |
| Novembre 2026 | **Webapp v2.0** — réécriture PWA | ✅ |

## Webapp v2.0 — livré ✅

- Parcours Aveugle : rituel, type de vin, wizard 4 étapes avec grammaires par type, révélation, comparaison, indices
- Parcours Mémoire : fiche rapide
- Fiche bouteille : photos, type, prix, lieu d'achat, occasion, date
- Fiche modifiable, comparaison recalculée
- Reprise d'une dégustation interrompue
- Journal : recherche, filtres, vignettes
- Sauvegarde complète (fiches + photos) : export, import, rappel
- PWA : installable, utilisable hors ligne

## Niveaux et dégustation à plusieurs — livré, à valider ✅

- Quatre niveaux (Débutant / Amateur / Confirmé / Expert), en solo comme à plusieurs
- Raisonnement embarqué : le Débutant est guidé à partir de ses notes, l'Amateur peut demander de l'aide
- Hôte : bouteille → QR code et lien d'invitation → code de révélation
- Invité : lien → niveau → dégustation → code → comparaison → partage du résultat
- Sans serveur : bouteille chiffrée dans le lien

## Pédagogie et assistant IA — livré ✅

- Fiche "Pour comprendre" (base de connaissances intégrée), leurres plausibles, indices à la demande, mot de l'hôte
- Partage de l'assistant avec un ami (lien chiffré + code), sans serveur
- Assistant IA optionnel avec la clé de l'utilisateur : lecture d'étiquette automatique, préparation de la dégustation (pistes d'attention par niveau, indices, leurres, profil attendu)

## Expérience visuelle v3 — en ligne depuis la v4 ✅

- Révélation mise en scène, profil comparé, carte de France, "Mon palais", saisie sensorielle, résultat en image
- Carte des saveurs, fiche cépage, base de cépages sur cinq crans, arômes précis, repère du Débutant, entraînement
- À valider sur iPhone avant fusion dans `main` ; la 2.5 reste en ligne d'ici là

## v3 — dégustation repensée et moteur de connaissances — en ligne depuis la v4 ✅

- Dégustation en 3 étapes ; « Tu as aimé ? » avant la révélation ; page « Ton souvenir » avec le Ressenti
- Niveaux revus : la région d'abord, petit cours du Débutant, cépage pas à pas de l'Amateur, piste sur demande du Confirmé
- Écran Hypothèses qui raisonne : une question d'origine, pays et climat déduits
- Base de connaissances éditable par des œnologues (`web/knowledge/`), signatures et fréquences, moteur de pistes, cas de test, couverture, statut de relecture
- Lecture de la photo d'étiquette sur le téléphone, sans IA, en bonus sans promesse (devant + dos facultatif) ; clé d'API refusée gérée
- Skill `oenologue` pour rédiger la base région par région

| Priorité | Tâche |
|---|---|
| P0 | Tester la v4 sur iPhone avec d'autres utilisateurs : haut d'écran, durée de lecture d'une photo, Hypothèses à chaque niveau |
| ✅ | Base rédigée pour toute la France (skill `oenologue`) |
| P0 | Relecture de la base par les œnologues, en partant de `web/knowledge/A_RELIRE.md` |
| ✅ | Pays étrangers, première version : 18 pays, ~70 appellations (décision 2026-12-03-pays-etrangers) |
| ✅ | Relecture de l'étranger et Italie/Espagne complétées (+62 appellations, 16 cépages) |
| ✅ | Trous du formulaire : sucrosité, chaleur, effervescence, perlant, robes rouges des pétillants, 34 arômes (décision 2026-12-03-formulaire-sucre-chaleur-aromes) |
| P2 | Compléter l'étranger : Allemagne, Autriche, Portugal, Nouveau Monde |
| P1 | Ajuster les seuils du moteur sur des dégustations réelles — mesuré sur les vins de référence (`npm run mesure:moteur`) : rien à gagner en l'état ; le partage anonyme a été écarté (sécurité), il faudra une autre source indépendante |
| P2 | Aperçu de l'app par proposition de modification de la base, pour les œnologues |
| P2 | Écran caché « Base de connaissances » pour relire le contenu tel qu'il est affiché |

## Piste — WineSensed et données publiques ✅ (décision [2026-12-03](decisions/2026-12-03-donnees-publiques-reconnaissance-et-base.md))

[WineSensed](https://data.dtu.dk/articles/dataset/WineSensed_Learning_to_Taste_A_Multimodal_Wine_Dataset/23376560) (NeurIPS 2023) : ~897 000 photos d'étiquettes prises par des utilisateurs de Vivino, ~824 000 avis, et pour chaque vin millésime, région, cépages, degré, prix.

| Piste | Ce que ça change | Limites |
|---|---|---|
| **Reconnaître la bouteille par l'image** (comme Vivino) : comparer la photo à un index d'étiquettes, sur le téléphone | Lève le plafond de la lecture (1 étiquette sur 5 n'a pas d'appellation sur le devant) : Pitray, Inama… reconnus avec toute leur fiche | Seulement les vins du jeu ; index et petit modèle à embarquer (~5 à 15 Mo, à limiter à la France) ; **licence** |
| **Statistiques pour la base** : cépages et arômes par appellation, tirés des avis | Des signatures chiffrées proposées aux œnologues au lieu d'une page blanche | Fréquences agrégées, réécrites et relues : le plus défendable côté licence |
| Lecteur spécialisé entraîné sur [Roboflow wine-labels](https://universe.roboflow.com/roboflow-100/wine-labels/dataset/2) (zones appellation, année) | Meilleure lecture | Ne lève pas le plafond ; écarté |

- **Licence** : CC BY-NC 4.0 sur le site de DTU, CC BY-NC-ND 4.0 dans l'article et sur la page du projet. Usage non commercial (c'est le cas de MyWine). Prototyper et mesurer sans rien publier : permis. Embarquer un index dérivé des photos dans l'app : interdit si « ND » s'applique → à clarifier, ou trouver un autre jeu.
- **Accès** : hôtes `huggingface.co` (et ses serveurs de fichiers) et `data.dtu.dk` à autoriser dans l'environnement des sessions cloud. Aucun compte : téléchargement anonyme de fichiers publics depuis la machine cloud ; rien de l'utilisateur ni du projet n'est transmis, et les utilisateurs de l'app ne contactent jamais ces sites.
- **Essai proposé** (une session) : licence, sous-ensemble France, reconnaissance testée sur les 53 photos de test, premières fréquences pour Bordeaux comparées à la base écrite à la main. Puis décision écrite.

**Résultat de l'essai (2026-12-03, branche `test/winesensed`)** : la piste ne tient pas avec ce jeu.
- Les deux copies publiques (Hugging Face `christopher/winesensed` et `Dakhoo/L2T-NeurIPS-2023`, fichier `images_reviews_attributes.csv`) contiennent bien 1 014 630 lignes, 421 672 millésimes, des photos et 950 000 avis — mais **le vin, la région, le cépage et le pays ne sont renseignés que pour 108 millésimes** (ceux de l'expérience de dégustation du papier ; 19 français). Pour tous les autres : un numéro Vivino, une photo, un avis, rien d'autre.
- Donc : reconnaître une photo ne dirait pas *quel* vin c'est ; et les avis ne sont rattachés à aucune appellation, impossible d'en tirer des fréquences par appellation. Retrouver les noms supposerait d'interroger Vivino pour chaque numéro : exclu (conditions d'utilisation de Vivino, et ce serait un service extérieur).
- Le fichier d'origine de DTU est servi sur le port 9000, que l'accès réseau des sessions cloud ne laisse pas passer ; les copies Hugging Face disent porter le même contenu.
- Accès réseau ouvert pour l'essai : environnement « MyWine » (Hugging Face et DTU uniquement).

Pistes de remplacement, à décider :
| Jeu | Ce qu'il apporte | Licence |
|---|---|---|
| Open Food Facts, catégorie vins | Vraies photos de bouteilles (souvent françaises, de supermarché) **avec** le nom, parfois l'appellation : de quoi tester la reconnaissance par l'image | ODbL / CC BY-SA (libre, partage à l'identique) |
| Avis Wine Enthusiast (~130 000 notes de dégustation professionnelles, avec cépage, région et appellation) | Fréquences d'arômes et de structure par appellation, à proposer aux œnologues | CC BY-NC-SA (non commercial) |
| X-Wines (~100 000 vins, cépages, régions, accords) | Parts des cépages par région, fréquences | Libre pour la recherche (à vérifier) |

**Essai Open Food Facts (2026-12-03)** : reconnaissance par l'image écartée pour l'instant.
- Catalogue : 16 868 vins (8 767 vendus en France), presque tous avec photo, extraits de l'export officiel (`openfoodfacts/product-database` sur Hugging Face ; l'API de recherche était indisponible).
- **Couverture** : 5 producteurs sur les 42 du jeu de test y figurent, et presque jamais la cuvée photographiée. C'est un catalogue de supermarché ; les bouteilles des testeurs viennent de cavistes.
- **Précision** (empreinte d'image CLIP ViT-B/32 quantifiée, le modèle qui tournerait dans le navigateur) : une autre photo du même vin retrouve sa fiche parmi 15 443 vins en 1ʳᵉ position dans 14 % des cas, dans les 5 premières dans 22 %. Une partie des photos de requête sont des dos ou des tableaux nutritionnels, mais même face contre face le résultat reste faible. Les photos des testeurs (Lafont Menaut, Guicharde, Inama) arrivent entre la 102ᵉ et la 6 474ᵉ place.
- Conclusion : il faudrait à la fois un catalogue couvrant les vins de cavistes (seul Vivino l'a, il n'est pas ouvert) et un modèle entraîné pour les étiquettes. Hors de portée d'une app locale et gratuite aujourd'hui. Pour lire une étiquette, l'assistant Claude (avec clé) reste la meilleure voie.
- Piste **statistiques pour la base** : faite avec les notes Wine Enthusiast → `web/knowledge/outils/propositions/avis-wine-enthusiast.md` (106 appellations-couleurs, ~20 000 notes). X-Wines reste à regarder pour les parts de cépages.

## Prochain cycle — le côté « moi » (ordre validé le 2026-12-02 : 1, 2, puis 4 « Mon palais », puis 3 la table)

Après le cycle « savoir » (base fondée sur l'INAO et les Douanes), servir ce que l'utilisateur aime et vit :

1. **Mémoire rapide** — le vrai blocage du mode Mémoire aujourd'hui : une photo, « tu as aimé ? », et c'est gardé ;
   le reste replié ([décision](decisions/2026-12-06-memoire-rapide.md)) — 🚧 fait sur `dev`.
2. 🚧 Fait sur `dev` ([décision](decisions/2026-12-06-comparaison-gout-d-abord.md)) — **La leçon de goût en tête de la comparaison**, et le cépage déduit d'une appellation à cépage unique (Morgon →
   Gamay) **pour Débutant et Amateur seulement** : au Confirmé et à l'Expert, faire ce lien fait partie de l'exercice
   (un sommelier qui cherche plus compliqué qu'un Pessac-Léognan ne doit pas recevoir la réponse « évidente »).
   Garder en tête : des testeurs débutants (v3) ne connaissaient pas les noms de cépages proposés.
3. 🚧 Fait sur `dev` ([décision](decisions/2026-12-06-la-table.md)) — **Le récapitulatif de la table** (dégustation à plusieurs) : sur quoi la table était d'accord ; formulaire de l'hôte allégé.
4. 🚧 Fait sur `dev` ([décision](decisions/2026-12-06-mon-palais-ce-que-tu-aimes.md)) — **Refonte de « Mon palais »** : le lieu où se rejoignent l'Aveugle et la Mémoire (perçu, aimé, penchants).

## Prochain chantier — validation en conditions réelles ⏳

| Priorité | Tâche |
|---|---|
| ✅ | Mise en ligne sur GitHub Pages : https://rouspauviet.github.io/MyWine/ |
| P0 | Testeurs extérieurs sur l'adresse stable (règle 11) : recueillir et traiter leurs retours |
| ✅ | Fin de parcours : « Mon journal » / « Accueil » (1er retour testeur) — à mettre en ligne |
| P0 | Tester l'assistant IA avec une vraie clé depuis l'iPhone : étiquette, recto/verso, invitation préparée vue chez un invité ; confirmer le modèle par défaut |
| P0 | Une vraie dégustation à plusieurs : scan du QR code, lisibilité, compréhension par des débutants |
| P0 | Dérouler la [checklist QA](qualite.md) sur un vrai iPhone : appareil photo, installation, zones sûres, clavier, export, hors ligne |
| P1 | Corriger ce que le test iPhone révèle |

## Backlog

| Priorité | Idée | Note |
|---|---|---|
| P1 | Cahiers des charges (INAO) : titre d'alcool minimal et règles de sucre par appellation, pour remplacer les deux hypothèses générales du moteur — en attente des PDF (le serveur de documents de l'INAO coupe la connexion depuis l'environnement cloud) | |
| P1 | Couleurs reconnues par l'INAO encore absentes (IGP surtout) et « Entre-deux-Mers rouge » à vérifier ; 34 couleurs ajoutées le 2026-12-02 avec signature proposée, à relire : voir A_RELIRE.md | |
| P1 | Cahiers de relecture par région pour les œnologues (pilote : Rhône) | |
| ✅ | Refonte de « Mon palais » (fait sur `dev`, décision 2026-12-06-mon-palais-ce-que-tu-aimes) ; restent dépense moyenne et progression dans le temps | Sa carte des saveurs est en pause depuis la carte v2 : illisible avec 50 bouteilles et 20 cépages. Repenser l'écran entier (ce qu'on y cherche, à quelle échelle) ; y intégrer dépense moyenne et progression dans le temps |
| P2 | Bulles : blanc de blancs, blanc de noirs | Sur la carte des bulles, Pinot Noir, Meunier et Chardonnay se superposent (le Champagne les réunit) : décrire ces styles à part dans la base pour les séparer |
| P2 | Carte des vins doux | Les liquoreux sont exclus des cartes des vins secs ; une carte à eux, avec ses propres axes |
| P2 | Note libre lue par l'assistant | Le dégustateur dicte, la grille se remplit. Demande une clé chez lui |
| P2 | Nappe | Placer les vins d'une soirée les uns par rapport aux autres. Va avec la session multi-bouteilles |
| P2 | Carte hors de France | La carte ne couvre que les régions françaises |
| P1 | Filtres journal avancés | Type, région, note minimale, fourchette de prix, tri |
| P2 | Mode sombre | Doubler les tokens dans `tokens.css` (`prefers-color-scheme`) |
| P2 | Grammaire dédiée Clairet | Aujourd'hui en saisie libre (les vins doux et mutés ont maintenant leur sucrosité) |
| P2 | Appellations étrangères | Le référentiel ne couvre que la France |
| P2 | Session multi-bouteilles | Plusieurs vins à l'aveugle dans une même soirée, révélation groupée |
| P2 | Export lisible | CSV ou PDF d'une fiche |
| P2 | Synchronisation entre appareils | Nécessite une nouvelle décision (remet en cause "données locales") |
| P1 | Étendre la base de connaissances | Régions françaises d'abord (skill `oenologue`), puis hors de France, vins doux et mutés |
| P2 | Commentaire personnalisé par invité | Demande une clé chez chaque invité ou un serveur relais |
| P1 | Session en direct | Salle d'attente, révélation simultanée, vue de groupe (consensus de la table). Demande un serveur |
| P2 | Transmettre la photo de l'hôte aux invités | Impossible dans un lien ; viendrait avec le serveur |

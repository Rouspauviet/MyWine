# 60 — Décisions

Une décision structurante par fichier.

> Règle : toute modification qui change un parcours, un data model, ou une règle UX → ouvrir un fichier ici avant de coder.

## Format

Nom de fichier : `YYYY-MM-DD-titre-court.md`.

```markdown
# YYYY-MM-DD — Titre court

## Contexte
Quelle situation a nécessité une décision ?

## Décision
Qu'est-ce qui a été décidé ?

## Conséquences
- Impact sur le code / l'UX / la data
- Ce qui change, ce qui est supprimé
```

## Décisions, de la plus ancienne à la plus récente

À lire en priorité : celles marquées ✅. Une décision ⛔ remplacée n'est plus à suivre ; elle reste pour l'historique.

| Fichier | Résumé | Statut |
|---|---|---|
| [2026-11-13-pivot-webapp.md](2026-11-13-pivot-webapp.md) | Webapp PWA à données locales ; abandon de l'app native | ✅ En vigueur |
| [2026-11-13-degustation-a-plusieurs.md](2026-11-13-degustation-a-plusieurs.md) | Dégustation à plusieurs sans serveur (lien chiffré + code) ; pas de score | ✅ En vigueur — ses « trois niveaux » sont devenus quatre (guidage-par-niveau) |
| [2026-11-13-assistant-ia-optionnel.md](2026-11-13-assistant-ia-optionnel.md) | « Pour comprendre », leurres, indices, mot de l'hôte ; assistant IA avec la clé de l'utilisateur | ✅ En vigueur |
| [2026-11-14-experience-visuelle.md](2026-11-14-experience-visuelle.md) | Révélation mise en scène, profil comparé, cartes, Mon palais, saisie sensorielle | ✅ En ligne depuis la v4 |
| [2026-11-14-rejoindre-depuis-l-app.md](2026-11-14-rejoindre-depuis-l-app.md) | Écran « Dégustation à plusieurs », lecteur de QR code intégré | ✅ En vigueur |
| [2026-11-14-guidage-par-niveau.md](2026-11-14-guidage-par-niveau.md) | Quatre niveaux ; degré d'aide par écran | ✅ En vigueur, précisée par region-d-abord et hypotheses-qui-raisonnent |
| [2026-11-14-partage-assistant.md](2026-11-14-partage-assistant.md) | Prêter son assistant : lien chiffré + code de 8 lettres | ✅ En vigueur |
| [2026-12-01-region-d-abord-et-souvenir.md](2026-12-01-region-d-abord-et-souvenir.md) | La région avant le cépage ; dégustation en 3 étapes ; « Tu as aimé ? » ; page « Ton souvenir » | ✅ En vigueur |
| [2026-12-01-moteur-de-connaissances.md](2026-12-01-moteur-de-connaissances.md) | Tout ce qui aide vient d'une base embarquée ; la clé d'API n'est qu'un bonus | ✅ En vigueur |
| [2026-12-01-etiquette-sans-ia.md](archives/2026-12-01-etiquette-sans-ia.md) | Lire l'étiquette via le « Texte en direct » de l'iPhone | ⛔ Remplacée par lecture-photo-sur-l-appareil puis photo-souvenir-lecture-bonus |
| [2026-12-01-lecture-photo-sur-l-appareil.md](2026-12-01-lecture-photo-sur-l-appareil.md) | La photo est lue sur le téléphone (Tesseract), vocabulaire fermé | ♻️ Technique en vigueur ; l'ambition est revue par photo-souvenir-lecture-bonus |
| [2026-12-01-hypotheses-qui-raisonnent.md](2026-12-01-hypotheses-qui-raisonnent.md) | Une question d'origine (région ou pays), pays et climat déduits ; aide selon le niveau | ✅ En vigueur |
| [2026-12-01-base-de-connaissances-editable.md](2026-12-01-base-de-connaissances-editable.md) | Tout le contenu vin dans `web/knowledge/*.yaml`, vérifié automatiquement | ✅ En vigueur (fichiers d'appellations découpés : voir base-en-fichiers) |
| [2026-12-02-modele-de-connaissances-probabiliste.md](2026-12-02-modele-de-connaissances-probabiliste.md) | Signatures et fréquences ; moteur de pistes cépage ↔ région ↔ appellation ; cas de test | ✅ En vigueur |
| [2026-12-03-photo-souvenir-lecture-bonus.md](2026-12-03-photo-souvenir-lecture-bonus.md) | La photo est d'abord un souvenir ; la lecture ne promet rien, dos de l'étiquette facultatif | ✅ En vigueur |
| [2026-12-03-donnees-publiques-reconnaissance-et-base.md](2026-12-03-donnees-publiques-reconnaissance-et-base.md) | Pas de reconnaissance par l'image ; propositions chiffrées pour contrôler la base | ✅ En vigueur |
| [2026-12-03-pays-etrangers.md](2026-12-03-pays-etrangers.md) | Un pays décrit se comporte comme une région ; appellations étrangères et leurs mentions | ✅ En vigueur |
| [2026-12-03-vin-de-france.md](2026-12-03-vin-de-france.md) | « Vin de France » : hors appellation, sans profil, non comparé à la révélation | ✅ En vigueur |
| [2026-12-03-vins-de-reference.md](2026-12-03-vins-de-reference.md) | ~500 vins de référence (mode projet) : couverture du formulaire et justesse du moteur par niveau | ✅ En vigueur |
| [2026-12-03-gouttes-de-robe.md](2026-12-03-gouttes-de-robe.md) | Le nuancier de robe en gouttes de vin plates, sans relief | ✅ En vigueur |
| [2026-12-05-profil-roses-bulles-et-pistes-groupees.md](2026-12-05-profil-roses-bulles-et-pistes-groupees.md) | Profil comparé pour rosés et bulles ; pistes d'origine regroupées (« Plutôt Loire, Bourgogne ou Alsace ») | ✅ En vigueur |
| [2026-12-06-memoire-rapide.md](2026-12-06-memoire-rapide.md) | Mémoriser un vin en trois gestes : photo, « tu as aimé ? », enregistrer ; le reste replié | ✅ Validée (sur `dev`) |
| [2026-12-06-comparaison-gout-d-abord.md](2026-12-06-comparaison-gout-d-abord.md) | Comparaison : « Ce que tu as goûté » et la carte d'abord ; cépage d'une appellation à cépage unique comme repère (Débutant, Amateur, Mémoire) | ♻️ Adaptée sur `design` : le tableau passe en premier (2026-12-10-couleur-rare) |
| [2026-12-06-mon-palais-ce-que-tu-aimes.md](2026-12-06-mon-palais-ce-que-tu-aimes.md) | Mon palais : ce que tu aimes (une tache sur la carte des saveurs, une phrase, des cépages à essayer), palais à l'aveugle, ce que tu bois | ✅ Validée (sur `dev`) |
| [2026-12-07-mon-palais-plusieurs-styles.md](2026-12-07-mon-palais-plusieurs-styles.md) | Mon palais : plusieurs styles aimés plutôt qu'une moyenne — 4 options prototypées (`#/palate?vue=…`) | 🟡 Proposée |
| [2026-12-08-nom-gumi-et-bok.md](2026-12-08-nom-gumi-et-bok.md) | L'app s'appelle Gumi (le goût, l'envie de goûter, en coréen) ; Bok le crapaud l'habite ; adresse et données inchangées | 🟢 Retenue (branche `design`) |
| [2026-12-06-la-table.md](2026-12-06-la-table.md) | La table : chaque invité montre son résultat en QR code, l'hôte voit ce que la table a perçu et ses pistes comptées ; formulaire de l'hôte allégé | ✅ Validée (sur `dev`) |
| [2026-12-05-coherence-de-la-base.md](2026-12-05-coherence-de-la-base.md) | Cohérence de la base : faits sourcés (INAO, Douanes), sucre par couleur, vins de cépage, doutes dans les entrées, A_RELIRE généré | ✅ En vigueur |
| [2026-12-05-carte-placee-par-cepage.md](2026-12-05-carte-placee-par-cepage.md) | Sur la carte, chaque cépage placé d'après sa fiche (ou sa signature par type de vin), pas d'après les assemblages ; fiches vérifiées sur des sources spécialisées | ✅ En vigueur |
| [2026-12-05-carte-des-saveurs-v2.md](2026-12-05-carte-des-saveurs-v2.md) | Une carte des saveurs par type de vin, raisins blancs et noirs ; peu de taches, toutes nommées, à la couleur du vin ; carte de Mon palais en pause | ✅ En vigueur |
| [2026-12-04-cepages-doux.md](2026-12-04-cepages-doux.md) | Le moteur relie chaque cépage au sucre (part de vins doux parmi ses appellations) | ✅ En vigueur |
| [2026-12-04-moteur-mesure-et-vagues.md](2026-12-04-moteur-mesure-et-vagues.md) | Mesurer le moteur avant de le régler (`mesure:moteur`) : BASE, température, vagues — aucun gain, moteur gardé ; « piste la plus probable » ; partage anonyme écarté | ✅ En vigueur |
| [2026-12-04-profil-continu.md](2026-12-04-profil-continu.md) | Profil comparé en vagues, comparé à l'appellation révélée | ✅ En vigueur (sa carte remplacée par la carte v2) |
| [2026-12-03-formulaire-sucre-chaleur-aromes.md](2026-12-03-formulaire-sucre-chaleur-aromes.md) | Sucrosité, chaleur, effervescence, perlant, 34 arômes ; ce que le moteur en déduit ; bandeau « nouvelle version » | ✅ En vigueur |
| [2026-12-03-regles-reecrites.md](2026-12-03-regles-reecrites.md) | Les règles non négociables réécrites (12 règles par thème + conventions) ; correspondance avec l'ancienne numérotation | ✅ En vigueur |
| [2026-12-03-logogramme.md](2026-12-03-logogramme.md) | Le logogramme (rond de verre ouvert comme une question) : icône, accueil, révélation, journal | ✅ En vigueur |
| [2026-12-03-base-en-fichiers-et-sommaire.md](2026-12-03-base-en-fichiers-et-sommaire.md) | Un fichier d'appellations par région et par pays ; sommaire `INDEX.md` généré | ✅ En vigueur |
| [2026-12-10-revelation-bandes-et-zoom.md](2026-12-10-revelation-bandes-et-zoom.md) | Révélation : on arrache les bandes de la bouteille masquée, la carte de France zoome sur le vrai lieu | ♻️ Remplacée par 2026-12-10-la-page-du-verre |
| [2026-12-10-la-page-du-verre.md](2026-12-10-la-page-du-verre.md) | La page du verre : le fil rouge est ta dégustation, la révélation devient une énigme | ✅ En vigueur (par lots sur `design`) |
| [2026-12-10-journal-carte-de-tes-vins.md](2026-12-10-journal-carte-de-tes-vins.md) | Journal : la carte de tes vins en haut (un point par région, toucher filtre), la liste sur la feuille | ✅ En vigueur |
| [2026-12-10-longueur-au-geste.md](2026-12-10-longueur-au-geste.md) | La longueur se mesure doigt posé : la durée donne courte, moyenne ou longue | ✅ En vigueur |
| [2026-12-10-nuancier-mon-palais.md](2026-12-10-nuancier-mon-palais.md) | Mon palais s'ouvre sur le nuancier des robes de tes vins | ✅ En vigueur |
| [2026-12-10-grande-taille-de-texte.md](2026-12-10-grande-taille-de-texte.md) | Le texte suit la taille choisie sur le téléphone ; la carte du journal se replie quand on parcourt la liste | ✅ En vigueur |
| [2026-12-10-couleur-rare.md](2026-12-10-couleur-rare.md) | La couleur devient rare : lin partout, terre cuite seulement à la révélation et sur la tuile de l'accueil ; rien dans des plaques ; tableau d'abord à la comparaison | ✅ En vigueur |

## Décisions fondatrices UX (février 2026)

Prises pour la première version de l'app, avant le pivot. Voici ce qu'il en reste dans la webapp :

| Décision | Statut dans la webapp |
|---|---|
| Pas de photo ni d'info réelle avant la dégustation en mode Aveugle | ✅ Toujours en vigueur (règle anti-révélation) |
| Changement de type → réinitialise uniquement robe, arômes, structure | ✅ En vigueur |
| Révélation = carrefour à 3 choix (scan / manuel / inconnu) | ♻️ Adaptée : révéler / bouteille inconnue / revenir aux notes — plus de scan |
| Comparaison en lignes Hypothèse ↔ Réalité, pas de score global | ✅ En vigueur |
| Aides `?` par champ, à la demande | ✅ En vigueur |
| Hypothèses en entonnoir, section avancée dépliable | ✅ En vigueur |
| Mode Mémoire : minimum = un nom OU une photo | ✅ En vigueur (élargi à producteur et appellation) |

## Décisions supprimées

Les décisions liées à l'OCR et au scan (mars → juin 2026) et celle sur les types Clairet/Autre "différés" ont été retirées avec le code natif. Elles restent consultables dans le dépôt privé `MyWine-archive`. Clairet et Autre sont désormais des types normaux, avec une étape Structure en saisie libre.

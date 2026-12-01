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

## Décisions actives

| Fichier | Résumé |
|---|---|
| [2026-11-13-pivot-webapp.md](2026-11-13-pivot-webapp.md) | Pivot vers une webapp PWA à données locales ; abandon de l'app native et de l'OCR ✅ |
| [2026-11-13-degustation-a-plusieurs.md](2026-11-13-degustation-a-plusieurs.md) | Trois niveaux de dégustateur ; dégustation à plusieurs sans serveur (lien chiffré + code) ; pas de score ✅ |
| [2026-11-14-experience-visuelle.md](2026-11-14-experience-visuelle.md) | Expérience visuelle v3 : révélation mise en scène, profil comparé, carte, "Mon palais", saisie sensorielle, résultat en image 🚧 branche `v3-visuel` |
| [2026-11-14-rejoindre-depuis-l-app.md](2026-11-14-rejoindre-depuis-l-app.md) | Écran de choix "Dégustation à plusieurs" ; lecteur de QR code intégré pour ranger la fiche dans le journal de l'app ✅ |
| [2026-12-01-region-d-abord-et-souvenir.md](2026-12-01-region-d-abord-et-souvenir.md) | La région avant le cépage, un bonus par niveau, petit cours du Débutant ; dégustation en 3 étapes, « Tu as aimé ? » avant la Révélation, page « Ton souvenir » avec le Ressenti ✅ |
| [2026-12-01-moteur-de-connaissances.md](2026-12-01-moteur-de-connaissances.md) | Tout ce qui aide vient d'une base de connaissances embarquée ; la clé d'API n'est qu'un bonus, une clé refusée ne gêne plus 🚧 |
| [2026-12-01-etiquette-sans-ia.md](2026-12-01-etiquette-sans-ia.md) | Lire une étiquette sans IA : le « Texte en direct » de l'iPhone lit, le moteur de connaissances comprend (appellation, millésime, producteur…) et complète avec les profils des 255 AOC ↪️ révisée |
| [2026-12-01-lecture-photo-sur-l-appareil.md](2026-12-01-lecture-photo-sur-l-appareil.md) | La photo de l'étiquette est lue sur le téléphone, le moteur de connaissances corrige au vocabulaire fermé ; remplace la règle 7 ; l'IA en bonus 🚧 À valider sur iPhone |
| [2026-12-01-hypotheses-qui-raisonnent.md](2026-12-01-hypotheses-qui-raisonnent.md) | Écran Hypothèses qui raisonne : une question d'origine (région ou pays), pays et climat déduits ; la base aide le Débutant et l'Amateur, ne souffle rien au Confirmé ; ordre cohérent pour l'Expert ✅ |
| [2026-12-01-base-de-connaissances-editable.md](2026-12-01-base-de-connaissances-editable.md) | Tout le contenu vin dans `web/knowledge/*.yaml`, champs en français, vérification automatique ; des œnologues peuvent l'écrire via GitHub ✅ |
| [2026-12-02-modele-de-connaissances-probabiliste.md](2026-12-02-modele-de-connaissances-probabiliste.md) | Signatures et fréquences écrites par les œnologues, moteur de pistes qui enchaîne cépage, région, appellation ; cas de test et couverture ; Bordeaux en référence ✅ |
| [2026-11-14-guidage-par-niveau.md](2026-11-14-guidage-par-niveau.md) | Quatre niveaux ; degré d'aide par écran ; raisonnement embarqué à partir des notes du joueur 🚧 |
| [2026-11-14-partage-assistant.md](2026-11-14-partage-assistant.md) | Prêter son assistant à un ami : lien chiffré + code de 8 lettres ✅ |
| [2026-11-13-assistant-ia-optionnel.md](2026-11-13-assistant-ia-optionnel.md) | Fiche "Pour comprendre", leurres plausibles, indices, mot de l'hôte ; assistant IA optionnel avec la clé de l'utilisateur ✅ |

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

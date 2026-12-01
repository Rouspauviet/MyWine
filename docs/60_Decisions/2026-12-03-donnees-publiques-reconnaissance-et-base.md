# 2026-12-03 — Données publiques : pas de reconnaissance par l'image ; des propositions chiffrées pour la base

**Statut : adoptée.** Complète [la photo souvenir](2026-12-03-photo-souvenir-lecture-bonus.md) et [le modèle de connaissances](2026-12-02-modele-de-connaissances-probabiliste.md).

## Contexte

Un grand jeu de données ouvert pouvait servir à deux choses : **reconnaître la bouteille** sur une photo (comme
Vivino), et **nourrir la base** avec des fréquences réelles plutôt qu'écrites de mémoire. Essais menés sur la
branche `test/winesensed` (détails dans la [Roadmap](../70_Backlog/Roadmap.md), section « Piste — WineSensed et données publiques »).

- **WineSensed** (900 000 photos Vivino) : le jeu publié n'identifie que 108 vins ; inutilisable pour l'un comme pour l'autre.
- **Open Food Facts** (16 868 vins avec photos, licence libre) : 5 producteurs sur les 42 du jeu de test y figurent
  (catalogue de supermarché) ; une photo retrouve sa fiche en 1ʳᵉ position dans 14 % des cas parmi 15 443 vins, et
  les photos des testeurs arrivent loin (102ᵉ à 6 474ᵉ place).
- **Notes Wine Enthusiast** (≈ 20 000 notes de vins français reliées à la base) : des tendances nettes et
  vraisemblables par appellation (Morgon plus structuré que ses voisins, Pessac-Léognan blanc boisé et grillé,
  Chablis minéral).
- Retour du responsable produit : la lecture de texte sur le téléphone « remplit ce qu'elle peut », c'est déjà utile.

## Décision

1. **Pas de reconnaissance de la bouteille par l'image** : il faudrait un catalogue couvrant les vins de cavistes
   (aucun n'est ouvert) et un modèle entraîné pour les étiquettes. La photo reste un souvenir, la lecture de texte
   un bonus qui remplit ce qu'il peut, l'assistant Claude (avec clé) la voie confortable. À rouvrir seulement si
   un catalogue ouvert et large apparaît.
2. **Des propositions chiffrées pour la base**, tirées des notes Wine Enthusiast : `web/knowledge/propositions/`,
   générées par `web/scripts/propositions-avis.py`. Elles ne sont jamais appliquées telles quelles : les œnologues
   (et le skill `oenologue`) les lisent avant d'écrire une signature. Seul ce qui distingue une appellation de ses
   voisines est proposé, jamais « rarement » (une note ne dit pas tout).
3. Les données sources restent **hors du dépôt** ; seuls des agrégats sont publiés, avec la mention de la source
   et la même licence (CC BY-NC-SA 4.0). MyWine reste non commercial.

## Conséquences

- Accès réseau : l'environnement cloud « MyWine » garde Hugging Face (pour régénérer les propositions) ; les
  autres sites ouverts pour les essais sont retirés.
- Si MyWine devenait commercial, les propositions tirées de Wine Enthusiast devraient être retirées ou réécrites
  sans s'appuyer sur ces données.

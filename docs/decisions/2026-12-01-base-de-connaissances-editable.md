# 2026-12-01 — Une base de connaissances que des œnologues peuvent écrire

## Contexte

- Le contenu vin (profils de cépages, régions, pays, appellations, petits cours) a grandi vite. Il était réparti dans 7 fichiers de code, avec des doublons : « où pousse un cépage » existait à deux endroits, avec des listes différentes pour 16 cépages ; deux échelles de profil cohabitaient (1 à 5 et « faible / moyen / fort »).
- Ce contenu sera enrichi en continu, potentiellement par une équipe d'œnologues qui ne sont pas développeurs. Il doit pouvoir être écrit, relu et vérifié sans toucher au code.
- Ce contenu fait l'expérience : c'est lui qui alimente l'aide au choix du cépage, les déductions, le petit cours, la lecture d'étiquette, les leurres et les indices.

## Décision

1. **Tout le contenu vin vit dans `web/knowledge/`**, en fichiers YAML aux champs en français : `cepages.yaml`, `regions.yaml`, `pays.yaml`, `appellations.yaml`, `styles.yaml`, `aromes.yaml`, `climats.yaml`. Un seul endroit par information.
2. **Le code ne contient plus de contenu vin.** Les modules de `web/src/data/` ne font que présenter ces fichiers sous la forme utile à chaque écran (`knowledgeBase.js` est le point d'entrée unique). Les fichiers YAML sont transformés en modules à la construction : rien n'est chargé depuis un serveur.
3. **Une seule échelle pour les profils** : de 1 à 5 (tanins, corps, acidité). L'app en tire elle-même les trois niveaux utiles au raisonnement.
4. **Une vérification automatique** (`npm run check:knowledge`), avec des messages en français qui disent quoi corriger. Elle tourne sur chaque proposition de modification (GitHub) et avant chaque publication : une erreur bloque la publication. Elle produit aussi une **liste de travail**, les cépages cités mais pas encore décrits.
5. **Processus de contribution** : modification dans le navigateur sur GitHub → proposition (pull request) → vérification automatique → relecture par le responsable du produit → publication. Guide : `web/knowledge/README.md`.

## Conséquences

- Migration vérifiée par comparaison avant/après de toutes les données dérivées. Seules différences, voulues : les deux listes de pays par cépage sont fusionnées, et le corps du Nebbiolo suit désormais son profil de 1 à 5 (« ample » au lieu de « moyen »).
- L'ancien `appellationsFR.json` est remplacé par `appellations.yaml`, qui porte aussi les couleurs et les cépages.
- Nouvelle dépendance de construction : `yaml` (licence ISC).
- Pistes suivantes : un aperçu de l'app par proposition de modification, pour que les œnologues voient l'effet avant fusion ; un écran caché « Base de connaissances » dans l'app pour relire le contenu tel qu'il est affiché.

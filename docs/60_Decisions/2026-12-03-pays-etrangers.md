# 2026-12-03 — Les pays étrangers dans la base et le moteur

**Statut : adoptée.** Prolonge [le modèle de connaissances](2026-12-02-modele-de-connaissances-probabiliste.md).

## Contexte

Jusqu'ici, un pays étranger n'était connu que par son climat : aucun cépage, aucune signature, aucune appellation.
Choisir « Italie » n'orientait donc ni les cépages ni les pistes, et une étiquette « Montsant » ou « Soave »
n'était pas reconnue.

## Décision

1. **Un pays décrit se comporte comme une région** pour le moteur : `pays.yaml` accepte `frequence`, `a_propos`
   et `par_couleur` (cépages avec parts, signature facultative, petit cours), exactement comme `regions.yaml`.
2. **Appellations étrangères** dans `appellations.yaml`, avec leur mention officielle : DOCG, DOC, IGT (Italie),
   DOCa, DOQ, DO (Espagne, Chili), DOC (Portugal), Qualitätswein, DAC (Allemagne, Autriche), AVA (États-Unis),
   WO (Afrique du Sud), GI (Australie, Nouvelle-Zélande, Argentine…), AOP. Identifiant `pays-type-nom`
   (`it-docg-barolo`). Leur `region` est la région viticole du pays (Piémont, Rioja…), libre.
3. **Moteur** : quand le dégustateur choisit un pays étranger, il resserre les cépages et propose les appellations
   de ce pays (« As-tu pensé à Barolo ? ») ; à plusieurs, les pays proposés par l'hôte sont classés d'après les notes.
   Aucun écran ne change.
4. Les cas de test peuvent viser un pays (`attendu: { pays: … }`) et partir d'un pays choisi (`choisi: { pays: … }`).

## Conséquences

- Première version : 18 pays décrits, ~70 appellations étrangères, 23 cépages ajoutés ; tout « à relire ».
- Relecture faite le même jour (Soave, Etna, Santorin, Swartland, Hunter, Madère…) et Italie/Espagne complétées : ~130 appellations étrangères, nouveau sol « volcanique ».
- Le formulaire « pétillant » n'a pas de robe rouge (Lambrusco) : question UX ouverte, notée dans `A_RELIRE.md`.

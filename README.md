# MyWine

Webapp de dégustation de vin, à installer sur l'écran d'accueil du téléphone.

**→ https://rouspauviet.github.io/MyWine/**

- **Déguster à l'aveugle** : un formulaire guidé, adapté au type de vin et à ton niveau, puis la comparaison entre tes hypothèses et la vraie bouteille.
- **Déguster à plusieurs** : l'hôte fait deviner sa bouteille ; chaque invité joue sur son téléphone, à son niveau, sans compte.
- **Garder un souvenir** des bouteilles bues : étiquette en photo, prix, note, occasion.

Après la révélation, une fiche explique le vin : ce qui est typique du cépage, de la région et de l'appellation, et ce que tu avais bien perçu.

**Sans IA, une base de connaissances qui raisonne** : d'après tes notes, l'app te propose des pistes (« pense à Bordeaux… as-tu pensé à Margaux ? »), à la mesure de ton niveau. La photo de l'étiquette sert de souvenir ; en bonus, le téléphone essaie d'y lire l'appellation et le millésime. Le contenu vin est écrit par des œnologues dans [`web/knowledge/`](web/knowledge/README.md).

Tes données restent sur ton appareil : pas de compte, pas de serveur. La sauvegarde se fait par export d'un fichier depuis les paramètres.

**Assistant IA (optionnel).** Avec ta propre clé d'API Claude, collée dans les paramètres, l'app remplit la fiche depuis une photo d'étiquette. La clé reste sur ton appareil ; tu peux prêter ton assistant à un ami par un lien chiffré et un code. Sans clé, tout le reste fonctionne.

## Installer sur iPhone

Ouvre l'adresse dans Safari → Partager → **Sur l'écran d'accueil**.

## Développer

```bash
cd web
npm install
npm run dev
npm run build          # vérifie la base de connaissances puis construit l'app
npm run test:ecrans    # parcourt les écrans clés en taille iPhone
```

Documentation : [docs/README.md](docs/README.md) (carte du dépôt, état, sources de vérité) ; règles du projet : [CLAUDE.md](CLAUDE.md). On travaille sur la branche `dev` ; chaque push sur `main` republie l'app chez les testeurs.

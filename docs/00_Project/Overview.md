# MyWine — Vue d'ensemble

*À lire quand : tu arrives sur le projet. Fait autorité pour : la vision produit et l'architecture haut niveau.*
*Les règles du projet sont dans [`CLAUDE.md`](../../CLAUDE.md) ; l'état d'avancement dans [`docs/README.md`](../README.md).*

## Ce qu'est MyWine

Une **webapp installable (PWA)** de dégustation de vin, pensée pour l'iPhone : un journal par appareil, sans
compte ni serveur. Fiches et photos restent dans le navigateur ; la sauvegarde se fait par export d'un fichier.

Trois usages :

1. **Déguster à l'aveugle** avec un formulaire adapté à son niveau, puis comparer ses hypothèses à la réalité.
2. **Faire deviner une bouteille à ses invités**, chacun sur son téléphone et à son niveau.
3. **Garder un souvenir des bouteilles bues** : photo de l'étiquette, prix, lieu d'achat, impression.

## Les parcours

### Aveugle

> « Je déguste sans savoir ce que je bois, puis je découvre si j'ai deviné juste. »

```
Accueil → Sommeil (rituel, niveau) → Type de vin → Perception → Structure → Hypothèses
        → Révélation (« Tu as aimé ? », puis la bouteille) → Comparaison → Ton souvenir → Fiche
```

Aucune information réelle n'apparaît avant la Révélation. Le formulaire suit le type de vin supposé
([grammaires de dégustation](../10_Product_UX/Tasting_Grammars.md)) et le niveau choisi. Détail → [Blind.md](../10_Product_UX/Flows/Blind.md).

### À plusieurs

> « J'ai acheté cette bouteille, je la fais deviner à mes invités. »

L'hôte décrit la bouteille et montre un QR code ; chaque invité déguste à l'aveugle sur son téléphone, puis
l'hôte annonce un code qui révèle la bouteille. Elle voyage chiffrée dans le lien, sans serveur.
Détail → [Group.md](../10_Product_UX/Flows/Group.md).

### Mémoire

> « Je viens de boire ce vin, je veux m'en souvenir rapidement. »

```
Accueil → Fiche rapide (photo, identité, prix, impression) → Journal
```

La photo est d'abord un souvenir ; l'app essaie en bonus d'y lire l'appellation et le millésime, sans rien
promettre. Détail → [Memory.md](../10_Product_UX/Flows/Memory.md).

## Ce qui rend l'app utile

- **Des niveaux, jamais un jugement** — Débutant (la région d'abord, un petit cours, les pistes affichées),
  Amateur (la région puis le cépage pas à pas), Confirmé (saisie libre, une piste sur demande), Expert (aucune aide).
- **Une base de connaissances qui raisonne, sans IA** — tout le contenu vin vit dans `web/knowledge/`, écrit
  pour être relu par des œnologues ([sommaire](../../web/knowledge/INDEX.md)). Un moteur de pistes compare les
  notes du dégustateur aux signatures des cépages, régions et appellations, et propose des tendances.
- **Comprendre, pas seulement comparer** — après la révélation, « Pour comprendre » relie ce qui a été perçu au
  profil typique du cépage, de la région, de l'appellation, des sols et du millésime.
- **Voir plutôt que lire** — révélation mise en scène (le logogramme se trace puis se ferme), carte, profil
  comparé, « Mon palais », saisie au nuancier et à la roue des arômes.
- **Assistant IA, en option** — avec sa propre clé d'API, l'utilisateur fait lire une étiquette difficile ou
  prépare une invitation. Sans clé, tout fonctionne.

## Vocabulaire

| Terme | Définition |
|---|---|
| **Fiche** (`record`) | Une bouteille au journal, issue du mode Aveugle ou Mémoire |
| **Brouillon** | Dégustation à l'aveugle en cours (`status: 'draft'`), reprenable depuis l'accueil |
| **Réalité** | Les vraies informations de la bouteille (Révélation ou Mémoire) |
| **Hypothèses** | Ce que le dégustateur a deviné à l'aveugle |
| **Invitation** | Lien ou QR code de l'hôte : bouteille chiffrée et propositions de choix |
| **Code de révélation** | Annoncé par l'hôte ; déchiffre la bouteille chez les invités |
| **Signature** | Dans la base : ce qu'on perçoit typiquement dans un cépage, une région, une appellation |
| **Piste** | Proposition du moteur (« D'après tes notes, pense à… »), toujours une tendance |

## Architecture en 5 minutes

```
Navigateur (Safari sur iPhone, app ajoutée à l'écran d'accueil)
  ├── React + Vite (.jsx)          → interface ; écrans rares chargés à la demande
  ├── HashRouter                   → navigation, compatible tout hébergement statique
  ├── IndexedDB (idb)              → fiches, brouillons, photos compressées
  ├── Service worker (sw.js)       → hors ligne ; garde la version en cours, efface les anciennes
  ├── web/knowledge/ (YAML)        → base de connaissances, transformée en code au build
  └── Tesseract (à la 1re photo)   → lecture d'étiquette sur l'appareil
```

Aucun backend : GitHub Pages ne sert que des fichiers statiques. Le code en détail → [30_Engineering](../30_Engineering/README.md).

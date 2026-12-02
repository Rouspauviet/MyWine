# MyWine — Vue d'ensemble

*À lire quand : tu arrives sur le projet. Fait autorité pour : la vision produit et l'architecture haut niveau.*
*Les règles du projet sont dans [`CLAUDE.md`](../CLAUDE.md) ; l'état d'avancement dans [`docs/README.md`](README.md).*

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
([grammaires de dégustation](grammaires.md)) et le niveau choisi. Détail → [Blind.md](parcours/aveugle.md).

### À plusieurs

> « J'ai acheté cette bouteille, je la fais deviner à mes invités. »

L'hôte décrit la bouteille et montre un QR code ; chaque invité déguste à l'aveugle sur son téléphone, puis
l'hôte annonce un code qui révèle la bouteille. Elle voyage chiffrée dans le lien, sans serveur.
Détail → [Group.md](parcours/a-plusieurs.md).

### Mémoire

> « Je viens de boire ce vin, je veux m'en souvenir rapidement. »

```
Accueil → Fiche rapide (photo, identité, prix, impression) → Journal
```

La photo est d'abord un souvenir ; l'app essaie en bonus d'y lire l'appellation et le millésime, sans rien
promettre. Détail → [Memory.md](parcours/memoire.md).

## Ce qui rend l'app utile

- **Des niveaux, jamais un jugement** — Débutant (la région d'abord, un petit cours, les pistes affichées),
  Amateur (la région puis le cépage pas à pas), Confirmé (saisie libre, une piste sur demande), Expert (aucune aide).
- **Une base de connaissances qui raisonne, sans IA** — tout le contenu vin vit dans `web/knowledge/`, écrit
  pour être relu par des œnologues ([sommaire](../web/knowledge/INDEX.md)). Un moteur de pistes compare les
  notes du dégustateur aux signatures des cépages, régions et appellations, et propose des tendances.
- **Comprendre, pas seulement comparer** — après la révélation, « Pour comprendre » relie ce qui a été perçu au
  profil typique du cépage, de la région, de l'appellation, des sols et du millésime.
- **Voir plutôt que lire** — révélation mise en scène (le logogramme se trace puis se ferme), carte, profil
  comparé (en vagues depuis la v4.7), « Mon palais » (sa carte des saveurs en pause), saisie au nuancier et à la roue des arômes ;
  carte des saveurs v2 : une par type de vin, avec raisins blancs et noirs (v4.8).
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

Aucun backend : GitHub Pages ne sert que des fichiers statiques. Le code en détail → [30_Engineering](technique.md).


---

# Intentions, rituels, questions ouvertes

*Document de travail UX : intentions, rituels, questions ouvertes. Les parcours tels qu'ils sont construits sont décrits dans [`Flows/`](parcours).*

---

## 1. Intentions utilisateur

### Mode Aveugle

**Pourquoi l'utilisateur lance ce mode**
- Il veut tester et entraîner son palais — c'est un exercice de progression personnelle
- Il est en situation de dégustation délibérée (cave, dîner préparé, soirée entre amis)
- Il veut objectiver son ressenti avant d'être influencé par l'étiquette ou le prix
- Il cherche la satisfaction de la découverte : "est-ce que j'avais raison ?"

**Ce qu'il accepte comme friction**
- Remplir un wizard multi-étapes — c'est l'exercice, pas un obstacle
- Attendre avant de voir l'étiquette — le délai est intentionnel
- Noter des perceptions fines (robe, arômes, structure) — il est en mode concentration
- Une progression linéaire et guidée — il délègue la structure à l'app

**Ce qu'il ne veut surtout pas**
- Voir des informations qui trahissent le vin avant d'avoir fini ses hypothèses
- Être interrompu par des questions non pertinentes à mi-parcours
- Perdre ses saisies en cas de mauvaise navigation
- Que la comparaison finale soit sévère ou décourageante — il apprend, il ne passe pas un examen

### Mode Mémoire

**Pourquoi il lance ce mode**
- Il est à table, il vient de goûter un vin qui lui plaît et veut en garder une trace
- Il visite une cave, une foire — il accumule des références rapidement
- Il n'est pas en mode "exercice", il est en mode "capture rapide"

**Ce qu'il veut faire vite**
- Identifier la bouteille : une photo de l'étiquette peut suffire
- Donner une note et un sentiment en quelques secondes
- Sauvegarder et retourner à la conversation — l'app ne doit pas être le centre d'attention

**Ce qu'il est prêt à détailler**
- Si c'est un coup de cœur : le prix, où l'acheter, l'accord qui a fonctionné
- Un commentaire libre : l'émotion pendant qu'elle est fraîche

### Dégustation à plusieurs

**L'hôte**
- Il a choisi la bouteille et veut voir ses invités chercher — le plaisir est dans leur surprise
- Il ne veut ni installer quoi que ce soit chez les autres, ni gérer des comptes
- Il veut garder la main sur le moment de la révélation

**L'invité**
- Il n'a pas forcément de vocabulaire du vin et ne veut pas se sentir jugé
- Il veut une réponse à "qu'est-ce que je suis censé remarquer ?" — d'où les niveaux et les aides
- Il veut comparer avec les autres, pour rire et pour apprendre, pas pour être classé

---

## 2. Rituels clés (moments forts)

### Écran "En sommeil" *(Aveugle)*
**Rôle** : sas psychologique entre la vie de table et la concentration.
- Signal fort que "l'étiquette est mise de côté"
- Court mais mémorable ; ton poétique, pas fonctionnel
- Seul contrôle admis : le choix du niveau, parce qu'il conditionne tout le wizard

### Révélation *(Aveugle)*
**Rôle** : le moment de vérité, le plus fort émotionnellement.
- Un moment d'abord, un formulaire ensuite : l'écran "Le moment de vérité" précède la saisie
- En solo, on retourne la bouteille et on la saisit pendant qu'on l'a sous les yeux
- À plusieurs, c'est l'hôte qui déclenche en annonçant le code : la révélation devient un geste collectif
- Toujours prévoir "je ne connais pas la bouteille"

### Comparaison *(Aveugle)*
**Rôle** : bilan pédagogique, clôture du rituel.
- Badges lisibles d'un coup d'œil : Juste / Proche / À revoir
- Les indices sont la valeur ajoutée : ils relient ce qui a été perçu à ce que c'est
- Ton encourageant, jamais condescendant ; pas de score, pas de classement

---

## 3. Principes acquis

- **Guidance décroissante** : plus on avance dans le wizard, moins l'app guide. Perception et Structure sont fermées (chips), Hypothèses demande de se mouiller, Style est libre.
- **Aides à la demande** : icône `?` par champ, texte définitionnel uniquement (un concept, jamais un exemple de vin). Exception : au niveau Débutant, les aides sont affichées d'office.
- **Le type de vin est une hypothèse** : le formulaire suit ce que l'utilisateur croit boire, et ne le corrige jamais en cours de route.
- **Tout est optionnel** dans le wizard : on peut passer une étape sans rien cocher.
- **Rien ne se perd** : autosave continu, reprise depuis l'accueil.
- **Le niveau adapte, il ne juge pas** : il change le nombre et la forme des questions, pas le regard porté sur les réponses.

---

## 4. Questions ouvertes

### Que faire si l'utilisateur connaît déjà partiellement le vin ?
Au restaurant, il sait que c'est un Bourgogne rouge mais veut jouer sur le millésime et le producteur.
- Piste : pouvoir "verrouiller" des hypothèses déjà connues, exclues de la comparaison
- Aujourd'hui : on le laisse remplir librement ; l'app ne peut pas vérifier

### Le débutant apprend-il vraiment quelque chose avec des choix à cocher ?
Les quatre propositions rendent l'exercice accessible, mais le hasard donne une bonne réponse sur quatre.
- Fait : la fiche "Pour comprendre" explique le cépage après la révélation, et les leurres sont plausibles
- À observer : la fiche est-elle lue ? Trop longue, trop savante ?

### Comment faire exister le groupe sans serveur ?
*Réponse (2026-12-02, [décision la-table](decisions/2026-12-06-la-table.md)) : chaque invité montre un QR code de son résultat, l'hôte les scanne et voit ce que la table a perçu.*
- Fait sans serveur : chaque invité montre un QR code de son résultat, l'hôte les scanne
- Piste avec serveur : session en direct (voir [Roadmap](roadmap.md))

### L'étiquette ne dit pas le goût
La comparaison porte sur des faits (cépage, région, millésime), pas sur la perception (acidité, tanins).
- Fait : le profil typique du cépage est rapproché de la perception ; l'assistant IA peut rédiger un profil attendu pour le vin précis
- À observer : les rapprochements sonnent-ils juste face à de vrais vins ?
- Piste : le consensus de la table comme seule vraie référence du goût de cette bouteille-là

---

## 5. Hypothèses à tester

### H1 — Wizard 4 étapes vs 3 *(tranché le 2026-12-01 : 3 étapes, voir [décision](decisions/2026-12-01-region-d-abord-et-souvenir.md))*
Fusionner Perception et Structure réduirait la friction.
- Contre : la distinction est œnologique, elle sert l'apprentissage
- À observer : où les gens décrochent pendant une vraie dégustation

### H2 — Comparaison immédiate vs différée
Certains voudraient digérer la dégustation avant de voir le résultat.
- Aujourd'hui : immédiate. C'est le schéma le plus satisfaisant, à confirmer.

### H3 — Trois niveaux suffisent-ils ?
- À observer : un invité hésite-t-il entre deux niveaux ? Change-t-il d'avis en cours de route ?
- Le niveau n'est pas modifiable une fois la dégustation commencée : est-ce un manque ?

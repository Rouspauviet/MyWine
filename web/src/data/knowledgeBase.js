// Point d'entrée unique de la base de connaissances : les fichiers YAML de `web/knowledge/`,
// écrits et relus par des œnologues (guide : web/knowledge/README.md).
// Les autres modules de `data/` en tirent les formes dont l'app a besoin ; aucun contenu vin n'est
// écrit en dur dans le code.
import cepages from '../../knowledge/cepages.yaml'
import regions from '../../knowledge/regions.yaml'
import pays from '../../knowledge/pays.yaml'
import appellations from '../../knowledge/appellations.yaml'
import styles from '../../knowledge/styles.yaml'
import aromes from '../../knowledge/aromes.yaml'
import climats from '../../knowledge/climats.yaml'

export const KB = { cepages, regions, pays, appellations, styles, aromes, climats }

// Échelles de 1 à 5 → les trois niveaux utilisés par le raisonnement et les indices
export const toLevel = {
  tannin: (v) => (v == null ? undefined : v <= 2 ? 'faible' : v === 3 ? 'moyen' : 'fort'),
  body: (v) => (v == null ? undefined : v <= 2 ? 'leger' : v === 3 ? 'moyen' : 'ample'),
  acidity: (v) => (v == null ? undefined : v <= 2 ? 'faible' : v === 3 ? 'moyenne' : 'haute'),
}

// Liste des appellations, sous la forme qu'attendaient les écrans — vue de web/knowledge/appellations.yaml
import { KB } from './knowledgeBase'

export const APPELLATION_LIST = KB.appellations.map(a => ({
  id: a.id,
  name: a.nom,
  type: a.type,
  aliases: a.alias ?? [],
  aliasesWeak: a.alias_faibles ?? [],
  region: a.region,
  country: a.pays,
}))

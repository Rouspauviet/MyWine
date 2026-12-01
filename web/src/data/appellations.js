// Autocomplétion des appellations françaises (AOC/AOP/IGP)
// Choisir une appellation permet de déduire région et pays.
import { APPELLATION_LIST } from './appellationList'
import { normalize } from '../utils/text'

const LIST = APPELLATION_LIST.map(a => ({
  name: a.name,
  type: a.type,
  region: a.region,
  country: a.country,
  keys: [a.name, ...(a.aliases ?? [])].map(normalize),
}))

export function searchAppellations(query, max = 6) {
  const q = normalize(query)
  if (q.length < 2) return []
  const exact = []
  const starts = []
  const contains = []
  for (const a of LIST) {
    // Saisi tel quel (« Bordeaux ») : proposé en premier, pour confirmer que c'est une appellation à part entière
    if (a.keys.some(k => k === q)) exact.push({ ...a, exact: true })
    else if (a.keys.some(k => k.startsWith(q))) starts.push(a)
    else if (a.keys.some(k => k.includes(q))) contains.push(a)
  }
  return [...exact, ...starts, ...contains].slice(0, max)
}

export const REGIONS = [...new Set(LIST.map(a => a.region).filter(Boolean))]
  .sort((a, b) => a.localeCompare(b, 'fr'))

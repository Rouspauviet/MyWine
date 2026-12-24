// Service worker de Gumi — garde l'application sur le téléphone pour un usage hors ligne.
// Les données utilisateur (IndexedDB) ne passent jamais par ici.
const CACHE = 'mywine-app-v1'
const PAGE = self.registration.scope   // la page de l'app, sous sa seule adresse
const PATIENCE = 3000                  // réseau qui ne répond pas : après 3 secondes, on ouvre ce qu'on a
// Un même nom, toujours le même contenu : noms hachés, et moteur de lecture d'étiquette (vite.config.js y veille)
const FIXED = /\/(?:assets|ocr)\//

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // Seulement nos anciens caches : l'adresse est partagée avec d'autres sites
    const keys = await caches.keys()
    await Promise.all(keys.filter(k => k.startsWith('mywine-') && k !== CACHE).map(k => caches.delete(k)))
    await self.clients.claim()
  })())
})

// Garde une version entière : tous ses fichiers d'abord, sa page ensuite, le ménage en dernier. Si le réseau coupe en
// route, la version d'avant est encore complète et s'ouvre toujours hors ligne.
// `others` : ce qu'elle ne prend qu'au premier usage (lecture d'étiquette, assistant) ; déjà pris, on le garde.
async function keepVersion(files, others, current) {
  const cache = await caches.open(CACHE)
  const stored = await Promise.all(files.map(async (url) => {
    if (await cache.match(url, { ignoreVary: true })) return true
    return cache.add(url).then(() => true, () => false)
  }))
  if (!files.length || !stored.every(Boolean)) return
  const page = await fetch(PAGE, { cache: 'no-store' }).catch(() => null)
  if (!page?.ok) return
  // La page est-elle bien celle de ces fichiers ? Une mise en ligne peut tomber entre les deux
  const needs = [...(await page.clone().text()).matchAll(/(?:src|href)="([^"]*assets\/[^"]+)"/g)].map(m => new URL(m[1], PAGE).href)
  if (!needs.every(url => files.includes(url))) return
  await cache.put(PAGE, page)
  // Les fichiers des anciennes versions ne servent plus, sauf à une page restée ouverte sur l'une d'elles
  if (!current) return
  for (const request of await cache.keys()) {
    if (FIXED.test(new URL(request.url).pathname) && ![...files, ...others].includes(request.url)) await cache.delete(request)
  }
}

self.addEventListener('message', (event) => {
  if (event.data?.type !== 'precache') return
  event.waitUntil(keepVersion(event.data.files ?? event.data.keep ?? [], event.data.others ?? [], !!event.data.current))
})

// Le réseau d'abord ; s'il échoue, se trompe (page d'erreur) ou ne répond pas à temps, ce qui est gardé
async function networkFirst(request, key, store) {
  const cache = await caches.open(CACHE)
  const kept = await cache.match(key, { ignoreSearch: key !== PAGE })
  const online = fetch(request).then(async (response) => {
    if (response.ok && store) await cache.put(key, response.clone())
    return response
  })
  if (!kept) return online
  online.catch(() => {})
  const late = new Promise(resolve => { setTimeout(resolve, PATIENCE) })
  const response = await Promise.race([online, late]).catch(() => null)
  return response?.ok ? response : kept
}

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  // Fichiers qui ne changent jamais : le cache d'abord. Même au fond d'une cave, une étiquette se lit sans attendre le réseau
  if (FIXED.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE)
      // nom haché = contenu immuable : on ignore « Vary » (un import de module envoie Origin, pas l'ajout au cache)
      const cached = await cache.match(request, { ignoreVary: true })
      if (cached) return cached
      const response = await fetch(request)
      if (response.ok) cache.put(request, response.clone())
      return response
    })())
    return
  }

  // La page : gardée seulement avec tous ses fichiers (keepVersion). La liste des fichiers : toujours celle du réseau.
  if (request.mode === 'navigate') return event.respondWith(networkFirst(request, PAGE, false))
  if (url.pathname.endsWith('/precache.json')) return
  event.respondWith(networkFirst(request, request, true))
})
// version : 5.2.1 · cdff930ca98a

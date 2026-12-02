import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/tokens.css'
import './styles/app.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)

// Service worker : rend l'app utilisable hors ligne (uniquement en production et en HTTPS)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      // Une page déjà servie par un service worker qui en voit arriver un nouveau : c'est une mise à jour
      const hadController = !!navigator.serviceWorker.controller
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadController) return
        window.__mywineUpdateReady = true
        window.dispatchEvent(new Event('mywine:update'))
      })
      const registered = await navigator.serviceWorker.register('./sw.js')
      // l'app revient au premier plan (téléphone) : on regarde s'il existe une nouvelle version
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') registered.update().catch(() => {}) })
      const registration = await navigator.serviceWorker.ready
      // On transmet la liste des fichiers déjà chargés pour qu'ils soient mis en cache dès la première visite
      const page = location.href.split('#')[0]
      const urls = [
        page,
        ...performance.getEntriesByType('resource').map(e => e.name).filter(u => u.startsWith(location.origin)),
      ]
      // Tous les fichiers de cette version (écrans chargés à la demande compris) ; les autres, d'anciennes versions, sont effacés
      let keep = null
      try {
        const { files } = await (await fetch(new URL('precache.json', page), { cache: 'no-store' })).json()
        keep = files.map(f => new URL(f, page).href)
        urls.push(...keep)
      } catch { /* hors ligne : on garde le cache tel quel */ }
      registration.active?.postMessage({ type: 'precache', urls, keep })
    } catch (err) {
      console.warn('Service worker non installé :', err)
    }
  })
}

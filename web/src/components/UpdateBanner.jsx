// « Une nouvelle version est prête » (décision 2026-12-03-formulaire-sucre-chaleur-aromes, point 3) :
// quand le téléphone a reçu une mise à jour en arrière-plan, l'accueil propose de l'ouvrir. Seulement à
// l'accueil : on ne coupe jamais une dégustation, et le bandeau ne recouvre rien.
// Sans toucher, la nouvelle version s'ouvre de toute façon au prochain lancement.
import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'

export const UPDATE_EVENT = 'mywine:update'

export default function UpdateBanner() {
  // la mise à jour a pu arriver avant que l'accueil ne s'affiche
  const [ready, setReady] = useState(() => !!window.__mywineUpdateReady)
  useEffect(() => {
    const show = () => setReady(true)
    window.addEventListener(UPDATE_EVENT, show)
    return () => window.removeEventListener(UPDATE_EVENT, show)
  }, [])
  if (!ready) return null
  return (
    <button type="button" className="update-banner" onClick={() => window.location.reload()}>
      <RefreshCw size={16} />
      <span>Une nouvelle version est prête — <strong>toucher pour l'ouvrir</strong></span>
    </button>
  )
}

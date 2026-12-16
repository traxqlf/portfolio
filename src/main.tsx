import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SpeedInsights } from '@vercel/speed-insights/react'

import App from './App'
import { LanguageProvider } from './context/LanguageContext'
import { UiStateProvider } from './context/UiStateContext'
import './index.css'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Élément #root introuvable dans le document.')
}

// Retire l'ancien choix de mesure d’audience, encore présent chez les
// navigateurs qui ont vu le bandeau avant son retrait.
try {
  window.localStorage.removeItem('portfolio.analytics-consent')
} catch {
  // Stockage indisponible : rien à nettoyer.
}

createRoot(rootElement).render(
  <StrictMode>
    <LanguageProvider>
      <UiStateProvider>
        <App />
        <SpeedInsights />
      </UiStateProvider>
    </LanguageProvider>
  </StrictMode>,
)

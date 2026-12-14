import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './App'
import { LanguageProvider } from './context/LanguageContext'
import { UiStateProvider } from './context/UiStateContext'
import { initAnalytics } from './lib/analytics'
import './index.css'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Élément #root introuvable dans le document.')
}

initAnalytics()

createRoot(rootElement).render(
  <StrictMode>
    <LanguageProvider>
      <UiStateProvider>
        <App />
      </UiStateProvider>
    </LanguageProvider>
  </StrictMode>,
)

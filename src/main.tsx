import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts.css'
import './index.css'
import App from './App.tsx'
import { initServiceWorker } from './services/pwaUpdate.ts'

initServiceWorker()

if ('serviceWorker' in navigator) {
  void navigator.serviceWorker.ready
    .then(() => {
      if (navigator.onLine) {
        return fetch(window.location.pathname || '/', { cache: 'no-cache' })
      }
      return undefined
    })
    .catch(() => {
      // Ignore offline warm-cache failure
    })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

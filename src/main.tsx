import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './fonts.css'
import './index.css'
import App from './App.tsx'

registerSW({
  immediate: true,
  onRegisterError(error) {
    console.error('Service worker registration failed:', error)
  },
})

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

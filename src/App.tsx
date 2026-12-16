import { useEffect, useState } from 'react'
import { OperatorPage } from './pages/OperatorPage'
import { ProjectorPage } from './pages/ProjectorPage'

function isProjectorRoute(): boolean {
  if (typeof window === 'undefined') return false
  const { pathname, hash, search } = window.location
  if (pathname.endsWith('/projector')) return true
  if (hash.startsWith('#/projector')) return true
  const params = new URLSearchParams(search)
  return params.get('mode') === 'projector'
}

export function App() {
  const [projectorMode, setProjectorMode] = useState<boolean>(() => isProjectorRoute())

  useEffect(() => {
    const syncRoute = () => setProjectorMode(isProjectorRoute())
    window.addEventListener('hashchange', syncRoute)
    window.addEventListener('popstate', syncRoute)
    return () => {
      window.removeEventListener('hashchange', syncRoute)
      window.removeEventListener('popstate', syncRoute)
    }
  }, [])

  return projectorMode ? <ProjectorPage /> : <OperatorPage />
}

export default App

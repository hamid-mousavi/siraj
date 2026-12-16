import { useEffect, useState } from 'react'
import { ErrorBoundary } from './components/common/ErrorBoundary'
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

  return (
    <ErrorBoundary>
      {projectorMode ? <ProjectorPage /> : <OperatorPage />}
    </ErrorBoundary>
  )
}

export default App

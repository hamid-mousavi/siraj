import { useCallback, useEffect, useRef, useState } from 'react'

const STORAGE_KEY = 'mehrab-wakelock-enabled-v1'

function loadWakeLockPreference(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function saveWakeLockPreference(enabled: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0')
  } catch {
    // Ignore storage errors
  }
}

export function isWakeLockSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    'wakeLock' in navigator &&
    typeof navigator.wakeLock?.request === 'function'
  )
}

export function useWakeLock() {
  const supported = isWakeLockSupported()
  const [enabled, setEnabled] = useState<boolean>(() => loadWakeLockPreference())
  const [active, setActive] = useState<boolean>(false)
  const sentinelRef = useRef<WakeLockSentinel | null>(null)
  const enabledRef = useRef(enabled)

  useEffect(() => {
    enabledRef.current = enabled
  }, [enabled])

  useEffect(() => {
    if (!supported) return
    let cancelled = false

    const requestLock = async () => {
      if (document.visibilityState !== 'visible') return
      const existing = sentinelRef.current
      if (existing && !existing.released) {
        setActive(true)
        return
      }
      try {
        const sentinel = await navigator.wakeLock.request('screen')
        if (cancelled || !enabledRef.current) {
          void sentinel.release().catch(() => {})
          return
        }
        sentinelRef.current = sentinel
        setActive(true)
        sentinel.addEventListener('release', () => {
          if (sentinelRef.current === sentinel) {
            sentinelRef.current = null
          }
          setActive(false)
          if (enabledRef.current && document.visibilityState === 'visible') {
            void requestLock()
          }
        })
      } catch {
        setActive(false)
      }
    }

    const releaseLock = async () => {
      const sentinel = sentinelRef.current
      sentinelRef.current = null
      if (sentinel && !sentinel.released) {
        try {
          await sentinel.release()
        } catch {
          // Ignore release failures
        }
      }
      setActive(false)
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && enabledRef.current) {
        void requestLock()
      }
    }

    if (enabled) {
      void requestLock()
    } else {
      void releaseLock()
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [supported, enabled])

  useEffect(() => {
    return () => {
      const sentinel = sentinelRef.current
      sentinelRef.current = null
      if (sentinel && !sentinel.released) {
        void sentinel.release().catch(() => {})
      }
    }
  }, [])

  const setWakeLockEnabled = useCallback((next: boolean) => {
    saveWakeLockPreference(next)
    setEnabled(next)
  }, [])

  const toggleWakeLock = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev
      saveWakeLockPreference(next)
      return next
    })
  }, [])

  return {
    supported,
    enabled,
    active,
    setEnabled: setWakeLockEnabled,
    toggle: toggleWakeLock,
  }
}

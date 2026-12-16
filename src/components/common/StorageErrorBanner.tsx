import { AlertTriangle, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  clearLastStorageError,
  getLastStorageError,
  subscribeStorageErrors,
} from '../../services/storageEvents'

export function StorageErrorBanner() {
  const [message, setMessage] = useState<string | null>(() => getLastStorageError())

  useEffect(() => {
    let timer: number | null = null
    const unsubscribe = subscribeStorageErrors((nextMessage) => {
      setMessage(nextMessage)
      if (timer) window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        setMessage(null)
        clearLastStorageError()
      }, 20000)
    })
    return () => {
      unsubscribe()
      if (timer) window.clearTimeout(timer)
    }
  }, [])

  if (!message) return null

  return (
    <div className="flex items-center justify-between gap-3 border-b border-rose-500/40 bg-rose-500/15 px-4 py-1.5 text-xs font-semibold text-rose-100">
      <div className="flex min-w-0 items-center gap-2">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-300" />
        <span className="min-w-0">{message}</span>
      </div>
      <button
        type="button"
        aria-label="بستن اعلان"
        onClick={() => {
          setMessage(null)
          clearLastStorageError()
        }}
        className="rounded-md p-1 text-rose-200/80 transition hover:bg-rose-500/20 hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

import { CheckCircle2, RefreshCw, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  applyPwaUpdate,
  dismissPwaUpdateNotice,
  getPwaUpdateState,
  subscribePwaUpdate,
  type PwaUpdateState,
} from '../../services/pwaUpdate'

export function PWAUpdateBanner() {
  const [swState, setSwState] = useState<PwaUpdateState>(() => getPwaUpdateState())

  useEffect(() => {
    const unsubscribe = subscribePwaUpdate(() => {
      setSwState(getPwaUpdateState())
    })
    return unsubscribe
  }, [])

  useEffect(() => {
    if (!swState.offlineReady || swState.needRefresh) return
    const timer = window.setTimeout(() => {
      dismissPwaUpdateNotice()
    }, 6000)
    return () => window.clearTimeout(timer)
  }, [swState.offlineReady, swState.needRefresh])

  if (swState.needRefresh) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-500/40 bg-sky-500/15 px-4 py-1.5 text-xs font-semibold text-sky-100">
        <div className="flex items-center gap-2">
          <RefreshCw className="h-3.5 w-3.5 shrink-0 text-sky-300" />
          <span>
            نسخه جدید برنامه آماده است. برای استفاده از آن، صفحه را به‌روزرسانی کنید (بهتر
            است در فاصله بین دو برنامه انجام شود).
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={applyPwaUpdate}
            className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-2.5 py-1 text-[11px] font-extrabold text-slate-950 transition hover:bg-sky-400"
          >
            <RefreshCw className="h-3 w-3" />
            <span>به‌روزرسانی</span>
          </button>
          <button
            type="button"
            aria-label="بستن اعلان"
            onClick={dismissPwaUpdateNotice}
            className="rounded-md p-1 text-sky-200/80 transition hover:bg-sky-500/20 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    )
  }

  if (swState.offlineReady) {
    return (
      <div className="flex items-center justify-between gap-2 border-b border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-200">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span>برنامه برای استفاده آفلاین آماده شد و بدون اینترنت هم کار می‌کند.</span>
        </div>
        <button
          type="button"
          aria-label="بستن اعلان"
          onClick={dismissPwaUpdateNotice}
          className="rounded-md p-1 text-emerald-200/80 transition hover:bg-emerald-500/20 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    )
  }

  return null
}

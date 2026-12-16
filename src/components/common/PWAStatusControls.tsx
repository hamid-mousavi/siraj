import { Download, Share, WifiOff, X } from 'lucide-react'
import { useState } from 'react'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'
import { usePWAInstall } from '../../hooks/usePWAInstall'

export function PWAInstallButton() {
  const { canPromptInstall, isInstalled, isIOS, triggerInstall } = usePWAInstall()
  const [showIOSGuide, setShowIOSGuide] = useState(false)

  if (isInstalled) return null
  if (!canPromptInstall && !isIOS) return null

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (canPromptInstall) {
            void triggerInstall()
          } else if (isIOS) {
            setShowIOSGuide(true)
          }
        }}
        title="نصب برنامه سراج روی دستگاه (قابل استفاده بدون اینترنت)"
        className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-xs font-bold text-amber-300 transition hover:bg-amber-500/20"
      >
        <Download className="h-3.5 w-3.5" />
        <span className="hidden xl:inline">نصب برنامه</span>
      </button>

      {showIOSGuide && (
        <div
          dir="rtl"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-white">
                نصب سراج در آیفون و آیپد
              </h3>
              <button
                type="button"
                aria-label="بستن"
                onClick={() => setShowIOSGuide(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-3 text-xs leading-relaxed text-slate-300">
              برای استفاده تمام‌صفحه و آفلاین از سامانه سراج روی دستگاه خود:
            </p>
            <ol className="space-y-2 text-xs text-slate-200">
              <li className="flex items-center gap-2 rounded-lg bg-slate-800/80 px-3 py-2">
                <Share className="h-4 w-4 shrink-0 text-amber-400" />
                <span>در پایین مرورگر Safari دکمه اشتراک‌گذاری (Share) را لمس کنید.</span>
              </li>
              <li className="rounded-lg bg-slate-800/80 px-3 py-2">
                گزینه <strong className="text-amber-300">Add to Home Screen</strong> را انتخاب و تأیید کنید.
              </li>
            </ol>
          </div>
        </div>
      )}
    </>
  )
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus()
  if (isOnline) return null

  return (
    <div className="flex items-center justify-center gap-2 border-b border-amber-500/30 bg-amber-500/15 px-4 py-1.5 text-xs font-semibold text-amber-200">
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-400" />
      <span>
        حالت آفلاین فعال است — تمام ادعیه و تنظیمات محلی شما بدون نیاز به اینترنت در دسترس هستند.
      </span>
    </div>
  )
}

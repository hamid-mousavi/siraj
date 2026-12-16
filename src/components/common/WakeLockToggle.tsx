import { Sun } from 'lucide-react'
import { useWakeLock } from '../../hooks/useWakeLock'

interface WakeLockToggleProps {
  variant?: 'header' | 'floating'
}

export function WakeLockToggle({ variant = 'header' }: WakeLockToggleProps) {
  const { supported, enabled, active, toggle } = useWakeLock()
  if (!supported) return null

  if (variant === 'floating') {
    return (
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          toggle()
        }}
        title={
          enabled
            ? 'جلوگیری از خاموش شدن نمایشگر فعال است'
            : 'جلوگیری از خاموش شدن نمایشگر'
        }
        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold backdrop-blur-md transition ${
          enabled
            ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
            : 'border-white/15 bg-slate-900/80 text-slate-200 hover:bg-slate-800'
        }`}
      >
        <Sun className="h-3.5 w-3.5" />
        <span>{enabled ? 'نمایشگر روشن' : 'روشن نگه‌داشتن نمایشگر'}</span>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={toggle}
      title={
        enabled && active
          ? 'جلوگیری از خاموش شدن نمایشگر فعال است (کلیک برای خاموش کردن)'
          : enabled
            ? 'در انتظار فعال شدن روشن نگه‌داشتن نمایشگر'
            : 'جلوگیری از خاموش شدن خودکار نمایشگر در طول مراسم'
      }
      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition ${
        enabled
          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
          : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:bg-slate-800'
      }`}
    >
      <Sun className="h-3.5 w-3.5" />
      <span className="hidden xl:inline">
        {enabled ? 'نمایشگر روشن' : 'روشن نگه‌داشتن نمایشگر'}
      </span>
    </button>
  )
}

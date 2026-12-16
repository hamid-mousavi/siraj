import { AlertTriangle } from 'lucide-react'
import { Component, type ErrorInfo, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  message: string
}

const SETTINGS_KEY = 'mehrab-operator-settings-v1'

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : String(error),
    }
  }

  componentDidCatch(error: unknown, info: ErrorInfo): void {
    console.error('Unexpected UI error:', error, info)
  }

  private handleReload = () => {
    window.location.reload()
  }

  private handleResetSettings = () => {
    try {
      localStorage.removeItem(SETTINGS_KEY)
    } catch {
      // Ignore storage access errors
    }
    window.location.reload()
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-100"
      >
        <div className="w-full max-w-md rounded-2xl border border-rose-500/40 bg-slate-900 p-6 text-center shadow-2xl">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 ring-1 ring-rose-500/40">
            <AlertTriangle className="h-6 w-6 text-rose-400" />
          </div>
          <h1 className="mb-2 text-lg font-extrabold text-white">
            خطای غیرمنتظره‌ای رخ داد
          </h1>
          <p className="mb-4 text-xs leading-6 text-slate-300">
            برنامه با خطا مواجه شد. ابتدا صفحه را دوباره بارگذاری کنید؛ اگر مشکل ادامه
            داشت، تنظیمات نمایش را بازنشانی کنید. ادعیه و رسانه‌های ذخیره‌شده حذف
            نمی‌شوند.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-sm shadow-amber-500/25 transition hover:bg-amber-400"
            >
              بارگذاری مجدد
            </button>
            <button
              type="button"
              onClick={this.handleResetSettings}
              className="rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-700"
            >
              بازنشانی تنظیمات نمایش
            </button>
          </div>
          {this.state.message && (
            <p
              dir="ltr"
              className="mt-4 truncate rounded-lg bg-slate-950/70 px-3 py-1.5 text-[10px] text-slate-500"
            >
              {this.state.message}
            </p>
          )}
        </div>
      </div>
    )
  }
}

import {
  Image as ImageIcon,
  Palette,
  RotateCcw,
  Sparkles,
  Trash2,
  Type,
  Upload,
  X,
} from 'lucide-react'
import { useRef } from 'react'
import { THEME_LIST, THEMES } from '../../data/themes'
import { usePresentationStore } from '../../store/presentationStore'
import type { BackgroundFit, ThemeId, Verse } from '../../types/dua'
import { getSlideOverrideKey } from '../../utils/slideOverrides'
import { PrayerMediaSettings } from './PrayerMediaSettings'

interface SlideOverrideModalProps {
  duaId: string
  verse: Verse | null
  verseNumber: number
  onClose: () => void
}

const ARABIC_COLOR_PRESETS = [
  '#fefce8',
  '#ffffff',
  '#fde047',
  '#fed7aa',
  '#a7f3d0',
  '#bae6fd',
]

const PERSIAN_COLOR_PRESETS = [
  '#fcd34d',
  '#f8fafc',
  '#93c5fd',
  '#a7f3d0',
  '#fca5a5',
  '#e2e8f0',
]

export function SlideOverrideModal({
  duaId,
  verse,
  verseNumber,
  onClose,
}: SlideOverrideModalProps) {
  const presentation = usePresentationStore((state) => state.presentation)
  const slideBackgrounds = usePresentationStore(
    (state) => state.mediaAssets.slideBackgrounds,
  )
  const updateSlideOverride = usePresentationStore(
    (state) => state.updateSlideOverride,
  )
  const uploadSlideBackgroundImage = usePresentationStore(
    (state) => state.uploadSlideBackgroundImage,
  )
  const removeSlideBackgroundImage = usePresentationStore(
    (state) => state.removeSlideBackgroundImage,
  )
  const resetSlideOverride = usePresentationStore(
    (state) => state.resetSlideOverride,
  )

  const fileInputRef = useRef<HTMLInputElement | null>(null)

  if (!verse) return null

  const key = getSlideOverrideKey(duaId, verse.id)
  const override = presentation.slideOverrides[key] ?? {}
  const slideBg = slideBackgrounds[key]
  const hasAnyOverride = Boolean(
    presentation.slideOverrides[key] || slideBg,
  )

  const globalTheme = THEMES[presentation.themeId] ?? THEMES['mehrab-night']
  const effectiveTheme =
    THEMES[override.themeId ?? presentation.themeId] ?? globalTheme
  const currentArabicColor =
    override.arabicColor ||
    presentation.arabicColorOverride ||
    effectiveTheme.arabicColor
  const currentPersianColor =
    override.persianColor ||
    presentation.persianColorOverride ||
    effectiveTheme.persianColor
  const currentOverlay =
    override.backgroundOverlay ?? presentation.backgroundOverlay
  const currentFit: BackgroundFit =
    override.backgroundFit ?? presentation.backgroundFit
  const currentFontMult = override.fontScaleMultiplier ?? 1

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div>
            <h3 className="text-sm font-extrabold text-white">
              شخصی‌سازی اختصاصی فراز {verseNumber}
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-400">
              تغییرات این بخش فقط روی همین اسلاید اعمال می‌شود.
            </p>
          </div>
          <button
            type="button"
            aria-label="بستن"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <PrayerMediaSettings duaId={duaId} verseId={verse.id} />
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <p className="font-arabic-quran line-clamp-2 text-base font-bold text-amber-100">
              {verse.arabic}
            </p>
            {verse.persian && (
              <p className="mt-1 line-clamp-1 text-[11px] text-slate-400">
                {verse.persian}
              </p>
            )}
          </div>

          <div>
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span>تم اختصاصی این فراز</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() =>
                  updateSlideOverride(duaId, verse.id, { themeId: undefined })
                }
                className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition ${
                  !override.themeId
                    ? 'border-amber-500 bg-amber-500/15 text-amber-200'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                }`}
              >
                پیش‌فرض عمومی
              </button>
              {THEME_LIST.map((theme) => {
                const selected = override.themeId === theme.id
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() =>
                      updateSlideOverride(duaId, verse.id, {
                        themeId: theme.id as ThemeId,
                      })
                    }
                    className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition ${
                      selected
                        ? 'border-amber-500 bg-amber-500/15 text-amber-200'
                        : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: theme.accentColor }}
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                    />
                    <span className="truncate">{theme.name}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                <ImageIcon className="h-3.5 w-3.5 text-sky-400" />
                <span>تصویر پس‌زمینه اختصاصی</span>
              </div>
              {slideBg && (
                <button
                  type="button"
                  onClick={() => void removeSlideBackgroundImage(duaId, verse.id)}
                  className="inline-flex items-center gap-1 rounded-md bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-300 hover:bg-rose-500/25"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>حذف عکس</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-sky-500/60 hover:text-sky-200"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>
                  {slideBg
                    ? 'تغییر تصویر اختصاصی این اسلاید'
                    : 'انتخاب تصویر از کامپیوتر'}
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={async (event) => {
                  const file = event.target.files?.[0]
                  if (!file) return
                  await uploadSlideBackgroundImage(duaId, verse.id, file)
                  event.target.value = ''
                }}
                className="hidden"
              />
            </div>

            {slideBg && (
              <div className="mt-2.5 space-y-2 border-t border-slate-800 pt-2.5">
                <div className="h-24 w-full overflow-hidden rounded-lg border border-slate-800 bg-black">
                  <img
                    src={slideBg}
                    alt=""
                    className={`h-full w-full ${
                      currentFit === 'contain' ? 'object-contain' : 'object-cover'
                    }`}
                  />
                </div>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-900 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() =>
                      updateSlideOverride(duaId, verse.id, {
                        backgroundFit: 'cover',
                      })
                    }
                    className={`rounded-md py-1 font-semibold transition ${
                      currentFit === 'cover'
                        ? 'bg-slate-700 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    پوشش کامل (Cover)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateSlideOverride(duaId, verse.id, {
                        backgroundFit: 'contain',
                      })
                    }
                    className={`rounded-md py-1 font-semibold transition ${
                      currentFit === 'contain'
                        ? 'bg-slate-700 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    نمایش کامل (Contain)
                  </button>
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-slate-300">تیرگی روی عکس</span>
                    <span className="text-amber-300 tabular-nums">
                      {Math.round(currentOverlay * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.9}
                    step={0.05}
                    value={currentOverlay}
                    onChange={(event) =>
                      updateSlideOverride(duaId, verse.id, {
                        backgroundOverlay: Number(event.target.value),
                      })
                    }
                    className="h-1.5 w-full cursor-pointer accent-amber-500"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
              <Palette className="h-3.5 w-3.5 text-amber-400" />
              <span>رنگ اختصاصی متن‌ها</span>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                <span className="text-slate-300">رنگ متن عربی</span>
                {override.arabicColor && (
                  <button
                    type="button"
                    onClick={() =>
                      updateSlideOverride(duaId, verse.id, {
                        arabicColor: undefined,
                      })
                    }
                    className="text-[10px] text-amber-300 hover:underline"
                  >
                    بازگشت به عمومی
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {ARABIC_COLOR_PRESETS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={color}
                    onClick={() =>
                      updateSlideOverride(duaId, verse.id, { arabicColor: color })
                    }
                    style={{ backgroundColor: color }}
                    className={`h-6 w-6 rounded-full border transition ${
                      override.arabicColor === color
                        ? 'scale-110 border-amber-400 ring-2 ring-amber-400/50'
                        : 'border-slate-600'
                    }`}
                  />
                ))}
                <input
                  type="color"
                  aria-label="انتخاب رنگ دلخواه عربی"
                  value={currentArabicColor}
                  onChange={(event) =>
                    updateSlideOverride(duaId, verse.id, {
                      arabicColor: event.target.value,
                    })
                  }
                  className="h-6 w-8 cursor-pointer rounded border border-slate-700 bg-transparent p-0"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                <span className="text-slate-300">رنگ ترجمه فارسی</span>
                {override.persianColor && (
                  <button
                    type="button"
                    onClick={() =>
                      updateSlideOverride(duaId, verse.id, {
                        persianColor: undefined,
                      })
                    }
                    className="text-[10px] text-amber-300 hover:underline"
                  >
                    بازگشت به عمومی
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {PERSIAN_COLOR_PRESETS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={color}
                    onClick={() =>
                      updateSlideOverride(duaId, verse.id, { persianColor: color })
                    }
                    style={{ backgroundColor: color }}
                    className={`h-6 w-6 rounded-full border transition ${
                      override.persianColor === color
                        ? 'scale-110 border-amber-400 ring-2 ring-amber-400/50'
                        : 'border-slate-600'
                    }`}
                  />
                ))}
                <input
                  type="color"
                  aria-label="انتخاب رنگ دلخواه فارسی"
                  value={currentPersianColor}
                  onChange={(event) =>
                    updateSlideOverride(duaId, verse.id, {
                      persianColor: event.target.value,
                    })
                  }
                  className="h-6 w-8 cursor-pointer rounded border border-slate-700 bg-transparent p-0"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <div className="mb-1 flex items-center justify-between text-xs font-bold text-slate-200">
              <span className="flex items-center gap-1.5">
                <Type className="h-3.5 w-3.5 text-emerald-400" />
                <span>تنظیم اندازه فونت این فراز</span>
              </span>
              <span className="text-emerald-300 tabular-nums">
                {Math.round(currentFontMult * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.7}
              max={1.4}
              step={0.05}
              value={currentFontMult}
              onChange={(event) =>
                updateSlideOverride(duaId, verse.id, {
                  fontScaleMultiplier: Number(event.target.value),
                })
              }
              className="h-1.5 w-full cursor-pointer accent-emerald-400"
            />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/60 px-5 py-3">
          {hasAnyOverride ? (
            <button
              type="button"
              onClick={() => void resetSlideOverride(duaId, verse.id)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-300 transition hover:bg-rose-500/20"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>بازنشانی ظاهر فراز</span>
            </button>
          ) : (
            <span className="text-[11px] text-slate-500">
              در حال استفاده از تنظیمات عمومی
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-amber-500 px-4 py-1.5 text-xs font-extrabold text-slate-950 transition hover:bg-amber-400"
          >
            تأیید و بستن
          </button>
        </div>
      </div>
    </div>
  )
}

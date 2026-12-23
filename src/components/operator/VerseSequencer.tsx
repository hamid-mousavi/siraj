import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Frame,
  Heading,
  Languages,
  ListPlus,
  ListStart,
  Minus,
  Palette,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { THEME_LIST } from '../../data/themes'
import { usePresentationStore } from '../../store/presentationStore'
import type { Dua, Verse } from '../../types/dua'
import { normalizeDigits, normalizeSearchText } from '../../utils/textNormalize'
import { getSlideOverrideKey } from '../../utils/slideOverrides'
import { SlideOverrideModal } from './SlideOverrideModal'
import { PrayerMediaSettings } from './PrayerMediaSettings'

interface VerseSequencerProps {
  searchInputRef?: React.RefObject<HTMLInputElement | null>
  onEditDua?: (dua: Dua) => void
  onDuplicateDua?: (dua: Dua) => void
}

export function VerseSequencer({
  searchInputRef,
  onEditDua,
  onDuplicateDua,
}: VerseSequencerProps) {
  const duas = usePresentationStore((state) => state.duas)
  const presentation = usePresentationStore((state) => state.presentation)
  const customFonts = usePresentationStore((state) => state.mediaAssets.customFonts)
  const loadingDuaId = usePresentationStore((state) => state.loadingDuaId)
  const setVerseIndex = usePresentationStore((state) => state.setVerseIndex)
  const nextSlide = usePresentationStore((state) => state.nextSlide)
  const prevSlide = usePresentationStore((state) => state.prevSlide)
  const setVersesPerSlide = usePresentationStore((state) => state.setVersesPerSlide)
  const toggleTranslation = usePresentationStore((state) => state.toggleTranslation)
  const toggleFrame = usePresentationStore((state) => state.toggleFrame)
  const toggleHeaderMeta = usePresentationStore((state) => state.toggleHeaderMeta)
  const increaseFontScale = usePresentationStore((state) => state.increaseFontScale)
  const decreaseFontScale = usePresentationStore((state) => state.decreaseFontScale)
  const resetFontScale = usePresentationStore((state) => state.resetFontScale)
  const setArabicFont = usePresentationStore((state) => state.setArabicFont)
  const setThemeId = usePresentationStore((state) => state.setThemeId)
  const addToPlaylist = usePresentationStore((state) => state.addToPlaylist)

  const [jumpInput, setJumpInput] = useState('')
  const [verseSearch, setVerseSearch] = useState({ duaId: '', query: '' })
  const [queuedMode, setQueuedMode] = useState<'whole' | 'from-here' | null>(null)
  const [appearanceOpen, setAppearanceOpen] = useState(false)
  const [overrideTarget, setOverrideTarget] = useState<{
    verse: Verse
    verseNumber: number
  } | null>(null)
  const activeItemRef = useRef<HTMLDivElement | null>(null)
  const appearanceRef = useRef<HTMLDivElement | null>(null)
  const queueTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (queueTimerRef.current) window.clearTimeout(queueTimerRef.current)
    }
  }, [])

  const activeDua = duas.find((item) => item.id === presentation.duaId) ?? null
  const isLoadingActiveDua = Boolean(activeDua && loadingDuaId === activeDua.id)
  const totalVerses = activeDua?.verses.length ?? 0
  const activeStart = presentation.verseIndex
  const activeEnd = presentation.verseIndex + presentation.versesPerSlide - 1
  const nextStart = presentation.verseIndex + presentation.versesPerSlide

  const verseQuery = verseSearch.duaId === presentation.duaId ? verseSearch.query : ''
  const setVerseQuery = (nextQuery: string) => {
    setVerseSearch({ duaId: presentation.duaId, query: nextQuery })
  }

  const indexedVerses = useMemo(() => {
    if (!activeDua) return []
    const normalizedQuery = normalizeSearchText(verseQuery)
    return activeDua.verses
      .map((verse, idx) => ({ verse, idx }))
      .filter(({ verse }) => {
        if (!normalizedQuery) return true
        return (
          normalizeSearchText(verse.arabic).includes(normalizedQuery) ||
          (verse.persian ? normalizeSearchText(verse.persian).includes(normalizedQuery) : false) ||
          (verse.cue ? normalizeSearchText(verse.cue).includes(normalizedQuery) : false)
        )
      })
  }, [activeDua, verseQuery])

  useEffect(() => {
    activeItemRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    })
  }, [presentation.verseIndex, presentation.duaId])

  const handleQueueDua = (mode: 'whole' | 'from-here') => {
    if (!activeDua) return
    addToPlaylist(activeDua.id, mode === 'from-here' ? activeStart : undefined)
    setQueuedMode(mode)
    if (queueTimerRef.current) window.clearTimeout(queueTimerRef.current)
    queueTimerRef.current = window.setTimeout(() => setQueuedMode(null), 1800)
  }

  const queueButtonClass = (mode: 'whole' | 'from-here') =>
    `inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
      queuedMode === mode
        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
        : 'border-slate-700 bg-slate-800/70 text-slate-300 hover:border-emerald-500/50 hover:text-emerald-200'
    }`

  useEffect(() => {
    if (!appearanceOpen) return
    const handlePointerDown = (event: MouseEvent) => {
      if (
        appearanceRef.current &&
        !appearanceRef.current.contains(event.target as Node)
      ) {
        setAppearanceOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAppearanceOpen(false)
      }
    }
    window.addEventListener('mousedown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('mousedown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [appearanceOpen])

  const handleJump = (event: React.FormEvent) => {
    event.preventDefault()
    const parsed = Number.parseInt(normalizeDigits(jumpInput), 10)
    if (Number.isNaN(parsed) || parsed < 1) return
    setVerseIndex(parsed - 1)
    setJumpInput('')
  }

  const activeTheme =
    THEME_LIST.find((theme) => theme.id === presentation.themeId) ?? THEME_LIST[0]

  return (
    <section className="flex h-full min-w-0 flex-col bg-slate-950/60">
      <div className="flex flex-col gap-2.5 border-b border-slate-800/90 bg-slate-900/60 px-3 py-3">
        {activeDua && <details className="order-last rounded-lg border border-slate-800 px-2.5 py-1.5"><summary className="cursor-pointer text-xs font-semibold text-slate-400">صوت و ویدئوی پس‌زمینه کل دعا</summary><div className="mt-2"><PrayerMediaSettings duaId={activeDua.id} /></div></details>}
        <div className="flex flex-col gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-base font-extrabold text-white sm:text-lg">
                  {activeDua?.title ?? 'دعایی انتخاب نشده'}
                </h2>
                {totalVerses > 0 && (
                  <span className="shrink-0 rounded-md bg-slate-800 px-2 py-0.5 text-xs font-semibold text-slate-300 tabular-nums">
                    {activeStart + 1} / {totalVerses}
                  </span>
                )}
              </div>
              {activeDua?.subtitle && (
                <p className="truncate text-[11px] text-slate-400">{activeDua.subtitle}</p>
              )}
            </div>
          </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
            {activeDua && (
              <>
                {activeDua.isCustom ? (
                  onEditDua && (
                    <button
                      type="button"
                      title="ویرایش متن"
                      onClick={() => onEditDua(activeDua)}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[11px] font-semibold text-amber-300 transition hover:bg-amber-500/20"
                    >
                      <Pencil className="h-3 w-3" />
                    <span>ویرایش</span>
                    </button>
                  )
                ) : (
                  onDuplicateDua && (
                    <button
                      type="button"
                      onClick={() => onDuplicateDua(activeDua)}
                      title="ساخت نسخه سفارشی قابل ویرایش"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/70 px-2 py-1 text-[11px] font-medium text-slate-300 transition hover:border-sky-500/50 hover:text-sky-200"
                    >
                      <Copy className="h-3 w-3" />
                      <span>شخصی‌سازی</span>
                    </button>
                  )
                )}
                {activeStart > 0 && (
                  <button
                    type="button"
                    onClick={() => handleQueueDua('from-here')}
                    title={`افزودن به صف مراسم از فراز ${activeStart + 1}`}
                    aria-label={`افزودن به صف مراسم از فراز ${activeStart + 1}`}
                    className={queueButtonClass('from-here')}
                  >
                    {queuedMode === 'from-here' ? (
                      <>
                        <Check className="h-3 w-3" />
                        <span className="hidden sm:inline">
                          از فراز {activeStart + 1} اضافه شد
                        </span>
                      </>
                    ) : (
                      <>
                        <ListPlus className="h-3 w-3" />
                        <span className="hidden sm:inline">
                          از فراز {activeStart + 1}
                        </span>
                      </>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleQueueDua('whole')}
                  title="افزودن کل دعا (از فراز اول) به صف مراسم"
                  aria-label="افزودن کل دعا به صف مراسم"
                  className={queueButtonClass('whole')}
                >
                  {queuedMode === 'whole' ? (
                    <>
                      <Check className="h-3 w-3" />
                      <span className="hidden sm:inline">کل دعا اضافه شد</span>
                    </>
                  ) : (
                    <>
                      <ListStart className="h-3 w-3" />
                      <span className="hidden sm:inline">کل دعا به صف</span>
                    </>
                  )}
                </button>
              </>
            )}

            <div
              title="تعداد فراز در هر اسلاید"
              className="flex items-center rounded-lg border border-slate-700/80 bg-slate-950/70 p-0.5 text-[11px]"
            >
              <span className="px-1.5 text-xs text-slate-400">
                فراز:
              </span>
              {([1, 2, 3] as const).map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setVersesPerSlide(count)}
                  className={`rounded-md px-2 py-0.5 font-bold transition ${
                    presentation.versesPerSlide === count
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>

            <div ref={appearanceRef} className="relative">
              <button
                type="button"
                onClick={() => setAppearanceOpen((prev) => !prev)}
                aria-expanded={appearanceOpen}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  appearanceOpen
                    ? 'border-amber-500 bg-amber-500/15 text-amber-200'
                    : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-slate-600 hover:bg-slate-800'
                }`}
              >
                <span
                  style={{ backgroundColor: activeTheme.accentColor }}
                  className="h-2 w-2 rounded-full"
                />
                <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
                <span>ظاهر سریع</span>
                <span className="rounded bg-slate-950/80 px-1 text-[10px] text-slate-400 tabular-nums">
                  {Math.round(presentation.fontScale * 100)}%
                </span>
              </button>

              {appearanceOpen && (
                <div className="absolute left-0 top-full z-40 mt-2 w-72 space-y-3 rounded-2xl border border-slate-700/90 bg-slate-900/95 p-3 shadow-2xl backdrop-blur-md">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-bold text-slate-200">
                      تنظیم سریع نمایش
                    </span>
                    <button
                      type="button"
                      onClick={() => setAppearanceOpen(false)}
                      className="rounded-md p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
                      <span>اندازه قلم عربی</span>
                      <span className="text-amber-300 tabular-nums">
                        {Math.round(presentation.fontScale * 100)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 p-1">
                      <button
                        type="button"
                        title="کوچک کردن فونت (-)"
                        onClick={decreaseFontScale}
                        className="rounded-md px-2.5 py-1 text-slate-300 hover:bg-slate-800 hover:text-white"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="بازنشانی اندازه فونت"
                        onClick={resetFontScale}
                        className="flex items-center gap-1 px-2 text-xs font-semibold text-slate-200 hover:text-amber-300"
                      >
                        <span>بازنشانی</span>
                        <RotateCcw className="h-3 w-3 opacity-75" />
                      </button>
                      <button
                        type="button"
                        title="بزرگ کردن فونت (+)"
                        onClick={increaseFontScale}
                        className="rounded-md px-2.5 py-1 text-slate-300 hover:bg-slate-800 hover:text-white"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1">
                    <button
                      type="button"
                      onClick={toggleTranslation}
                      className={`inline-flex flex-col items-center gap-1 rounded-lg border px-1.5 py-1.5 text-[10px] font-semibold transition ${
                        presentation.showTranslation
                          ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                          : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Languages className="h-3.5 w-3.5" />
                      <span>ترجمه</span>
                    </button>

                    <button
                      type="button"
                      onClick={toggleFrame}
                      className={`inline-flex flex-col items-center gap-1 rounded-lg border px-1.5 py-1.5 text-[10px] font-semibold transition ${
                        presentation.showFrame
                          ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                          : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Frame className="h-3.5 w-3.5" />
                      <span>کادر تذهیب</span>
                    </button>

                    <button
                      type="button"
                      onClick={toggleHeaderMeta}
                      className={`inline-flex flex-col items-center gap-1 rounded-lg border px-1.5 py-1.5 text-[10px] font-semibold transition ${
                        presentation.showHeaderMeta
                          ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                          : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Heading className="h-3.5 w-3.5" />
                      <span>عنوان بالا</span>
                    </button>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">
                      فونت متن دعا
                    </label>
                    <select
                      aria-label="انتخاب فونت متن"
                      value={presentation.arabicFont}
                      onChange={(event) => setArabicFont(event.target.value)}
                      className="w-full rounded-lg border border-slate-700/80 bg-slate-950/90 px-2.5 py-1.5 text-xs font-medium text-slate-200 focus:border-amber-500 focus:outline-none"
                    >
                      <option value="scheherazade">قلم قرآنی (شهرزاد)</option>
                      <option value="amiri">قلم نسخ امیری</option>
                      <option value="noto-naskh">قلم نوتو نسخ عربی</option>
                      <option value="vazirmatn">قلم وزیرمتن</option>
                      {customFonts.map((font) => (
                        <option key={font.id} value={font.fontFamily}>
                          سفارشی: {font.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11px] text-slate-400">
                      تم رنگ صفحه پروژکتور
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {THEME_LIST.map((theme) => {
                        const selected = presentation.themeId === theme.id
                        return (
                          <button
                            key={theme.id}
                            type="button"
                            onClick={() => setThemeId(theme.id)}
                            style={{
                              backgroundColor: theme.swatch,
                              borderColor: selected
                                ? theme.accentColor
                                : 'rgba(148,163,184,0.35)',
                            }}
                            className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[10px] font-semibold text-slate-200 transition ${
                              selected
                                ? 'ring-2 ring-amber-400/60'
                                : 'opacity-80 hover:opacity-100'
                            }`}
                          >
                            <span
                              style={{ backgroundColor: theme.accentColor }}
                              className="h-2 w-2 rounded-full"
                            />
                            <span>{theme.name}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            ref={searchInputRef}
            type="text"
            value={verseQuery}
            onChange={(event) => setVerseQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setVerseQuery('')
                event.currentTarget.blur()
              }
            }}
            placeholder="جستجوی فوری در فرازهای این دعا (بدون نیاز به اعراب — کلید /)"
            className="w-full rounded-lg border border-slate-700/80 bg-slate-950/80 py-1.5 pr-8 pl-20 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500/60 focus:outline-none"
          />
          {verseQuery && (
            <div className="absolute top-1/2 left-2 flex -translate-y-1/2 items-center gap-1.5">
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-amber-300 tabular-nums">
                {indexedVerses.length} مورد
              </span>
              <button
                type="button"
                aria-label="پاک کردن جستجو"
                onClick={() => setVerseQuery('')}
                className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {isLoadingActiveDua && (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            در حال بارگذاری متن کامل دعا...
          </div>
        )}
        {!activeDua ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            از ستون کتابخانه یک دعا را انتخاب کنید.
          </div>
        ) : indexedVerses.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-slate-500">
            <span>فرازی مطابق با «{verseQuery}» پیدا نشد.</span>
            <button
              type="button"
              onClick={() => setVerseQuery('')}
              className="rounded-lg bg-slate-800 px-3 py-1 text-xs text-amber-300 hover:bg-slate-700"
            >
              نمایش همه فرازها
            </button>
          </div>
        ) : (
          indexedVerses.map(({ verse, idx }) => {
            const isActive = idx >= activeStart && idx <= activeEnd
            const isNext =
              idx >= nextStart && idx < nextStart + presentation.versesPerSlide
            const overrideKey = getSlideOverrideKey(activeDua.id, verse.id)
            const hasOverride = Boolean(presentation.slideOverrides?.[overrideKey])
            return (
              <div
                key={verse.id}
                ref={idx === activeStart ? activeItemRef : null}
                role="button"
                tabIndex={0}
                onClick={() => setVerseIndex(idx)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    setVerseIndex(idx)
                  }
                }}
                className={`w-full cursor-pointer rounded-xl border p-3.5 text-right transition focus-visible:outline-2 focus-visible:outline-amber-400 sm:p-4 ${
                  isActive
                    ? 'border-amber-500 border-s-4 bg-amber-500/12 shadow-md shadow-amber-950/30'
                    : isNext
                      ? 'border-sky-500/50 border-s-4 bg-sky-500/5 hover:border-sky-400/60 hover:bg-slate-900'
                      : 'border-slate-800/80 bg-slate-900/45 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex h-6 min-w-6 items-center justify-center rounded-md px-1.5 text-xs font-bold tabular-nums ${
                        isActive
                          ? 'bg-amber-500 text-slate-950'
                          : isNext
                            ? 'bg-sky-500/20 text-sky-300'
                            : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    {isActive && (
                      <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-bold text-amber-200">
                        {presentation.displayMode === 'live' ? 'روی پرده' : 'فراز انتخاب‌شده'}
                      </span>
                    )}
                    {!isActive && isNext && (
                      <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-xs font-semibold text-sky-300">
                        اسلاید بعدی
                      </span>
                    )}
                    {hasOverride && (
                      <span className="rounded-full border border-purple-500/40 bg-purple-500/15 px-2 py-0.5 text-[10px] font-semibold text-purple-200">
                        شخصی‌سازی‌شده
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {verse.cue && (
                      <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-200">
                        {verse.cue}
                      </span>
                    )}
                    <button
                      type="button"
                      title="تنظیم تم، پس‌زمینه و رنگ اختصاصی برای این فراز"
                      onClick={(event) => {
                        event.stopPropagation()
                        setOverrideTarget({ verse, verseNumber: idx + 1 })
                      }}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold transition ${
                        hasOverride
                          ? 'border-purple-400/50 bg-purple-500/20 text-purple-200'
                          : 'border-slate-700/80 bg-slate-800/80 text-slate-400 hover:border-amber-500/50 hover:text-amber-200'
                      }`}
                    >
                      <Palette className="h-3 w-3" />
                      <span className="hidden sm:inline">طراحی اسلاید</span>
                    </button>
                  </div>
                </div>

                {activeDua.layoutMode === 'couplet' && verse.arabic.includes('//') ? (
                  <div className="grid gap-1.5 sm:grid-cols-2 sm:gap-4">
                    {verse.arabic
                      .split(/\s*\/\/\s*/)
                      .filter(Boolean)
                      .map((part, pIdx) => (
                        <p
                          key={pIdx}
                          className="font-arabic-quran whitespace-pre-line text-lg leading-relaxed font-bold text-slate-50"
                        >
                          {part}
                        </p>
                      ))}
                  </div>
                ) : (
                  <p className="font-arabic-quran whitespace-pre-line text-xl leading-relaxed font-bold text-slate-50">
                    {verse.arabic}
                  </p>
                )}
                {verse.persian && (
                  <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-300">
                    {verse.persian}
                  </p>
                )}
              </div>
            )
          })
        )}
      </div>

      <div className="border-t border-slate-800/90 bg-slate-900/90 px-3 py-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <button
              type="button"
              disabled={presentation.verseIndex <= 0}
              onClick={prevSlide}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-bold text-slate-100 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
            >
              <ChevronRight className="h-4 w-4" />
              <span>فراز قبلی</span>
              <kbd dir="ltr" className="hidden rounded bg-slate-700 px-1.5 py-0.5 text-[10px] font-medium text-slate-300 sm:inline">PgUp</kbd>
            </button>
            <button
              type="button"
              disabled={nextStart >= totalVerses}
              onClick={nextSlide}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-sm shadow-amber-500/20 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
            >
              <span>فراز بعدی</span>
              <kbd dir="ltr" className="hidden rounded bg-slate-950/15 px-1.5 py-0.5 text-[10px] font-medium sm:inline">Space</kbd>
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleJump} className="hidden items-center gap-1.5 sm:flex">
            <label htmlFor="jump-verse" className="text-[11px] text-slate-400">
              پرش:
            </label>
            <input
              id="jump-verse"
              type="number"
              min={1}
              max={Math.max(1, totalVerses)}
              value={jumpInput}
              onChange={(event) => setJumpInput(event.target.value)}
              placeholder={`۱ تا ${totalVerses}`}
              className="w-18 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-center text-xs text-slate-100 tabular-nums placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              برو
            </button>
          </form>

          <div className="hidden items-center gap-2 text-[11px] text-slate-500 2xl:flex">
            <span>میانبرها:</span>
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-300">Space</kbd>
            <span>بعدی</span>
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-300">B</kbd>
            <span>سیاه</span>
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-300">L</kbd>
            <span>انتظار</span>
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-300">T</kbd>
            <span>ترجمه</span>
          </div>
        </div>
      </div>

      {activeDua && (
        <SlideOverrideModal
          duaId={activeDua.id}
          verse={overrideTarget?.verse ?? null}
          verseNumber={overrideTarget?.verseNumber ?? 1}
          onClose={() => setOverrideTarget(null)}
        />
      )}
    </section>
  )
}

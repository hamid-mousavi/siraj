import { OCCASION_PRESETS } from '../../data/occasionPresets'
import {
  Bookmark,
  Check,
  ChevronDown,
  Clock,
  Image as ImageIcon,
  Layers,
  Maximize,
  Maximize2,
  Megaphone,
  Monitor,
  Music,
  Palette,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Save,
  Sparkles,
  Timer,
  Trash2,
  Type,
  Upload,
  Volume2,
  VolumeX,
  Wand2,
  X,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { ConfirmDialog } from '../common/ConfirmDialog'
import { DEFAULT_MOKEB_LOGO_URL } from '../../data/brandAssets'
import { THEMES } from '../../data/themes'
import { STANDBY_BG_BLOB_KEY } from '../../services/assetsDatabase'
import { usePresentationStore } from '../../store/presentationStore'
import type {
  AnimationSpeed,
  BuiltinFontId,
  LogoPosition,
  SlideTransitionEffect,
  StandbyLayoutStyle,
  TextShadowIntensity,
} from '../../types/dua'
import { ProjectorCanvas } from '../projector/ProjectorCanvas'

type PanelTab = 'display' | 'typography' | 'media' | 'presets'

const TICKER_PRESETS = [
  'لطفاً تلفن همراه خود را در حالت سکوت قرار دهید  ✦  التماس دعا',
  'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَآلِ مُحَمَّدٍ وَعَجِّلْ فَرَجَهُمْ',
  'مراسم هفته آینده پنج‌شنبه ساعت ۲۰ برگزار خواهد شد',
]

const BUILTIN_FONTS: Array<{ id: BuiltinFontId; label: string; sampleClass: string }> = [
  { id: 'scheherazade', label: 'شهرزاد (قرآنی)', sampleClass: 'font-arabic-quran' },
  { id: 'amiri', label: 'امیری (نسخ)', sampleClass: 'font-arabic-naskh' },
  { id: 'noto-naskh', label: 'نوتو نسخ عربی', sampleClass: 'font-arabic-noto' },
  { id: 'vazirmatn', label: 'وزیرمتن', sampleClass: 'font-persian' },
]

const LOGO_POSITIONS: Array<{ id: LogoPosition; label: string }> = [
  { id: 'top-right', label: 'بالا راست' },
  { id: 'top-center', label: 'بالا وسط' },
  { id: 'top-left', label: 'بالا چپ' },
  { id: 'bottom-right', label: 'پایین راست' },
  { id: 'bottom-center', label: 'پایین وسط' },
  { id: 'bottom-left', label: 'پایین چپ' },
]

const ARABIC_COLOR_SWATCHES = [
  '#fefce8',
  '#ffffff',
  '#fde047',
  '#fed7aa',
  '#a7f3d0',
  '#bae6fd',
]

const PERSIAN_COLOR_SWATCHES = [
  '#fcd34d',
  '#f8fafc',
  '#93c5fd',
  '#a7f3d0',
  '#fca5a5',
  '#e2e8f0',
]

const SLIDE_ANIMATIONS: Array<{ id: SlideTransitionEffect; label: string }> = [
  { id: 'slide-up', label: 'حرکت عمودی' },
  { id: 'fade', label: 'محو نرم' },
  { id: 'zoom', label: 'بزرگ‌نمایی' },
  { id: 'stagger', label: 'پله‌ای متن' },
  { id: 'none', label: 'بدون افکت' },
]

const ANIMATION_SPEEDS: Array<{ id: AnimationSpeed; label: string }> = [
  { id: 'fast', label: 'سریع' },
  { id: 'normal', label: 'معمولی' },
  { id: 'slow', label: 'آرام' },
]

const TEXT_SHADOW_LEVELS: Array<{ id: TextShadowIntensity; label: string }> = [
  { id: 'none', label: 'بدون سایه' },
  { id: 'soft', label: 'ملایم' },
  { id: 'strong', label: 'پررنگ' },
]

export function PreviewPanel() {
  const duas = usePresentationStore((state) => state.duas)
  const presentation = usePresentationStore((state) => state.presentation)
  const mediaAssets = usePresentationStore((state) => state.mediaAssets)

  const setTickerEnabled = usePresentationStore((state) => state.setTickerEnabled)
  const setTickerText = usePresentationStore((state) => state.setTickerText)
  const setStandbyTitle = usePresentationStore((state) => state.setStandbyTitle)
  const setStandbySubtitle = usePresentationStore((state) => state.setStandbySubtitle)
  const setStandbyShowClock = usePresentationStore((state) => state.setStandbyShowClock)
  const setStandbyCountdownMinutes = usePresentationStore(
    (state) => state.setStandbyCountdownMinutes,
  )
  const setStandbyCountdownTargetTime = usePresentationStore(
    (state) => state.setStandbyCountdownTargetTime,
  )
  const setStandbyCountdownLabel = usePresentationStore(
    (state) => state.setStandbyCountdownLabel,
  )
  const setStandbyLayout = usePresentationStore((state) => state.setStandbyLayout)
  const uploadStandbyBackgroundMedia = usePresentationStore(
    (state) => state.uploadStandbyBackgroundMedia,
  )
  const removeStandbyBackgroundMedia = usePresentationStore(
    (state) => state.removeStandbyBackgroundMedia,
  )
  const setStandbyMediaBgPlaying = usePresentationStore((state) => state.setStandbyMediaBgPlaying)
  const setStandbyMediaBgFit = usePresentationStore((state) => state.setStandbyMediaBgFit)
  const setStandbyMediaBgOverlay = usePresentationStore(
    (state) => state.setStandbyMediaBgOverlay,
  )
  const setStandbyMediaBgLoop = usePresentationStore(
    (state) => state.setStandbyMediaBgLoop,
  )
  const setStandbyMediaBgMuted = usePresentationStore(
    (state) => state.setStandbyMediaBgMuted,
  )
  const uploadStandbyAudio = usePresentationStore((state) => state.uploadStandbyAudio)
  const removeStandbyAudio = usePresentationStore((state) => state.removeStandbyAudio)
  const setStandbyAudioPlaying = usePresentationStore(
    (state) => state.setStandbyAudioPlaying,
  )
  const setStandbyAudioLoop = usePresentationStore((state) => state.setStandbyAudioLoop)
  const setStandbyAudioVolume = usePresentationStore(
    (state) => state.setStandbyAudioVolume,
  )
  const setSafeMargin = usePresentationStore((state) => state.setSafeMargin)
  const projectorConnected = usePresentationStore((state) => state.projectorConnected)

  const setFontScale = usePresentationStore((state) => state.setFontScale)
  const setPersianFontScale = usePresentationStore((state) => state.setPersianFontScale)
  const setArabicLineHeight = usePresentationStore((state) => state.setArabicLineHeight)
  const setPersianLineHeight = usePresentationStore((state) => state.setPersianLineHeight)
  const resetTypography = usePresentationStore((state) => state.resetTypography)
  const setArabicFont = usePresentationStore((state) => state.setArabicFont)
  const setArabicColorOverride = usePresentationStore(
    (state) => state.setArabicColorOverride,
  )
  const setPersianColorOverride = usePresentationStore(
    (state) => state.setPersianColorOverride,
  )
  const setTextShadow = usePresentationStore((state) => state.setTextShadow)
  const setSlideAnimation = usePresentationStore((state) => state.setSlideAnimation)
  const setAnimationSpeed = usePresentationStore((state) => state.setAnimationSpeed)
  const uploadCustomFont = usePresentationStore((state) => state.uploadCustomFont)
  const removeCustomFont = usePresentationStore((state) => state.removeCustomFont)

  const setBackgroundEnabled = usePresentationStore((state) => state.setBackgroundEnabled)
  const setBackgroundOverlay = usePresentationStore((state) => state.setBackgroundOverlay)
  const setBackgroundBlur = usePresentationStore((state) => state.setBackgroundBlur)
  const setBackgroundFit = usePresentationStore((state) => state.setBackgroundFit)
  const uploadBackgroundImage = usePresentationStore((state) => state.uploadBackgroundImage)
  const removeBackgroundImage = usePresentationStore((state) => state.removeBackgroundImage)

  const setLogoEnabled = usePresentationStore((state) => state.setLogoEnabled)
  const setLogoPosition = usePresentationStore((state) => state.setLogoPosition)
  const setLogoVisibility = usePresentationStore((state) => state.setLogoVisibility)
  const setLogoSize = usePresentationStore((state) => state.setLogoSize)
  const setLogoOpacity = usePresentationStore((state) => state.setLogoOpacity)
  const uploadLogoImage = usePresentationStore((state) => state.uploadLogoImage)
  const removeLogoImage = usePresentationStore((state) => state.removeLogoImage)

  const presets = usePresentationStore((state) => state.presets)
  const applyAlaviPreset = usePresentationStore((state) => state.applyAlaviPreset)
  const applyOccasionPreset = usePresentationStore((state) => state.applyOccasionPreset)
  const saveCurrentAsPreset = usePresentationStore((state) => state.saveCurrentAsPreset)
  const applyPreset = usePresentationStore((state) => state.applyPreset)
  const deletePreset = usePresentationStore((state) => state.deletePreset)

  const autoAdvanceEnabled = usePresentationStore((state) => state.autoAdvanceEnabled)
  const autoAdvanceIntervalSec = usePresentationStore(
    (state) => state.autoAdvanceIntervalSec,
  )
  const autoAdvanceLoop = usePresentationStore((state) => state.autoAdvanceLoop)
  const setAutoAdvanceEnabled = usePresentationStore(
    (state) => state.setAutoAdvanceEnabled,
  )
  const setAutoAdvanceIntervalSec = usePresentationStore(
    (state) => state.setAutoAdvanceIntervalSec,
  )
  const setAutoAdvanceLoop = usePresentationStore((state) => state.setAutoAdvanceLoop)

  const [activeTab, setActiveTab] = useState<PanelTab>('display')
  const [showNextPreview, setShowNextPreview] = useState(false)
  const [expandedModalOpen, setExpandedModalOpen] = useState(false)
  const [fontFeedback, setFontFeedback] = useState<string | null>(null)
  const [targetTimeInput, setTargetTimeInput] = useState('20:30')
  const [presetNameInput, setPresetNameInput] = useState('')
  const [presetFeedback, setPresetFeedback] = useState<string | null>(null)
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null)
  const [pendingDeletePreset, setPendingDeletePreset] = useState<{
    id: string
    name: string
  } | null>(null)

  const bgInputRef = useRef<HTMLInputElement | null>(null)
  const logoInputRef = useRef<HTMLInputElement | null>(null)
  const fontInputRef = useRef<HTMLInputElement | null>(null)
  const standbyBgInputRef = useRef<HTMLInputElement | null>(null)
  const standbyAudioInputRef = useRef<HTMLInputElement | null>(null)

  const activeDua = duas.find((item) => item.id === presentation.duaId) ?? null
  const nextIndex = presentation.verseIndex + presentation.versesPerSlide
  const nextVerse = activeDua?.verses[nextIndex] ?? null
  const hasNextSlide = Boolean(activeDua && nextIndex < activeDua.verses.length)

  const modeBadge =
    presentation.displayMode === 'blackout'
      ? { label: 'صفحه سیاه (Blackout)', classes: 'bg-rose-500/20 text-rose-300 border-rose-500/40' }
      : presentation.displayMode === 'quiz'
        ? { label: 'مسابقه', classes: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' }
      : presentation.displayMode === 'standby'
        ? { label: 'حالت انتظار / لوگو', classes: 'bg-sky-500/20 text-sky-300 border-sky-500/40' }
        : presentation.displayMode === 'media'
          ? { label: 'پخش رسانه روی پرده', classes: 'bg-purple-500/20 text-purple-300 border-purple-500/40' }
          : { label: 'پخش زنده', classes: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' }

  const handleFontUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const loaded = await uploadCustomFont(file)
    event.target.value = ''
    if (loaded) {
      setFontFeedback(`فونت «${loaded.name}» اضافه و فعال شد.`)
    } else {
      setFontFeedback('فایل فونت معتبر نبود.')
    }
    window.setTimeout(() => setFontFeedback(null), 3500)
  }

  const handleBackgroundUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    await uploadBackgroundImage(file)
    event.target.value = ''
  }

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    await uploadLogoImage(file)
    event.target.value = ''
  }

  const settingsTabBar = (
    <div className="flex items-center gap-1.5">
      <div className="grid flex-1 grid-cols-4 gap-1 rounded-xl border border-slate-800 bg-slate-950/75 p-1">
        <button
          type="button"
          onClick={() => setActiveTab('display')}
          aria-pressed={activeTab === 'display'}
          className={`flex min-h-10 flex-col items-center justify-center gap-0.5 rounded-lg py-1 text-xs font-bold transition ${
            activeTab === 'display'
              ? 'bg-amber-500 text-slate-950'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Monitor className="h-4 w-4" />
          <span>نمایش</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('typography')}
          aria-pressed={activeTab === 'typography'}
          className={`flex min-h-10 flex-col items-center justify-center gap-0.5 rounded-lg py-1 text-xs font-bold transition ${
            activeTab === 'typography'
              ? 'bg-amber-500 text-slate-950'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Type className="h-3 w-3" />
          <span>فونت</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('media')}
          aria-pressed={activeTab === 'media'}
          className={`flex min-h-10 flex-col items-center justify-center gap-0.5 rounded-lg py-1 text-xs font-bold transition ${
            activeTab === 'media'
              ? 'bg-amber-500 text-slate-950'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ImageIcon className="h-3 w-3" />
          <span>رسانه</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('presets')}
          aria-pressed={activeTab === 'presets'}
          className={`relative flex min-h-10 flex-col items-center justify-center gap-0.5 rounded-lg py-1 text-xs font-bold transition ${
            activeTab === 'presets'
              ? 'bg-amber-500 text-slate-950'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Bookmark className="h-3 w-3" />
          <span>پروفایل</span>
          {autoAdvanceEnabled && (
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          )}
        </button>
      </div>

      {!expandedModalOpen && (
        <button
          type="button"
          title="باز کردن تنظیمات در پنجره بزرگ‌تر"
          onClick={() => setExpandedModalOpen(true)}
          className="hidden shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-950/75 p-2 text-slate-400 transition hover:border-amber-500/50 hover:text-amber-300 lg:inline-flex"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )

  const settingsTabContent = (
    <>
      {activeTab === 'display' && (
        <div className="space-y-3">
          <details className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <summary className="cursor-pointer text-sm font-bold text-slate-300">زیرنویس و صفحه انتظار</summary>
            <div className="mt-3 space-y-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                <Megaphone className="h-3.5 w-3.5 text-amber-400" />
                <span>نوار زیرنویس مراسم</span>
              </div>
              <button
                type="button"
                onClick={() => setTickerEnabled(!presentation.tickerEnabled)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                  presentation.tickerEnabled
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {presentation.tickerEnabled ? 'روشن' : 'خاموش'}
              </button>
            </div>

            <input
              type="text"
              value={presentation.tickerText}
              onChange={(event) => setTickerText(event.target.value)}
              placeholder="متن زیرنویس متحرک روی پرده..."
              className="w-full rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500/70 focus:outline-none"
            />

            <div className="mt-2 flex flex-wrap gap-1">
              {TICKER_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setTickerText(preset)
                    setTickerEnabled(true)
                  }}
                  className="rounded-md bg-slate-800/80 px-2 py-0.5 text-[10px] text-slate-300 transition hover:bg-slate-700 hover:text-amber-200"
                >
                  {idx === 0 ? 'تذکر موبایل' : idx === 1 ? 'صلوات' : 'اطلاع‌رسانی مراسم'}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-200">
              <Sparkles className="h-3.5 w-3.5 text-sky-400" />
              <span>متن صفحه انتظار (Standby)</span>
            </div>
            <div className="space-y-2">
              <input
                type="text"
                value={presentation.standbyTitle}
                onChange={(event) => setStandbyTitle(event.target.value)}
                placeholder="عنوان اصلی (مثلاً بسم الله الرحمن الرحیم)"
                className="w-full rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500/70 focus:outline-none"
              />
              <input
                type="text"
                value={presentation.standbySubtitle}
                onChange={(event) => setStandbySubtitle(event.target.value)}
                placeholder="نام مسجد، حسینیه یا عنوان مراسم"
                className="w-full rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500/70 focus:outline-none"
              />
            </div>

            <div className="mt-3 space-y-2.5 border-t border-slate-800 pt-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-200">
                  <Clock className="h-3.5 w-3.5 text-amber-400" />
                  <span>نمایش ساعت زنده در صفحه انتظار</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStandbyShowClock(!presentation.standbyShowClock)}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                    presentation.standbyShowClock
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {presentation.standbyShowClock ? 'روشن' : 'خاموش'}
                </button>
              </div>

              <div className="space-y-1.5 rounded-lg border border-slate-800/90 bg-slate-900/50 p-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-200">
                    <Timer className="h-3.5 w-3.5 text-sky-400" />
                    <span>شمارشگر معکوس مراسم</span>
                  </div>
                  {presentation.standbyCountdownEndMs !== null && (
                    <button
                      type="button"
                      onClick={() => setStandbyCountdownMinutes(null)}
                      className="rounded-md bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-300 hover:bg-rose-500/25"
                    >
                      توقف
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={presentation.standbyCountdownLabel}
                  onChange={(event) => setStandbyCountdownLabel(event.target.value)}
                  placeholder="برچسب شمارشگر (مثلاً تا آغاز مراسم)"
                  className="w-full rounded-md border border-slate-700/80 bg-slate-950 px-2 py-1 text-[11px] text-slate-100 placeholder:text-slate-500 focus:border-sky-500/70 focus:outline-none"
                />

                <div className="grid grid-cols-4 gap-1">
                  {[5, 10, 15, 30].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setStandbyCountdownMinutes(mins)}
                      className="rounded-md bg-slate-800 py-1 text-[10px] font-semibold text-slate-200 transition hover:bg-sky-500/20 hover:text-sky-200"
                    >
                      {mins} دقیقه
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(event) => {
                    event.preventDefault()
                    setStandbyCountdownTargetTime(targetTimeInput)
                  }}
                  className="flex items-center gap-1.5"
                >
                  <input
                    type="time"
                    value={targetTimeInput}
                    onChange={(event) => setTargetTimeInput(event.target.value)}
                    className="flex-1 rounded-md border border-slate-700/80 bg-slate-950 px-2 py-1 text-[11px] text-slate-100 focus:border-sky-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-md bg-sky-500/20 px-2.5 py-1 text-[10px] font-bold text-sky-200 transition hover:bg-sky-500/30"
                  >
                    شمارش تا این ساعت
                  </button>
                </form>
              </div>

              <div className="space-y-2 rounded-lg border border-slate-800/90 bg-slate-900/50 p-2">
                <span className="block text-[11px] font-bold text-slate-200">
                  چیدمان صفحه انتظار
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      { id: 'classic', label: 'کلاسیک' },
                      { id: 'ornate', label: 'کادردار مجلل' },
                      { id: 'clock-focus', label: 'تمرکز بر ساعت' },
                    ] as Array<{ id: StandbyLayoutStyle; label: string }>
                  ).map((layout) => (
                    <button
                      key={layout.id}
                      type="button"
                      onClick={() => setStandbyLayout(layout.id)}
                      className={`rounded-md border py-1 text-[10px] font-semibold transition ${
                        presentation.standbyLayout === layout.id
                          ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                          : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {layout.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 rounded-lg border border-slate-800/90 bg-slate-900/50 p-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-200">
                    پس‌زمینه اختصاصی انتظار (عکس / ویدئو)
                  </span>
                  {presentation.standbyMediaBgKind !== 'none' && (
                    <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[9px] font-bold text-sky-200">
                      {presentation.standbyMediaBgKind === 'video' ? 'ویدئو' : 'تصویر'}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => standbyBgInputRef.current?.click()}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[10px] font-semibold text-slate-200 transition hover:border-sky-500/60 hover:text-sky-200"
                  >
                    <Upload className="h-3 w-3" />
                    <span>
                      {mediaAssets.mediaUrls[STANDBY_BG_BLOB_KEY]
                        ? 'تغییر عکس یا ویدئو'
                        : 'انتخاب عکس یا ویدئو'}
                    </span>
                  </button>
                  {presentation.standbyMediaBgKind !== 'none' && (
                    <button
                      type="button"
                      title="حذف پس‌زمینه انتظار"
                      onClick={() => void removeStandbyBackgroundMedia()}
                      className="rounded-md border border-rose-500/40 bg-rose-500/10 p-1 text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <input
                    ref={standbyBgInputRef}
                    type="file"
                    accept="image/*,video/*"
                    onChange={async (event) => {
                      const file = event.target.files?.[0]
                      if (!file) return
                      await uploadStandbyBackgroundMedia(file)
                      event.target.value = ''
                    }}
                    className="hidden"
                  />
                </div>

                {presentation.standbyMediaBgKind !== 'none' && (
                  <div className="space-y-2 pt-1">
                    <div className="grid grid-cols-2 gap-1 rounded-md bg-slate-950 p-0.5 text-[10px]">
                      <button
                        type="button"
                        onClick={() => setStandbyMediaBgFit('cover')}
                        className={`rounded py-1 font-semibold transition ${
                          presentation.standbyMediaBgFit === 'cover'
                            ? 'bg-slate-700 text-white'
                            : 'text-slate-400'
                        }`}
                      >
                        پوشش کامل (Cover)
                      </button>
                      <button
                        type="button"
                        onClick={() => setStandbyMediaBgFit('contain')}
                        className={`rounded py-1 font-semibold transition ${
                          presentation.standbyMediaBgFit === 'contain'
                            ? 'bg-slate-700 text-white'
                            : 'text-slate-400'
                        }`}
                      >
                        نمایش کامل (Contain)
                      </button>
                    </div>
                    <div>
                      <div className="mb-1 flex justify-between text-[10px]">
                        <span className="text-slate-300">تیرگی روی پس‌زمینه انتظار</span>
                        <span className="text-sky-300 tabular-nums">
                          {Math.round(presentation.standbyMediaBgOverlay * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={0.9}
                        step={0.05}
                        value={presentation.standbyMediaBgOverlay}
                        onChange={(e) => setStandbyMediaBgOverlay(Number(e.target.value))}
                        className="h-1.5 w-full cursor-pointer accent-sky-400"
                      />
                    </div>
                    {presentation.standbyMediaBgKind === 'video' && (
                      <div className="grid grid-cols-2 gap-1">
                        <button
                          type="button"
                          disabled={presentation.displayMode !== 'standby'}
                          onClick={() => setStandbyMediaBgPlaying(!presentation.standbyMediaBgPlaying)}
                          className="col-span-2 rounded-md border border-sky-500/40 bg-sky-500/10 py-1 text-[10px] font-semibold text-sky-200 disabled:opacity-50"
                        >
                          {presentation.standbyMediaBgPlaying ? 'مکث ویدئوی انتظار' : 'پخش ویدئوی انتظار'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setStandbyMediaBgLoop(!presentation.standbyMediaBgLoop)
                          }
                          className={`inline-flex items-center justify-center gap-1 rounded-md border py-1 text-[10px] font-semibold ${
                            presentation.standbyMediaBgLoop
                              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                              : 'border-slate-800 bg-slate-950 text-slate-400'
                          }`}
                        >
                          <Repeat className="h-3 w-3" />
                          <span>تکرار ویدئو</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setStandbyMediaBgMuted(!presentation.standbyMediaBgMuted)
                          }
                          className={`inline-flex items-center justify-center gap-1 rounded-md border py-1 text-[10px] font-semibold ${
                            !presentation.standbyMediaBgMuted
                              ? 'border-amber-500/40 bg-amber-500/15 text-amber-200'
                              : 'border-slate-800 bg-slate-950 text-slate-400'
                          }`}
                        >
                          {presentation.standbyMediaBgMuted ? (
                            <VolumeX className="h-3 w-3" />
                          ) : (
                            <Volume2 className="h-3 w-3" />
                          )}
                          <span>
                            {presentation.standbyMediaBgMuted ? 'بی‌صدا' : 'با صدای ویدئو'}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-2 rounded-lg border border-slate-800/90 bg-slate-900/50 p-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-200">
                    <Music className="h-3.5 w-3.5 text-emerald-400" />
                    <span>صوت / نوای صفحه انتظار</span>
                  </div>
                  {presentation.standbyAudioName && (
                    <button
                      type="button"
                      disabled={presentation.displayMode !== 'standby'}
                      title={presentation.displayMode !== 'standby' ? 'ابتدا صفحه انتظار را فعال کنید' : undefined}
                      onClick={() =>
                        setStandbyAudioPlaying(!presentation.standbyAudioPlaying)
                      }
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        presentation.standbyAudioPlaying
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-800 text-slate-200'
                      } disabled:opacity-50`}
                    >
                      {presentation.standbyAudioPlaying ? (
                        <>
                          <Pause className="h-2.5 w-2.5" />
                          <span>در حال پخش</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-2.5 w-2.5" />
                          <span>پخش</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                <p className="text-[10px] text-slate-400">صوت با فعال شدن صفحه انتظار پخش می‌شود؛ پخش در پنجره پروژکتور است.</p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => standbyAudioInputRef.current?.click()}
                    className="inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[10px] font-semibold text-slate-200 transition hover:border-emerald-500/60 hover:text-emerald-200"
                  >
                    <Upload className="h-3 w-3 shrink-0" />
                    <span className="truncate">
                      {presentation.standbyAudioName ?? 'انتخاب فایل صوتی (MP3 / WAV)'}
                    </span>
                  </button>
                  {presentation.standbyAudioName && (
                    <button
                      type="button"
                      title="حذف صوت انتظار"
                      onClick={() => void removeStandbyAudio()}
                      className="rounded-md border border-rose-500/40 bg-rose-500/10 p-1 text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <input
                    ref={standbyAudioInputRef}
                    type="file"
                    accept="audio/*"
                    onChange={async (event) => {
                      const file = event.target.files?.[0]
                      if (!file) return
                      await uploadStandbyAudio(file)
                      event.target.value = ''
                    }}
                    className="hidden"
                  />
                </div>

                {presentation.standbyAudioName && (
                  <div className="space-y-1.5 pt-0.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setStandbyAudioLoop(!presentation.standbyAudioLoop)}
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-semibold ${
                          presentation.standbyAudioLoop
                            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                            : 'border-slate-800 bg-slate-950 text-slate-400'
                        }`}
                      >
                        <Repeat className="h-3 w-3" />
                        <span>تکرار</span>
                      </button>
                      <div className="flex flex-1 items-center gap-1.5">
                        <Volume2 className="h-3 w-3 shrink-0 text-emerald-400" />
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={presentation.standbyAudioVolume}
                          onChange={(e) => setStandbyAudioVolume(Number(e.target.value))}
                          className="h-1.5 w-full cursor-pointer accent-emerald-400"
                        />
                        <span className="w-7 text-left text-[10px] text-emerald-300 tabular-nums">
                          {Math.round(presentation.standbyAudioVolume * 100)}%
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
            </div>
          </details>
        </div>
      )}

      {activeTab === 'typography' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200">اندازه و فاصله خطوط</span>
              <button
                type="button"
                onClick={resetTypography}
                className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300 transition hover:bg-slate-700 hover:text-amber-300"
              >
                <RotateCcw className="h-3 w-3" />
                <span>بازنشانی</span>
              </button>
            </div>

            <div className="space-y-2.5">
              <div>
                <div className="mb-1 flex justify-between text-[11px]">
                  <span className="text-slate-300">اندازه متن عربی / اصلی</span>
                  <span className="text-amber-300 tabular-nums">
                    {Math.round(presentation.fontScale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.6}
                  max={1.8}
                  step={0.05}
                  value={presentation.fontScale}
                  onChange={(e) => setFontScale(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-amber-500"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[11px]">
                  <span className="text-slate-300">اندازه ترجمه فارسی</span>
                  <span className="text-amber-300 tabular-nums">
                    {Math.round(presentation.persianFontScale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.6}
                  max={1.8}
                  step={0.05}
                  value={presentation.persianFontScale}
                  onChange={(e) => setPersianFontScale(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-amber-500"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[11px]">
                  <span className="text-slate-300">فاصله خطوط عربی (Line Height)</span>
                  <span className="text-sky-300 tabular-nums">
                    {presentation.arabicLineHeight.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={1.2}
                  max={2.5}
                  step={0.05}
                  value={presentation.arabicLineHeight}
                  onChange={(e) => setArabicLineHeight(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-sky-400"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[11px]">
                  <span className="text-slate-300">فاصله خطوط ترجمه فارسی</span>
                  <span className="text-sky-300 tabular-nums">
                    {presentation.persianLineHeight.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={1.2}
                  max={2.5}
                  step={0.05}
                  value={presentation.persianLineHeight}
                  onChange={(e) => setPersianLineHeight(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-sky-400"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200">انتخاب و افزودن فونت</span>
              <button
                type="button"
                onClick={() => fontInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-1 text-[11px] font-semibold text-amber-300 transition hover:bg-amber-500/25"
              >
                <Upload className="h-3 w-3" />
                <span>افزودن فونت از کامپیوتر</span>
              </button>
              <input
                ref={fontInputRef}
                type="file"
                accept=".ttf,.otf,.woff,.woff2"
                onChange={handleFontUpload}
                className="hidden"
              />
            </div>

            {fontFeedback && (
              <p className="mb-2 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] text-amber-300">
                {fontFeedback}
              </p>
            )}

            <div className="grid grid-cols-2 gap-1.5">
              {BUILTIN_FONTS.map((font) => {
                const selected = presentation.arabicFont === font.id
                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => setArabicFont(font.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-right transition ${
                      selected
                        ? 'border-amber-500 bg-amber-500/15 text-amber-200'
                        : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-[11px] font-bold">{font.label}</div>
                    <div className={`${font.sampleClass} mt-0.5 text-xs opacity-80`}>
                      بِسْمِ اللَّهِ
                    </div>
                  </button>
                )
              })}
            </div>

            {mediaAssets.customFonts.length > 0 && (
              <div className="mt-2.5 space-y-1 border-t border-slate-800 pt-2">
                <span className="block text-[10px] font-semibold text-slate-400">
                  فونت‌های سفارشی شما:
                </span>
                {mediaAssets.customFonts.map((font) => {
                  const selected = presentation.arabicFont === font.fontFamily
                  return (
                    <div
                      key={font.id}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 ${
                        selected
                          ? 'border-amber-500 bg-amber-500/15 text-amber-200'
                          : 'border-slate-800 bg-slate-900/70 text-slate-300'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setArabicFont(font.fontFamily)}
                        className="min-w-0 flex-1 text-right"
                      >
                        <span className="block truncate text-[11px] font-bold">
                          {font.name}
                        </span>
                      </button>
                      <button
                        type="button"
                        title="حذف فونت"
                        onClick={() => void removeCustomFont(font.id)}
                        className="mr-2 rounded p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-slate-200">
              <Palette className="h-3.5 w-3.5 text-amber-400" />
              <span>رنگ فونت و سایه متن</span>
            </div>

            <div className="space-y-3">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="text-slate-300">رنگ متن عربی / اصلی</span>
                  {presentation.arabicColorOverride && (
                    <button
                      type="button"
                      onClick={() => setArabicColorOverride(null)}
                      className="text-[10px] text-amber-300 hover:underline"
                    >
                      رنگ پیش‌فرض تم
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {ARABIC_COLOR_SWATCHES.map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={color}
                      onClick={() => setArabicColorOverride(color)}
                      style={{ backgroundColor: color }}
                      className={`h-5 w-5 rounded-full border transition ${
                        presentation.arabicColorOverride === color
                          ? 'scale-110 border-amber-400 ring-2 ring-amber-400/50'
                          : 'border-slate-600'
                      }`}
                    />
                  ))}
                  <input
                    type="color"
                    aria-label="رنگ سفارشی متن عربی"
                    value={
                      presentation.arabicColorOverride ??
                      (THEMES[presentation.themeId] ?? THEMES['mehrab-night']).arabicColor
                    }
                    onChange={(event) => setArabicColorOverride(event.target.value)}
                    className="h-5 w-7 cursor-pointer rounded border border-slate-700 bg-transparent p-0"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="text-slate-300">رنگ ترجمه فارسی</span>
                  {presentation.persianColorOverride && (
                    <button
                      type="button"
                      onClick={() => setPersianColorOverride(null)}
                      className="text-[10px] text-amber-300 hover:underline"
                    >
                      رنگ پیش‌فرض تم
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {PERSIAN_COLOR_SWATCHES.map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={color}
                      onClick={() => setPersianColorOverride(color)}
                      style={{ backgroundColor: color }}
                      className={`h-5 w-5 rounded-full border transition ${
                        presentation.persianColorOverride === color
                          ? 'scale-110 border-amber-400 ring-2 ring-amber-400/50'
                          : 'border-slate-600'
                      }`}
                    />
                  ))}
                  <input
                    type="color"
                    aria-label="رنگ سفارشی ترجمه فارسی"
                    value={
                      presentation.persianColorOverride ??
                      (THEMES[presentation.themeId] ?? THEMES['mehrab-night']).persianColor
                    }
                    onChange={(event) => setPersianColorOverride(event.target.value)}
                    className="h-5 w-7 cursor-pointer rounded border border-slate-700 bg-transparent p-0"
                  />
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-[11px] text-slate-300">
                  شدت سایه متن (خوانایی روی تصویر)
                </span>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-900 p-0.5 text-[10px]">
                  {TEXT_SHADOW_LEVELS.map((level) => (
                    <button
                      key={level.id}
                      type="button"
                      onClick={() => setTextShadow(level.id)}
                      className={`rounded-md py-1 font-semibold transition ${
                        presentation.textShadow === level.id
                          ? 'bg-slate-700 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {level.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-slate-200">
              <Wand2 className="h-3.5 w-3.5 text-sky-400" />
              <span>انیمیشن تغییر اسلاید و نوشته</span>
            </div>

            <div className="grid grid-cols-3 gap-1">
              {SLIDE_ANIMATIONS.map((anim) => (
                <button
                  key={anim.id}
                  type="button"
                  onClick={() => setSlideAnimation(anim.id)}
                  className={`rounded-md border px-1.5 py-1.5 text-[10px] font-semibold transition ${
                    presentation.slideAnimation === anim.id
                      ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {anim.label}
                </button>
              ))}
            </div>

            {presentation.slideAnimation !== 'none' && (
              <div className="mt-2.5">
                <span className="mb-1 block text-[11px] text-slate-300">سرعت افکت:</span>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-900 p-0.5 text-[10px]">
                  {ANIMATION_SPEEDS.map((spd) => (
                    <button
                      key={spd.id}
                      type="button"
                      onClick={() => setAnimationSpeed(spd.id)}
                      className={`rounded-md py-1 font-semibold transition ${
                        presentation.animationSpeed === spd.id
                          ? 'bg-slate-700 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {spd.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'media' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                <ImageIcon className="h-3.5 w-3.5 text-amber-400" />
                <span>تصویر پس‌زمینه پروژکتور</span>
              </div>
              {mediaAssets.backgroundDataUrl && (
                <button
                  type="button"
                  onClick={() => setBackgroundEnabled(!presentation.backgroundEnabled)}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                    presentation.backgroundEnabled
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {presentation.backgroundEnabled ? 'فعال' : 'غیرفعال'}
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => bgInputRef.current?.click()}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:border-amber-500/60 hover:text-amber-200"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>
                  {mediaAssets.backgroundDataUrl ? 'تغییر عکس پس‌زمینه' : 'انتخاب عکس از کامپیوتر'}
                </span>
              </button>
              {mediaAssets.backgroundDataUrl && (
                <button
                  type="button"
                  title="حذف تصویر پس‌زمینه"
                  onClick={() => void removeBackgroundImage()}
                  className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
              <input
                ref={bgInputRef}
                type="file"
                accept="image/*"
                onChange={handleBackgroundUpload}
                className="hidden"
              />
            </div>

            {mediaAssets.backgroundDataUrl && (
              <div className="mt-2.5 space-y-2 border-t border-slate-800 pt-2.5">
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-900 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setBackgroundFit('cover')}
                    className={`rounded-md py-1 font-semibold transition ${
                      presentation.backgroundFit === 'cover'
                        ? 'bg-slate-700 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    پوشش کامل (Cover)
                  </button>
                  <button
                    type="button"
                    onClick={() => setBackgroundFit('contain')}
                    className={`rounded-md py-1 font-semibold transition ${
                      presentation.backgroundFit === 'contain'
                        ? 'bg-slate-700 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    نمایش کامل (Contain)
                  </button>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-slate-300">تیرگی روی عکس (خوانایی متن)</span>
                    <span className="text-amber-300 tabular-nums">
                      {Math.round(presentation.backgroundOverlay * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.9}
                    step={0.05}
                    value={presentation.backgroundOverlay}
                    onChange={(e) => setBackgroundOverlay(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-amber-500"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-slate-300">مات‌شدگی پس‌زمینه (Blur)</span>
                    <span className="text-sky-300 tabular-nums">
                      {presentation.backgroundBlur}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={24}
                    step={1}
                    value={presentation.backgroundBlur}
                    onChange={(e) => setBackgroundBlur(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-sky-400"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                <Layers className="h-3.5 w-3.5 text-sky-400" />
                <span>لوگوی موکب / حسینیه</span>
              </div>
              <button
                type="button"
                onClick={() => setLogoEnabled(!presentation.logoEnabled)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                  presentation.logoEnabled
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {presentation.logoEnabled ? 'فعال' : 'مخفی'}
              </button>
            </div>

            <div className="mb-2 flex items-center gap-2.5 rounded-lg border border-slate-800/90 bg-slate-900/70 p-2">
              <div className="flex h-10 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-slate-950 p-1">
                <img
                  src={mediaAssets.logoDataUrl || DEFAULT_MOKEB_LOGO_URL}
                  alt="لوگوی موکب"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1 text-[10px] leading-relaxed text-slate-300">
                {mediaAssets.logoDataUrl
                  ? 'لوگوی سفارشی انتخاب‌شده'
                  : 'لوگوی پیش‌فرض موکب فاطمة الزهراء (س)'}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:border-sky-500/60 hover:text-sky-200"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>
                  {mediaAssets.logoDataUrl ? 'تغییر فایل لوگو' : 'جایگزینی با لوگوی دیگر'}
                </span>
              </button>
              {mediaAssets.logoDataUrl && (
                <button
                  type="button"
                  title="بازگشت به لوگوی پیش‌فرض موکب"
                  onClick={() => void removeLogoImage()}
                  className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/svg+xml,image/webp,image/jpeg"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </div>

            <div className="mt-2.5 space-y-2.5 border-t border-slate-800 pt-2.5">
                <div>
                  <span className="mb-1.5 block text-[11px] text-slate-300">
                    جانمایی در صفحه:
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {LOGO_POSITIONS.map((pos) => (
                      <button
                        key={pos.id}
                        type="button"
                        onClick={() => setLogoPosition(pos.id)}
                        className={`rounded-md border px-1.5 py-1 text-[10px] font-semibold transition ${
                          presentation.logoPosition === pos.id
                            ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                            : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {pos.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-900 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setLogoVisibility('always')}
                    className={`rounded-md py-1 font-semibold transition ${
                      presentation.logoVisibility === 'always'
                        ? 'bg-slate-700 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    نمایش همیشگی
                  </button>
                  <button
                    type="button"
                    onClick={() => setLogoVisibility('standby-only')}
                    className={`rounded-md py-1 font-semibold transition ${
                      presentation.logoVisibility === 'standby-only'
                        ? 'bg-slate-700 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    فقط صفحه انتظار
                  </button>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-slate-300">اندازه لوگو</span>
                    <span className="text-sky-300 tabular-nums">{presentation.logoSize}%</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={24}
                    step={1}
                    value={presentation.logoSize}
                    onChange={(e) => setLogoSize(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-sky-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-slate-300">شفافیت لوگو</span>
                    <span className="text-sky-300 tabular-nums">
                      {Math.round(presentation.logoOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={presentation.logoOpacity}
                    onChange={(e) => setLogoOpacity(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-sky-400"
                  />
                </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                <Maximize className="h-3.5 w-3.5 text-emerald-400" />
                <span>حاشیه امن پروژکتور (Safe Margin)</span>
              </div>
              {presentation.safeMargin > 0 && (
                <button
                  type="button"
                  onClick={() => setSafeMargin(0)}
                  className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300 hover:text-amber-300"
                >
                  بازنشانی
                </button>
              )}
            </div>
            <div className="mb-1 flex justify-between text-[11px]">
              <span className="text-slate-400">
                فاصله از لبه‌های تصویر (جلوگیری از بریدگی در پروژکتور)
              </span>
              <span className="text-emerald-300 tabular-nums">{presentation.safeMargin}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              step={0.5}
              value={presentation.safeMargin}
              onChange={(e) => setSafeMargin(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-emerald-400"
            />
          </div>
        </div>
      )}

      {activeTab === 'presets' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                {autoAdvanceEnabled ? (
                  <Pause className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Play className="h-3.5 w-3.5 text-emerald-400" />
                )}
                <span>پخش خودکار اسلایدها</span>
              </div>
              <button
                type="button"
                onClick={() => setAutoAdvanceEnabled(!autoAdvanceEnabled)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                  autoAdvanceEnabled
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {autoAdvanceEnabled ? 'فعال' : 'خاموش'}
              </button>
            </div>

            {autoAdvanceEnabled && presentation.displayMode !== 'live' && (
              <p className="mb-2 rounded-lg border border-sky-500/30 bg-sky-500/10 px-2 py-1 text-[10px] text-sky-200">
                در حالت انتظار یا صفحه سیاه، پخش خودکار موقتاً متوقف است.
              </p>
            )}

            <div className="space-y-2.5">
              <div>
                <div className="mb-1 flex justify-between text-[11px]">
                  <span className="text-slate-300">فاصله زمانی هر اسلاید</span>
                  <span className="text-emerald-300 tabular-nums">
                    {autoAdvanceIntervalSec} ثانیه
                  </span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={60}
                  step={1}
                  value={autoAdvanceIntervalSec}
                  onChange={(e) => setAutoAdvanceIntervalSec(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-emerald-400"
                />
                <div className="mt-1.5 grid grid-cols-4 gap-1">
                  {[5, 8, 12, 20].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setAutoAdvanceIntervalSec(sec)}
                      className={`rounded-md py-1 text-[10px] font-semibold transition ${
                        autoAdvanceIntervalSec === sec
                          ? 'bg-emerald-500/20 text-emerald-200'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {sec} ثانیه
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setAutoAdvanceLoop(!autoAdvanceLoop)}
                className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  autoAdvanceLoop
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Repeat className="h-3.5 w-3.5" />
                  <span>تکرار از ابتدا در پایان دعا</span>
                </span>
                <span>{autoAdvanceLoop ? 'روشن' : 'خاموش'}</span>
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-200">
              <Bookmark className="h-3.5 w-3.5 text-amber-400" />
              <span>پروفایل‌های مراسم / موکب</span>
            </div>
            <div className="mb-3 grid gap-2">
              <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-950/60 p-2">
                <span className="text-xs font-bold text-slate-200">جشن ولادت امام علی (ع)</span>
                <button type="button" aria-pressed={activeProfileId === 'alavi'} onClick={() => { applyAlaviPreset(); setActiveProfileId('alavi'); setPresetFeedback(null) }} className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold ${activeProfileId === 'alavi' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-white hover:bg-slate-600'}`}>
                  {activeProfileId === 'alavi' ? 'فعال' : 'اعمال'}
                </button>
              </div>
              {OCCASION_PRESETS.map((preset) => (
                <div key={preset.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-950/60 p-2">
                  <span className="text-xs font-bold text-slate-200">{preset.name}</span>
                  <button type="button" aria-pressed={activeProfileId === `occasion:${preset.id}`} onClick={() => { applyOccasionPreset(preset.id); setActiveProfileId(`occasion:${preset.id}`); setPresetFeedback(null) }} className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold ${activeProfileId === `occasion:${preset.id}` ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-white hover:bg-slate-600'}`} aria-label={`${activeProfileId === `occasion:${preset.id}` ? 'پروفایل فعال' : 'اعمال پروفایل'} ${preset.name}`}>
                    {activeProfileId === `occasion:${preset.id}` ? 'فعال' : 'اعمال'}
                  </button>
                </div>
              ))}
            </div>
            <form
              onSubmit={async (event) => {
                event.preventDefault()
                const saved = await saveCurrentAsPreset(presetNameInput)
                if (saved) {
                  setPresetNameInput('')
                  setPresetFeedback(`پروفایل «${saved.name}» ذخیره شد.`)
                  window.setTimeout(() => setPresetFeedback(null), 3000)
                }
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                value={presetNameInput}
                onChange={(e) => setPresetNameInput(e.target.value)}
                placeholder="نام پروفایل (مثلاً شب جمعه هیئت)"
                className="min-w-0 flex-1 rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500/70 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!presetNameInput.trim()}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Save className="h-3.5 w-3.5" />
                <span>ذخیره</span>
              </button>
            </form>

            {presetFeedback && (
              <p className="mt-2 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[11px] text-emerald-200">
                {presetFeedback}
              </p>
            )}

            <div className="mt-3 space-y-1.5">
              {presets.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-800 px-3 py-4 text-center text-[11px] text-slate-500">
                  هنوز پروفایلی ذخیره نشده است.
                </div>
              ) : (
                presets.map((preset) => (
                  <div
                    key={preset.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/75 px-2.5 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-bold text-slate-100">
                        {preset.name}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={async () => {
                          await applyPreset(preset.id)
                          setActiveProfileId(`saved:${preset.id}`)
                          setPresetFeedback(null)
                        }}
                        aria-pressed={activeProfileId === `saved:${preset.id}`}
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold transition ${activeProfileId === `saved:${preset.id}` ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-white hover:bg-slate-600'}`}
                      >
                        <Check className="h-3 w-3" />
                        <span>{activeProfileId === `saved:${preset.id}` ? 'فعال' : 'اعمال'}</span>
                      </button>
                      <button
                        type="button"
                        title="حذف پروفایل"
                        onClick={() =>
                          setPendingDeletePreset({ id: preset.id, name: preset.name })
                        }
                        className="rounded-md p-1 text-slate-400 transition hover:bg-rose-500/20 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )

  return (
    <aside className="flex h-full min-h-0 flex-col border-r border-slate-800/90 bg-slate-900/75">
      <div className="shrink-0 space-y-3 border-b border-slate-800/80 bg-slate-900/90 p-3">
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-sm font-bold text-slate-200">پیش‌نمایش خروجی</span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${modeBadge.classes}`}
            >
              {modeBadge.label}
            </span>
          </div>
          <div className="mx-auto aspect-video w-full max-w-[560px] overflow-hidden rounded-xl border border-slate-700/90 bg-black shadow-lg shadow-black/50 lg:max-w-none">
            <ProjectorCanvas
              presentation={presentation}
              activeDua={activeDua}
              assets={mediaAssets}
              isPreview
            />
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
            <span className={`h-2 w-2 rounded-full ${projectorConnected ? 'bg-emerald-400' : 'bg-slate-600'}`} />
            {projectorConnected ? 'پروژکتور متصل است' : 'در انتظار اتصال پروژکتور'}
          </div>
        </div>

        {!expandedModalOpen && settingsTabBar}
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 pt-2.5">
        <div className="rounded-xl border border-slate-800/90 bg-slate-950/60">
          <button
            type="button"
            onClick={() => setShowNextPreview((prev) => !prev)}
            className="flex w-full items-center justify-between gap-2 px-3 py-2 text-right transition hover:bg-slate-900/60"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span className="shrink-0 text-[11px] font-bold text-slate-400">
                اسلاید بعدی:
              </span>
              {hasNextSlide && nextVerse ? (
                <span className="truncate text-[11px] text-slate-200">
                  فراز {nextIndex + 1} — {nextVerse.arabic}
                </span>
              ) : (
                <span className="text-[11px] text-slate-500">پایان مجموعه</span>
              )}
            </div>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${
                showNextPreview ? 'rotate-180' : ''
              }`}
            />
          </button>

          {showNextPreview && (
            <div className="border-t border-slate-800/80 p-2">
              <div className="aspect-video w-full overflow-hidden rounded-lg border border-slate-800 bg-slate-950 opacity-85">
                {hasNextSlide ? (
                  <ProjectorCanvas
                    presentation={presentation}
                    activeDua={activeDua}
                    assets={mediaAssets}
                    overrideVerseIndex={nextIndex}
                    overrideDisplayMode="live"
                    disableAnimation
                    isPreview
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
                    پایان فرازهای این مجموعه
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {!expandedModalOpen && settingsTabContent}
      </div>

      {expandedModalOpen && (
        <div
          dir="rtl"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setExpandedModalOpen(false)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-700/90 bg-slate-900 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-slate-800 px-4 py-3">
              <div>
                <h3 className="text-sm font-extrabold text-white">
                  تنظیمات کامل نمایش، انتظار و رسانه
                </h3>
                <p className="text-[11px] text-slate-400">
                  تغییرات بلافاصله روی پیش‌نمایش و صفحه پروژکتور اعمال می‌شوند
                </p>
              </div>
              <button
                type="button"
                aria-label="بستن"
                onClick={() => setExpandedModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="shrink-0 border-b border-slate-800/80 bg-slate-900/95 px-4 py-2.5">
              {settingsTabBar}
            </div>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
              {settingsTabContent}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDeletePreset)}
        title="حذف پروفایل"
        message={`آیا از حذف پروفایل «${pendingDeletePreset?.name ?? ''}» مطمئن هستید؟ این پروفایل برای همیشه حذف می‌شود.`}
        confirmLabel="حذف"
        onCancel={() => setPendingDeletePreset(null)}
        onConfirm={() => {
          if (pendingDeletePreset) {
            void deletePreset(pendingDeletePreset.id)
          }
        }}
      />
    </aside>
  )
}

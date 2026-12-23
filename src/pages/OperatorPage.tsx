import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  EyeOff,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Info,
  CircleHelp,
  Monitor,
  MonitorPlay,
  Music,
  Pause,
  Pin,
  Play,
  Radio,
  Repeat,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Square,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { BrandLogo } from '../components/common/BrandLogo'
import { OfflineIndicator, PWAInstallButton } from '../components/common/PWAStatusControls'
import { PWAUpdateBanner } from '../components/common/PWAUpdateBanner'
import { StorageErrorBanner } from '../components/common/StorageErrorBanner'
import { WakeLockToggle } from '../components/common/WakeLockToggle'
import { CeremonyTools } from '../components/operator/CeremonyTools'
import { CustomDuaModal } from '../components/operator/CustomDuaModal'
import { LibrarySidebar } from '../components/operator/LibrarySidebar'
import { HelpGuide } from '../components/operator/HelpGuide'
import { QuizPanel } from '../components/operator/QuizPanel'
import { MediaLibraryPanel } from '../components/operator/MediaLibraryPanel'
import { PreviewPanel } from '../components/operator/PreviewPanel'
import { VerseSequencer } from '../components/operator/VerseSequencer'
import { useKeyboardNav } from '../hooks/useKeyboardNav'
import { useOperatorSync } from '../hooks/useProjectorSync'
import { requestPersistentStorage } from '../services/storageEvents'
import { usePresentationStore } from '../store/presentationStore'
import type { Dua } from '../types/dua'

type MobileTab = 'sequencer' | 'library' | 'media' | 'preview'

export function OperatorPage() {
  const initDatabase = usePresentationStore((state) => state.initDatabase)
  const displayMode = usePresentationStore((state) => state.presentation.displayMode)
  const verseIndex = usePresentationStore((state) => state.presentation.verseIndex)
  const duaId = usePresentationStore((state) => state.presentation.duaId)
  const autoAdvanceEnabled = usePresentationStore((state) => state.autoAdvanceEnabled)
  const autoAdvanceIntervalSec = usePresentationStore(
    (state) => state.autoAdvanceIntervalSec,
  )
  const advanceAutoSlide = usePresentationStore((state) => state.advanceAutoSlide)
  const projectorConnected = usePresentationStore((state) => state.projectorConnected)
  const toggleBlackout = usePresentationStore((state) => state.toggleBlackout)
  const toggleStandby = usePresentationStore((state) => state.toggleStandby)
  const setDisplayMode = usePresentationStore((state) => state.setDisplayMode)
  const duplicateAsCustomDua = usePresentationStore((state) => state.duplicateAsCustomDua)

  const mediaLibrary = usePresentationStore((state) => state.mediaAssets.mediaLibrary)
  const activeStageMediaId = usePresentationStore(
    (state) => state.presentation.activeStageMediaId,
  )
  const stageMediaPlaying = usePresentationStore(
    (state) => state.presentation.stageMediaPlaying,
  )
  const stageMediaMuted = usePresentationStore(
    (state) => state.presentation.stageMediaMuted,
  )
  const stageMediaVolume = usePresentationStore(
    (state) => state.presentation.stageMediaVolume,
  )
  const activeAudioId = usePresentationStore((state) => state.presentation.activeAudioId)
  const activeAudioPlaying = usePresentationStore(
    (state) => state.presentation.activeAudioPlaying,
  )
  const activeAudioLoop = usePresentationStore(
    (state) => state.presentation.activeAudioLoop,
  )
  const activeAudioVolume = usePresentationStore(
    (state) => state.presentation.activeAudioVolume,
  )
  const standbyAudioName = usePresentationStore(
    (state) => state.presentation.standbyAudioName,
  )
  const standbyVideoPlaying = usePresentationStore((state) => state.presentation.standbyMediaBgPlaying)
  const standbyVideoKind = usePresentationStore((state) => state.presentation.standbyMediaBgKind)
  const setStandbyVideoPlaying = usePresentationStore((state) => state.setStandbyMediaBgPlaying)
  const standbyAudioPlaying = usePresentationStore(
    (state) => state.presentation.standbyAudioPlaying,
  )
  const standbyAudioLoop = usePresentationStore(
    (state) => state.presentation.standbyAudioLoop,
  )
  const standbyAudioVolume = usePresentationStore(
    (state) => state.presentation.standbyAudioVolume,
  )

  const pausedAudioForVideo = usePresentationStore((state) => state.pausedAudioForVideo)
  const playStageMedia = usePresentationStore((state) => state.playStageMedia)
  const toggleQuickStageMedia = usePresentationStore(
    (state) => state.toggleQuickStageMedia,
  )
  const exitMediaMode = usePresentationStore((state) => state.exitMediaMode)
  const setStageMediaPlaying = usePresentationStore((state) => state.setStageMediaPlaying)
  const setStageMediaMuted = usePresentationStore((state) => state.setStageMediaMuted)
  const setStageMediaVolume = usePresentationStore((state) => state.setStageMediaVolume)
  const restartStageMedia = usePresentationStore((state) => state.restartStageMedia)
  const playBackgroundAudio = usePresentationStore((state) => state.playBackgroundAudio)
  const stopBackgroundAudio = usePresentationStore((state) => state.stopBackgroundAudio)
  const setActiveAudioPlaying = usePresentationStore(
    (state) => state.setActiveAudioPlaying,
  )
  const setActiveAudioLoop = usePresentationStore((state) => state.setActiveAudioLoop)
  const setActiveAudioVolume = usePresentationStore((state) => state.setActiveAudioVolume)
  const setStandbyAudioPlaying = usePresentationStore(
    (state) => state.setStandbyAudioPlaying,
  )
  const setStandbyAudioLoop = usePresentationStore((state) => state.setStandbyAudioLoop)
  const setStandbyAudioVolume = usePresentationStore(
    (state) => state.setStandbyAudioVolume,
  )

  const [isQuizOpen, setIsQuizOpen] = useState(false)
  const closeQuiz = useCallback(() => setIsQuizOpen(false), [])
  const [isToolsOpen, setIsToolsOpen] = useState(false)
  const [isHelpOpen, setIsHelpOpen] = useState(false)
  const closeHelp = useCallback(() => setIsHelpOpen(false), [])
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingDua, setEditingDua] = useState<Dua | null>(null)
  const [mobileTab, setMobileTab] = useState<MobileTab>('sequencer')
  const [popupBlocked, setPopupBlocked] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [quickMediaOpen, setQuickMediaOpen] = useState(false)
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false)
  const toolsMenuRef = useRef<HTMLDivElement | null>(null)
  const verseSearchInputRef = useRef<HTMLInputElement | null>(null)
  const quickMediaRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!toolsMenuOpen) return
    const handlePointerDown = (event: MouseEvent) => {
      if (!toolsMenuRef.current?.contains(event.target as Node)) setToolsMenuOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setToolsMenuOpen(false)
    }
    window.addEventListener('mousedown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('mousedown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [toolsMenuOpen])

  useEffect(() => {
    void initDatabase()
    void requestPersistentStorage()
  }, [initDatabase])

  useEffect(() => {
    if (!autoAdvanceEnabled || displayMode !== 'live') return
    const timer = window.setTimeout(() => {
      advanceAutoSlide()
    }, autoAdvanceIntervalSec * 1000)
    return () => window.clearTimeout(timer)
  }, [
    autoAdvanceEnabled,
    autoAdvanceIntervalSec,
    displayMode,
    verseIndex,
    duaId,
    advanceAutoSlide,
  ])

  const handleOpenAddModal = () => {
    setEditingDua(null)
    setIsAddModalOpen(true)
  }

  const handleOpenEditModal = (dua: Dua) => {
    setEditingDua(dua)
    setIsAddModalOpen(true)
  }

  const handleDuplicateAndEdit = async (dua: Dua) => {
    const cloned = await duplicateAsCustomDua(dua.id)
    if (cloned) {
      setEditingDua(cloned)
      setIsAddModalOpen(true)
    }
  }

  const handleFocusSearch = useCallback(() => {
    setMobileTab('sequencer')
    window.requestAnimationFrame(() => {
      verseSearchInputRef.current?.focus()
      verseSearchInputRef.current?.select()
    })
  }, [])

  useOperatorSync()
  useKeyboardNav(isAddModalOpen || isHelpOpen || isToolsOpen || isQuizOpen || displayMode === 'quiz', handleFocusSearch)

  const projectorUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}#/projector`
      : '#/projector'

  const handleOpenProjector = () => {
    const opened = window.open(
      projectorUrl,
      'mehrab-projector-window',
      'popup=yes,width=1280,height=720,menubar=no,toolbar=no,location=no,status=no',
    )
    if (!opened || opened.closed || typeof opened.closed === 'undefined') {
      setPopupBlocked(true)
    } else {
      setPopupBlocked(false)
      opened.focus()
    }
  }

  const handleCopyProjectorLink = async () => {
    try {
      await navigator.clipboard.writeText(projectorUrl)
      setCopiedLink(true)
      window.setTimeout(() => setCopiedLink(false), 2500)
    } catch {
      // Clipboard unavailable
    }
  }

  const activeStageMedia = activeStageMediaId
    ? mediaLibrary.find((item) => item.id === activeStageMediaId)
    : undefined
  const activeAudioItem = activeAudioId
    ? mediaLibrary.find((item) => item.id === activeAudioId)
    : undefined
  const showStandbyAudioBar =
    displayMode === 'standby' && Boolean(standbyAudioName)
  const showStandbyVideoBar = displayMode === 'standby' && standbyVideoKind === 'video'
  const showStageMediaBar = displayMode === 'media' && Boolean(activeStageMedia)
  const showBgAudioBar = Boolean(activeAudioItem)

  const sortedQuickMedia = [...mediaLibrary].sort(
    (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)),
  )

  useEffect(() => {
    if (
      displayMode !== 'media' ||
      !activeStageMedia ||
      activeStageMedia.kind !== 'image' ||
      !activeStageMedia.autoReturnSec ||
      activeStageMedia.autoReturnSec <= 0
    ) {
      return
    }
    const timer = window.setTimeout(() => {
      exitMediaMode()
    }, activeStageMedia.autoReturnSec * 1000)
    return () => window.clearTimeout(timer)
  }, [displayMode, activeStageMedia, exitMediaMode])

  useEffect(() => {
    if (!quickMediaOpen) return
    const handlePointerDown = (event: MouseEvent) => {
      if (
        quickMediaRef.current &&
        !quickMediaRef.current.contains(event.target as Node)
      ) {
        setQuickMediaOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setQuickMediaOpen(false)
      }
    }
    window.addEventListener('mousedown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('mousedown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [quickMediaOpen])

  return (
    <div dir="rtl" className="flex h-screen flex-col overflow-hidden bg-slate-950 text-slate-100">
      <header className="relative z-30 flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-slate-800/90 bg-slate-900/95 px-3 py-2 sm:px-4 lg:min-h-[60px] lg:flex-nowrap">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 ring-1 ring-amber-500/40 sm:h-9 sm:w-9">
            <BrandLogo className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-extrabold tracking-tight text-white sm:text-base">
              سراج
            </h1>
            <div className="flex items-center gap-1.5 text-xs">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  projectorConnected
                    ? 'animate-pulse bg-emerald-400'
                    : 'bg-slate-600'
                }`}
              />
              <span className={projectorConnected ? 'text-emerald-300' : 'text-slate-400'}>
                {projectorConnected ? 'پروژکتور متصل' : 'در انتظار اتصال'}
              </span>
            </div>
          </div>
        </div>

        <div className="order-3 flex w-full items-center justify-center gap-1 rounded-xl border border-slate-800 bg-slate-950/85 p-1 lg:order-none lg:w-auto">
          <button
            type="button"
            title="پخش زنده ادعیه"
            onClick={() => setDisplayMode('live')}
            aria-pressed={displayMode === 'live'}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm font-bold transition ${
              displayMode === 'live'
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Radio className="h-3.5 w-3.5" />
            <span>پخش زنده</span>
          </button>

          <div ref={quickMediaRef} className="lg:relative">
            <div
              className={`inline-flex items-center overflow-hidden rounded-lg text-xs font-bold transition ${
                displayMode === 'media'
                  ? 'bg-purple-500 text-slate-950 shadow-sm shadow-purple-500/30'
                  : 'text-slate-300 hover:bg-slate-800/80'
              }`}
            >
              <button
                type="button"
                title={
                  displayMode === 'media'
                    ? 'بازگشت از مدیا به دعا (کلید M)'
                    : 'نمایش سریع مدیا روی پرده (کلید M)'
                }
                onClick={() => {
                  const handled = toggleQuickStageMedia()
                  if (!handled) {
                    setQuickMediaOpen((prev) => !prev)
                  } else {
                    setQuickMediaOpen(false)
                  }
                }}
                className="inline-flex min-h-9 items-center gap-1 px-2.5 py-1 text-sm transition hover:bg-black/10"
              >
                <MonitorPlay className="h-3.5 w-3.5" />
                  <span>
                  {displayMode === 'media' ? 'مدیا (فعال)' : 'مدیا'}
                </span>
              </button>
              <button
                type="button"
                aria-label="فهرست دسترسی سریع مدیا"
                title="انتخاب سریع مدیا برای پخش"
                onClick={() => setQuickMediaOpen((prev) => !prev)}
                className={`border-r px-1 py-1 transition hover:bg-black/10 ${
                  displayMode === 'media' ? 'border-purple-700/40' : 'border-slate-800'
                }`}
              >
                <ChevronDown
                  className={`h-3 w-3 transition-transform ${
                    quickMediaOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {quickMediaOpen && (
              <div className="absolute inset-x-3 top-full z-50 mt-2 rounded-2xl border border-slate-700/90 bg-slate-900/95 p-2.5 shadow-2xl backdrop-blur-md lg:left-0 lg:right-auto lg:w-72">
                <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-1.5">
                  <span className="text-[11px] font-bold text-slate-200">
                    دسترسی سریع مدیا (کلید M)
                  </span>
                  {displayMode === 'media' && (
                    <button
                      type="button"
                      onClick={() => {
                        exitMediaMode()
                        setQuickMediaOpen(false)
                      }}
                      className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-2 py-0.5 text-[10px] font-extrabold text-slate-950 hover:bg-amber-400"
                    >
                      <Undo2 className="h-3 w-3" />
                      <span>بازگشت به دعا</span>
                    </button>
                  )}
                </div>

                {sortedQuickMedia.length === 0 ? (
                  <div className="space-y-2 py-3 text-center">
                    <p className="text-[11px] leading-5 text-slate-400">
                      هنوز عکس، ویدئو یا صوتی در کتابخانه مدیا ذخیره نشده است.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileTab('media')
                        setQuickMediaOpen(false)
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold text-amber-300 hover:bg-amber-500/30 lg:hidden"
                    >
                      <Film className="h-3.5 w-3.5" />
                      <span>رفتن به مدیا</span>
                    </button>
                  </div>
                ) : (
                  <div className="max-h-72 space-y-1 overflow-y-auto">
                    {sortedQuickMedia.map((item) => {
                      const isActiveStage =
                        displayMode === 'media' && activeStageMediaId === item.id
                      const isAudioSelected = activeAudioId === item.id
                      const isAudioRunning = isAudioSelected && activeAudioPlaying
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            if (item.kind === 'audio') {
                              if (isAudioSelected) {
                                setActiveAudioPlaying(!activeAudioPlaying)
                              } else {
                                playBackgroundAudio(item.id)
                              }
                            } else if (isActiveStage) {
                              exitMediaMode()
                            } else {
                              playStageMedia(item.id)
                            }
                            setQuickMediaOpen(false)
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-right transition ${
                            isActiveStage
                              ? 'border-purple-400/70 bg-purple-500/15 text-purple-100'
                              : isAudioRunning
                                ? 'border-emerald-400/70 bg-emerald-500/15 text-emerald-100'
                                : 'border-slate-800 bg-slate-950/70 text-slate-200 hover:border-slate-700 hover:bg-slate-800/80'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            {item.kind === 'image' ? (
                              <ImageIcon className="h-4 w-4 shrink-0 text-sky-400" />
                            ) : item.kind === 'video' ? (
                              <Film className="h-4 w-4 shrink-0 text-purple-400" />
                            ) : (
                              <Music className="h-4 w-4 shrink-0 text-emerald-400" />
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-1">
                                {item.pinned && (
                                  <Pin className="h-3 w-3 shrink-0 text-amber-400" />
                                )}
                                <span className="truncate text-[11px] font-bold">
                                  {item.name}
                                </span>
                              </div>
                              {item.caption.trim() && (
                                <div className="truncate text-[10px] text-slate-400">
                                  {item.caption}
                                </div>
                              )}
                            </div>
                          </div>
                          <span className="shrink-0 rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                            {item.kind === 'audio'
                              ? isAudioRunning
                                ? 'در حال پخش'
                                : isAudioSelected
                                  ? 'مکث'
                                  : 'صوت'
                              : isActiveStage
                                ? 'روی پرده'
                                : 'نمایش'}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            title="حالت انتظار / لوگو (کلید L)"
            onClick={toggleStandby}
            aria-pressed={displayMode === 'standby'}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm font-bold transition ${
              displayMode === 'standby'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800/80'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>انتظار</span>
          </button>

          <button
            type="button"
            title="صفحه سیاه (کلید B)"
            onClick={toggleBlackout}
            aria-pressed={displayMode === 'blackout'}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-sm font-bold transition ${
              displayMode === 'blackout'
                ? 'border-rose-500 bg-rose-500 text-white shadow-sm shadow-rose-500/40'
                : 'border-rose-500/40 text-rose-300 hover:bg-rose-500/15'
            }`}
          >
            <EyeOff className="h-3.5 w-3.5" />
            <span>سیاه</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div ref={toolsMenuRef} className="relative">
            <button type="button" aria-expanded={toolsMenuOpen} aria-controls="ceremony-menu" onClick={() => setToolsMenuOpen(!toolsMenuOpen)} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-2.5 text-sm font-bold text-slate-200 transition hover:border-slate-500">
              <SlidersHorizontal className="h-4 w-4" />
              <span>ابزار مراسم</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${toolsMenuOpen ? 'rotate-180' : ''}`} />
            </button>
              <div id="ceremony-menu" className={`absolute left-0 top-full z-50 mt-2 w-56 flex-col items-stretch gap-1 rounded-xl border border-slate-700 bg-slate-900 p-2 shadow-xl [&_button]:justify-start ${toolsMenuOpen ? 'flex' : 'hidden'}`}>
                <button type="button" onClick={() => { setIsToolsOpen(true); setToolsMenuOpen(false) }} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-slate-800">
                  <SlidersHorizontal className="h-4 w-4" /> ابزار و تمرین مراسم
                </button>
                <button type="button" onClick={() => { setIsQuizOpen(true); setToolsMenuOpen(false) }} className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-800 ${displayMode === 'quiz' ? 'text-emerald-300' : 'text-slate-200'}`}>
                  <CircleHelp className="h-4 w-4" /> مسابقه
                </button>
                <button type="button" onClick={() => { setIsHelpOpen(true); setToolsMenuOpen(false) }} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-slate-800">
                  <Info className="h-4 w-4" /> راهنمای سراج
                </button>
                <WakeLockToggle />
                <PWAInstallButton />
              </div>
          </div>

          <button
            type="button"
            title="باز کردن پنجره پروژکتور"
            onClick={handleOpenProjector}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-sm font-extrabold text-slate-950 shadow-sm shadow-amber-500/20 transition hover:bg-amber-400"
          >
            <span
              className={`h-2 w-2 rounded-full sm:hidden ${
                projectorConnected ? 'bg-emerald-700' : 'bg-slate-900/45'
              }`}
            />
            <Monitor className="h-3.5 w-3.5" />
            <span>باز کردن پروژکتور</span>
            <ExternalLink className="hidden h-3 w-3 opacity-80 sm:inline" />
          </button>
        </div>
      </header>

      {isToolsOpen && <CeremonyTools onClose={() => setIsToolsOpen(false)} />}
      {isHelpOpen && <HelpGuide onClose={closeHelp} />}
      {isQuizOpen && <QuizPanel onClose={closeQuiz} />}

      <OfflineIndicator />
      <StorageErrorBanner />
      <PWAUpdateBanner />

      {(showStageMediaBar || showBgAudioBar || showStandbyAudioBar || showStandbyVideoBar) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/95 px-4 py-1.5 text-xs">
          {showStageMediaBar && activeStageMedia && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-purple-500/20 px-2 py-0.5 text-[11px] font-bold text-purple-200">
                <MonitorPlay className="h-3.5 w-3.5" />
                <span>در حال نمایش روی پرده: {activeStageMedia.name}</span>
              </span>

              {activeStageMedia.kind === 'video' && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setStageMediaPlaying(!stageMediaPlaying)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-[11px] font-bold text-slate-100 hover:bg-slate-700"
                  >
                    {stageMediaPlaying ? (
                      <>
                        <Pause className="h-3 w-3" />
                        <span>مکث</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" />
                        <span>پخش</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    title="پخش از ابتدا"
                    onClick={restartStageMedia}
                    className="rounded-lg bg-slate-800 p-1 text-slate-200 hover:bg-slate-700"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title={stageMediaMuted ? 'وصل صدا' : 'قطع صدا'}
                    onClick={() => setStageMediaMuted(!stageMediaMuted)}
                    className="rounded-lg bg-slate-800 p-1 text-slate-200 hover:bg-slate-700"
                  >
                    {stageMediaMuted ? (
                      <VolumeX className="h-3.5 w-3.5 text-rose-300" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5 text-amber-300" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={stageMediaVolume}
                    onChange={(e) => setStageMediaVolume(Number(e.target.value))}
                    className="h-1.5 w-20 cursor-pointer accent-purple-400"
                  />
                </div>
              )}

              {activeStageMedia.kind === 'image' &&
                activeStageMedia.autoReturnSec &&
                activeStageMedia.autoReturnSec > 0 && (
                  <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                    بازگشت خودکار: {activeStageMedia.autoReturnSec} ثانیه
                  </span>
                )}

              <button
                type="button"
                onClick={exitMediaMode}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-extrabold text-slate-950 transition hover:bg-amber-400"
              >
                <Undo2 className="h-3.5 w-3.5" />
                <span>بازگشت به ادامه دعا</span>
              </button>
            </div>
          )}

          {showBgAudioBar && activeAudioItem && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-200">
                <Music className="h-3.5 w-3.5" />
                <span>صوت پس‌زمینه: {activeAudioItem.name}</span>
              </span>
              {pausedAudioForVideo && (
                <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                  مکث موقت هنگام ویدئو
                </span>
              )}
              <button
                type="button"
                onClick={() => setActiveAudioPlaying(!activeAudioPlaying)}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-[11px] font-bold text-slate-100 hover:bg-slate-700"
              >
                {activeAudioPlaying ? (
                  <>
                    <Pause className="h-3 w-3" />
                    <span>مکث</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3" />
                    <span>پخش</span>
                  </>
                )}
              </button>
              <button
                type="button"
                title="تکرار صوت"
                onClick={() => setActiveAudioLoop(!activeAudioLoop)}
                className={`rounded-lg p-1 ${
                  activeAudioLoop
                    ? 'bg-emerald-500/20 text-emerald-200'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                <Repeat className="h-3.5 w-3.5" />
              </button>
              <div className="flex items-center gap-1">
                <Volume2 className="h-3.5 w-3.5 text-emerald-300" />
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={activeAudioVolume}
                  onChange={(e) => setActiveAudioVolume(Number(e.target.value))}
                  className="h-1.5 w-20 cursor-pointer accent-emerald-400"
                />
              </div>
              <button
                type="button"
                onClick={stopBackgroundAudio}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-500/20 px-2 py-1 text-[11px] font-bold text-rose-200 hover:bg-rose-500/30"
              >
                <Square className="h-3 w-3" />
                <span>قطع صوت</span>
              </button>
            </div>
          )}

          {showStandbyVideoBar && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-sky-500/15 px-2 py-0.5 text-[11px] font-bold text-sky-200">ویدئوی انتظار</span>
              <button type="button" onClick={() => setStandbyVideoPlaying(!standbyVideoPlaying)}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-[11px] font-bold text-slate-100 hover:bg-slate-700">
                {standbyVideoPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                <span>{standbyVideoPlaying ? 'مکث ویدئو' : 'پخش ویدئو'}</span>
              </button>
            </div>
          )}

          {showStandbyAudioBar && standbyAudioName && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-sky-500/15 px-2 py-0.5 text-[11px] font-bold text-sky-200">
                <Music className="h-3.5 w-3.5" />
                <span>صوت انتظار: {standbyAudioName}</span>
              </span>
              <button
                type="button"
                onClick={() => setStandbyAudioPlaying(!standbyAudioPlaying)}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-[11px] font-bold text-slate-100 hover:bg-slate-700"
              >
                {standbyAudioPlaying ? (
                  <>
                    <Pause className="h-3 w-3" />
                    <span>مکث</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3" />
                    <span>پخش</span>
                  </>
                )}
              </button>
              <button
                type="button"
                title="تکرار صوت انتظار"
                onClick={() => setStandbyAudioLoop(!standbyAudioLoop)}
                className={`rounded-lg p-1 ${
                  standbyAudioLoop
                    ? 'bg-sky-500/20 text-sky-200'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                <Repeat className="h-3.5 w-3.5" />
              </button>
              <div className="flex items-center gap-1">
                <Volume2 className="h-3.5 w-3.5 text-sky-300" />
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={standbyAudioVolume}
                  onChange={(e) => setStandbyAudioVolume(Number(e.target.value))}
                  className="h-1.5 w-20 cursor-pointer accent-sky-400"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {popupBlocked && !projectorConnected && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/40 bg-amber-500/12 px-4 py-2 text-xs text-amber-100">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
            <span>
              مرورگر پنجره بازشونده (Popup) را مسدود کرده است. می‌توانید پنجره پروژکتور را در یک تب جدید باز کنید یا لینک آن را کپی نمایید.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={projectorUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setPopupBlocked(false)}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 transition hover:bg-amber-400"
            >
              <ExternalLink className="h-3 w-3" />
              <span>باز کردن در تب جدید</span>
            </a>
            <button
              type="button"
              onClick={() => void handleCopyProjectorLink()}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-slate-900/80 px-2.5 py-1 text-[11px] font-semibold text-amber-200 transition hover:bg-slate-800"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span>کپی شد</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>کپی لینک پروژکتور</span>
                </>
              )}
            </button>
            <button
              type="button"
              aria-label="بستن اعلان"
              onClick={() => setPopupBlocked(false)}
              className="rounded-md p-1 text-amber-300/80 hover:bg-amber-500/20 hover:text-amber-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <main className="grid min-h-0 flex-1 grid-cols-1 grid-rows-1 lg:grid-cols-[260px_minmax(0,1fr)_360px] xl:grid-cols-[280px_minmax(0,1fr)_400px]">
        <div
          className={`min-h-0 lg:block ${
            mobileTab === 'library' ? 'block' : 'hidden'
          }`}
        >
          <LibrarySidebar
            onOpenAddModal={handleOpenAddModal}
            onEditDua={handleOpenEditModal}
            onDuplicateDua={(dua) => void handleDuplicateAndEdit(dua)}
          />
        </div>

        <div
          className={`min-h-0 lg:hidden ${
            mobileTab === 'media' ? 'flex flex-col bg-slate-900/75' : 'hidden'
          }`}
        >
          <MediaLibraryPanel />
        </div>

        <div
          className={`min-h-0 lg:block ${
            mobileTab === 'sequencer' ? 'block' : 'hidden'
          }`}
        >
          <VerseSequencer
            searchInputRef={verseSearchInputRef}
            onEditDua={handleOpenEditModal}
            onDuplicateDua={(dua) => void handleDuplicateAndEdit(dua)}
          />
        </div>

        <div
          className={`min-h-0 lg:block ${
            mobileTab === 'preview' ? 'block' : 'hidden'
          }`}
        >
          <PreviewPanel />
        </div>
      </main>

      <nav className="grid shrink-0 grid-cols-4 border-t border-slate-800 bg-slate-900/95 pb-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('sequencer')}
          className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-bold transition ${
            mobileTab === 'sequencer'
              ? 'border-t-2 border-amber-500 text-amber-300'
              : 'border-t-2 border-transparent text-slate-400'
          }`}
        >
          <Radio className="h-4 w-4" />
          <span>پخش زنده</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('library')}
          className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-bold transition ${
            mobileTab === 'library'
              ? 'border-t-2 border-amber-500 text-amber-300'
              : 'border-t-2 border-transparent text-slate-400'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>کتابخانه و صف</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('media')}
          className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-bold transition ${
            mobileTab === 'media'
              ? 'border-t-2 border-amber-500 text-amber-300'
              : 'border-t-2 border-transparent text-slate-400'
          }`}
        >
          <Film className="h-4 w-4" />
          <span>مدیا</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-bold transition ${
            mobileTab === 'preview'
              ? 'border-t-2 border-amber-500 text-amber-300'
              : 'border-t-2 border-transparent text-slate-400'
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>طراحی و پیش‌نمایش</span>
        </button>
      </nav>

      <CustomDuaModal
        open={isAddModalOpen}
        editingDua={editingDua}
        onClose={() => {
          setIsAddModalOpen(false)
          setEditingDua(null)
        }}
      />
    </div>
  )
}

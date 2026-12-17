import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Volume2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { WakeLockToggle } from '../components/common/WakeLockToggle'
import { ProjectorCanvas } from '../components/projector/ProjectorCanvas'
import { DEFAULT_DUAS } from '../data/defaultDuas'
import {
  useProjectorAssets,
  useProjectorReceiver,
} from '../hooks/useProjectorSync'
import type { PresentationState } from '../types/dua'

const FALLBACK_STATE: PresentationState = {
  duaId: DEFAULT_DUAS[0].id,
  verseIndex: 0,
  versesPerSlide: 1,
  showTranslation: true,
  showFrame: true,
  showHeaderMeta: true,
  displayMode: 'standby',
  quizIndex: 0,
  quizRevealed: false,
  fontScale: 1,
  persianFontScale: 1,
  arabicLineHeight: 1.72,
  persianLineHeight: 1.65,
  arabicFont: 'scheherazade',
  arabicColorOverride: null,
  persianColorOverride: null,
  textShadow: 'soft',
  slideAnimation: 'slide-up',
  animationSpeed: 'normal',
  themeId: 'mehrab-night',
  tickerEnabled: false,
  tickerText: '',
  standbyTitle: 'بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيمِ',
  standbySubtitle: 'سراج — آماده دریافت فرمان از پنجره اپراتور',
  standbyShowClock: false,
  standbyCountdownEndMs: null,
  standbyCountdownLabel: 'تا آغاز مراسم',
  standbyLayout: 'classic',
  standbyShowEmblem: true,
  standbyMediaBgKind: 'none',
  standbyMediaBgFit: 'cover',
  standbyMediaBgOverlay: 0.45,
  standbyMediaBgLoop: true,
  standbyMediaBgPlaying: false,
  standbyMediaBgMuted: true,
  standbyAudioName: null,
  standbyAudioPlaying: false,
  standbyAudioLoop: true,
  standbyAudioVolume: 0.8,
  activeStageMediaId: null,
  stageMediaPlaying: false,
  stageMediaMuted: false,
  stageMediaVolume: 0.9,
  stageMediaSeekVersion: 0,
  activeAudioId: null,
  activeAudioPlaying: false,
  activeAudioLoop: true,
  activeAudioVolume: 0.8,
  safeMargin: 0,
  backgroundEnabled: true,
  backgroundOverlay: 0.45,
  backgroundBlur: 0,
  backgroundFit: 'cover',
  logoEnabled: true,
  logoPosition: 'top-left',
  logoVisibility: 'always',
  logoSize: 10,
  logoOpacity: 0.9,
  slideOverrides: {},
  prayerMedia: {},
  prayerMediaPlaying: true,
  assetsRevision: 0,
}

export function ProjectorPage() {
  const { payload: syncedPayload, navigateSlide, notifyMediaEnded } =
    useProjectorReceiver()
  const presentation = syncedPayload?.state
    ? { ...FALLBACK_STATE, ...syncedPayload.state }
    : FALLBACK_STATE
  const activeDua = syncedPayload?.activeDua ?? DEFAULT_DUAS[0]
  const mediaAssets = useProjectorAssets(presentation.assetsRevision)

  const [controlsVisible, setControlsVisible] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [audioBlocked, setAudioBlocked] = useState(false)
  const [audioUnlockTick, setAudioUnlockTick] = useState(0)
  const idleTimerRef = useRef<number | null>(null)

  const handleAudioBlocked = useCallback(() => {
    setAudioBlocked(true)
  }, [])

  const handleAudioUnlocked = useCallback(() => {
    setAudioBlocked(false)
  }, [])

  const triggerAudioUnlock = useCallback(() => {
    setAudioUnlockTick((prev) => prev + 1)
    setAudioBlocked(false)
  }, [])

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {
      // Ignore fullscreen rejection
    }
  }, [])

  useEffect(() => {
    document.title = 'سراج | خروجی پروژکتور'

    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }

    const revealControls = () => {
      setControlsVisible(true)
      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current)
      }
      idleTimerRef.current = window.setTimeout(() => {
        setControlsVisible(false)
      }, 2500)
    }

    revealControls()
    window.addEventListener('mousemove', revealControls)
    window.addEventListener('touchstart', revealControls)
    document.addEventListener('fullscreenchange', handleFullscreenChange)

    return () => {
      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current)
      }
      window.removeEventListener('mousemove', revealControls)
      window.removeEventListener('touchstart', revealControls)
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return

      if (event.key === 'f' || event.key === 'F') {
        event.preventDefault()
        void toggleFullscreen()
        return
      }

      if (presentation.displayMode !== 'live') return

      if (
        event.key === ' ' ||
        event.key === 'Enter' ||
        event.key === 'ArrowDown' ||
        event.key === 'ArrowRight' ||
        event.key === 'PageDown'
      ) {
        if (
          event.target instanceof HTMLButtonElement &&
          (event.key === ' ' || event.key === 'Enter')
        ) {
          return
        }
        event.preventDefault()
        navigateSlide('next')
      } else if (
        event.key === 'ArrowUp' ||
        event.key === 'ArrowLeft' ||
        event.key === 'PageUp' ||
        event.key === 'Backspace'
      ) {
        event.preventDefault()
        navigateSlide('prev')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [navigateSlide, presentation.displayMode, toggleFullscreen])

  const isLiveMode = presentation.displayMode === 'live'

  return (
    <div
      onClick={() => {
        if (audioBlocked) {
          triggerAudioUnlock()
        }
        if (isLiveMode) {
          navigateSlide('next')
        }
      }}
      onContextMenu={(event) => {
        if (isLiveMode) {
          event.preventDefault()
          navigateSlide('prev')
        }
      }}
      className={`relative h-screen w-screen overflow-hidden bg-black select-none ${
        controlsVisible
          ? isLiveMode || audioBlocked
            ? 'cursor-pointer'
            : 'cursor-default'
          : 'cursor-none'
      }`}
    >
      <ProjectorCanvas
        presentation={presentation}
        activeDua={activeDua}
        assets={mediaAssets}
        audioUnlockTick={audioUnlockTick}
        onAudioBlocked={handleAudioBlocked}
        onAudioUnlocked={handleAudioUnlocked}
        onMediaEnded={notifyMediaEnded}
      />

      {audioBlocked && (
        <div
          onClick={(event) => {
            event.stopPropagation()
            triggerAudioUnlock()
          }}
          className="fixed right-1/2 bottom-6 z-50 translate-x-1/2"
        >
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full border border-amber-400/60 bg-slate-950/90 px-4 py-2 text-xs font-bold text-amber-200 shadow-xl backdrop-blur-md transition hover:bg-amber-500 hover:text-slate-950"
          >
            <Volume2 className="h-4 w-4 animate-pulse" />
            <span>برای پخش صدای رسانه در این پنجره کلیک کنید</span>
          </button>
        </div>
      )}

      <div
        onClick={(event) => event.stopPropagation()}
        className={`fixed top-4 left-4 z-50 flex items-center gap-2 transition-opacity duration-300 ${
          controlsVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {isLiveMode && (
          <div className="flex items-center gap-1 rounded-xl border border-white/15 bg-slate-900/80 p-1 backdrop-blur-md">
            <button
              type="button"
              title="اسلاید بعدی (کلیک / Space / جهت پایین)"
              onClick={(event) => {
                event.currentTarget.blur()
                navigateSlide('next')
              }}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-amber-200 transition hover:bg-slate-800"
            >
              <ChevronRight className="h-3.5 w-3.5" />
              <span>بعدی</span>
            </button>
            <button
              type="button"
              title="اسلاید قبلی (راست‌کلیک / جهت بالا)"
              onClick={(event) => {
                event.currentTarget.blur()
                navigateSlide('prev')
              }}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-200 transition hover:bg-slate-800"
            >
              <span>قبلی</span>
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <WakeLockToggle variant="floating" />

        <button
          type="button"
          onClick={(event) => {
            event.currentTarget.blur()
            void toggleFullscreen()
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-900/80 px-3 py-2 text-xs font-bold text-white backdrop-blur-md transition hover:bg-slate-800"
        >
          {isFullscreen ? (
            <>
              <Minimize2 className="h-3.5 w-3.5" />
              <span>خروج از تمام‌صفحه (F)</span>
            </>
          ) : (
            <>
              <Maximize2 className="h-3.5 w-3.5" />
              <span>تمام‌صفحه (F)</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}

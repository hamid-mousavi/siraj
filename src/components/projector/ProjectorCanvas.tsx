import { useEffect, useRef, useState } from 'react'
import { DEFAULT_MOKEB_LOGO_URL } from '../../data/brandAssets'
import { THEMES } from '../../data/themes'
import { ALAVI_QUIZ } from '../../data/alaviQuiz'
import {
  STANDBY_AUDIO_BLOB_KEY,
  STANDBY_BG_BLOB_KEY,
} from '../../services/assetsDatabase'
import type {
  AnimationSpeed,
  Dua,
  LogoPosition,
  MediaEntranceEffect,
  PresentationState,
  SlideTransitionEffect,
  StoredMediaAssets,
  TextShadowIntensity,
  Verse,
} from '../../types/dua'
import { getPrayerMediaKey, getSlideOverrideKey } from '../../utils/slideOverrides'

interface ProjectorCanvasProps {
  presentation: PresentationState
  activeDua: Dua | null
  assets?: StoredMediaAssets
  overrideVerseIndex?: number
  overrideDisplayMode?: PresentationState['displayMode']
  disableAnimation?: boolean
  isPreview?: boolean
  audioUnlockTick?: number
  onAudioBlocked?: () => void
  onAudioUnlocked?: () => void
  onMediaEnded?: (target: 'stage' | 'audio' | 'standby-audio' | 'standby-video') => void
  className?: string
}

function getSpeedClass(speed: AnimationSpeed): string {
  if (speed === 'fast') return 'anim-dur-fast'
  if (speed === 'slow') return 'anim-dur-slow'
  return 'anim-dur-normal'
}

function getSlideContainerAnimationClass(
  effect: SlideTransitionEffect,
  disableAnimation: boolean,
): string {
  if (disableAnimation || effect === 'none' || effect === 'stagger') return ''
  if (effect === 'fade') return 'animate-slide-fade'
  if (effect === 'zoom') return 'animate-slide-zoom'
  return 'animate-slide-up'
}

function getMediaEntranceAnimationClass(
  effect: MediaEntranceEffect | undefined,
  disableAnimation: boolean,
): string {
  if (disableAnimation || effect === 'none') return ''
  if (effect === 'zoom') return 'animate-slide-zoom'
  return 'animate-slide-fade'
}

function getTextShadowValue(
  intensity: TextShadowIntensity,
  isTranslation = false,
): string | undefined {
  if (intensity === 'none') return undefined
  if (intensity === 'strong') {
    return isTranslation
      ? '0 3px 16px rgba(0,0,0,0.95), 0 1px 4px rgba(0,0,0,0.9)'
      : '0 4px 24px rgba(0,0,0,0.95), 0 2px 6px rgba(0,0,0,0.9)'
  }
  return isTranslation
    ? '0 2px 12px rgba(0,0,0,0.65)'
    : '0 4px 20px rgba(0,0,0,0.65)'
}

function toPersianDigits(input: number | string): string {
  const digits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']
  return String(input).replace(/\d/g, (digit) => digits[Number(digit)])
}

function formatClockTime(ms: number): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms))
  } catch {
    const date = new Date(ms)
    return toPersianDigits(
      `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`,
    )
  }
}

function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')
  if (hours > 0) {
    return toPersianDigits(`${String(hours).padStart(2, '0')}:${mm}:${ss}`)
  }
  return toPersianDigits(`${mm}:${ss}`)
}

function resolveArabicFont(
  arabicFont: string,
  assets?: StoredMediaAssets,
): { className: string; styleFontFamily?: string } {
  switch (arabicFont) {
    case 'scheherazade':
      return { className: 'font-arabic-quran' }
    case 'amiri':
      return { className: 'font-arabic-naskh' }
    case 'noto-naskh':
      return { className: 'font-arabic-noto' }
    case 'vazirmatn':
      return { className: 'font-persian' }
    default: {
      const custom = assets?.customFonts.find((f) => f.fontFamily === arabicFont)
      if (custom) {
        return {
          className: '',
          styleFontFamily: `"${custom.fontFamily}", "Scheherazade New", serif`,
        }
      }
      return { className: 'font-arabic-quran' }
    }
  }
}

function getLogoPlacementClasses(
  position: LogoPosition,
  hasTicker: boolean,
  hasTopMeta: boolean,
): string {
  const topOffset = hasTopMeta ? 'top-[9.2cqh]' : 'top-[5.2cqh]'
  const bottomOffset = hasTicker ? 'bottom-[10.2cqh]' : 'bottom-[5.2cqh]'

  switch (position) {
    case 'top-right':
      return `${topOffset} right-[5.5cqw]`
    case 'top-center':
      return `${topOffset} left-1/2 -translate-x-1/2`
    case 'top-left':
      return `${topOffset} left-[5.5cqw]`
    case 'bottom-right':
      return `${bottomOffset} right-[5.5cqw]`
    case 'bottom-center':
      return `${bottomOffset} left-1/2 -translate-x-1/2`
    case 'bottom-left':
      return `${bottomOffset} left-[5.5cqw]`
  }
}

export function ProjectorCanvas({
  presentation,
  activeDua,
  assets,
  overrideVerseIndex,
  overrideDisplayMode,
  disableAnimation = false,
  isPreview = false,
  audioUnlockTick = 0,
  onAudioBlocked,
  onAudioUnlocked,
  onMediaEnded,
  className = '',
}: ProjectorCanvasProps) {
  const displayMode = overrideDisplayMode ?? presentation.displayMode
  const verseIndex = overrideVerseIndex ?? presentation.verseIndex

  const needsLiveTick =
    displayMode === 'standby' &&
    (Boolean(presentation.standbyShowClock) ||
      presentation.standbyCountdownEndMs !== null ||
      presentation.standbyLayout === 'clock-focus')
  const [nowMs, setNowMs] = useState<number>(() => Date.now())

  useEffect(() => {
    if (!needsLiveTick) return
    const timer = window.setInterval(() => {
      setNowMs(Date.now())
    }, 500)
    return () => window.clearInterval(timer)
  }, [needsLiveTick])

  const prayerVideoRef = useRef<HTMLVideoElement | null>(null)
  const prayerAudioRef = useRef<HTMLAudioElement | null>(null)
  const verseAudioRef = useRef<HTMLAudioElement | null>(null)
  const standbyVideoRef = useRef<HTMLVideoElement | null>(null)
  const stageVideoRef = useRef<HTMLVideoElement | null>(null)
  const bgAudioRef = useRef<HTMLAudioElement | null>(null)
  const standbyAudioRef = useRef<HTMLAudioElement | null>(null)
  const lastStageSeekVersionRef = useRef<number>(presentation.stageMediaSeekVersion)
  const lastStageMediaIdRef = useRef<string | null>(presentation.activeStageMediaId)

  const standbyBgUrl =
    displayMode === 'standby' && presentation.standbyMediaBgKind !== 'none'
      ? assets?.mediaUrls?.[STANDBY_BG_BLOB_KEY]
      : undefined
  const standbyBgIsVideo = Boolean(
    standbyBgUrl && presentation.standbyMediaBgKind === 'video',
  )

  const activeStageMedia =
    presentation.activeStageMediaId && assets?.mediaLibrary
      ? assets.mediaLibrary.find((item) => item.id === presentation.activeStageMediaId)
      : undefined
  const stageMediaUrl =
    activeStageMedia && assets?.mediaUrls
      ? assets.mediaUrls[activeStageMedia.id]
      : undefined

  const activeBgAudioItem =
    presentation.activeAudioId && assets?.mediaLibrary
      ? assets.mediaLibrary.find(
          (item) => item.id === presentation.activeAudioId && item.kind === 'audio',
        )
      : undefined
  const bgAudioUrl =
    !isPreview && activeBgAudioItem && assets?.mediaUrls
      ? assets.mediaUrls[activeBgAudioItem.id]
      : undefined

  const standbyAudioUrl =
    !isPreview && presentation.standbyAudioName && assets?.mediaUrls
      ? assets.mediaUrls[STANDBY_AUDIO_BLOB_KEY]
      : undefined

  const currentVerse = activeDua?.verses[verseIndex]
  const prayerSettings = activeDua ? presentation.prayerMedia?.[getPrayerMediaKey(activeDua.id)] : undefined
  const verseSettings = activeDua && currentVerse ? presentation.prayerMedia?.[getPrayerMediaKey(activeDua.id, currentVerse.id)] : undefined
  const findMedia = (id: string | undefined, kind: 'audio' | 'video') =>
    id ? assets?.mediaLibrary.find((item) => item.id === id && item.kind === kind && assets.mediaUrls[id]) : undefined
  const prayerAudio = findMedia(prayerSettings?.audioId, 'audio')
  const verseAudio = findMedia(verseSettings?.audioId, 'audio')
  const prayerAudioUrl = prayerAudio ? assets?.mediaUrls[prayerAudio.id] : undefined
  const verseAudioUrl = verseAudio ? assets?.mediaUrls[verseAudio.id] : undefined
  const verseVideo = findMedia(verseSettings?.videoId, 'video')
  const prayerVideo = findMedia(prayerSettings?.videoId, 'video')
  const currentOverrideKey = activeDua && currentVerse ? getSlideOverrideKey(activeDua.id, currentVerse.id) : null
  const hasVerseImage = Boolean(currentOverrideKey && presentation.slideOverrides?.[currentOverrideKey]?.hasCustomBackground && assets?.slideBackgrounds[currentOverrideKey])
  // A verse-specific image overrides the prayer-wide video; verse video wins over both.
  const selectedVideo = verseVideo ?? (hasVerseImage ? undefined : prayerVideo)
  const prayerVideoUrl = selectedVideo ? assets?.mediaUrls[selectedVideo.id] : undefined
  const hasPrayerAudio = Boolean(prayerAudioUrl || verseAudioUrl)
  const mutePrayerVideo = Boolean(isPreview || hasPrayerAudio || (bgAudioUrl && presentation.activeAudioPlaying))

  useEffect(() => {
    const audio = prayerAudioRef.current
    if (!audio || !prayerAudioUrl || isPreview) return
    audio.loop = prayerAudio?.loop ?? true
    audio.volume = prayerAudio?.volume ?? 1
    if (displayMode === 'live' && presentation.prayerMediaPlaying && !verseAudioUrl) {
      void audio.play().then(() => onAudioUnlocked?.()).catch((error: unknown) => {
        if (error instanceof Error && error.name === 'NotAllowedError') onAudioBlocked?.()
      })
    } else audio.pause()
    return () => audio.pause()
  }, [activeDua?.id, prayerAudioUrl, prayerAudio?.loop, prayerAudio?.volume, verseAudioUrl, displayMode, presentation.prayerMediaPlaying, isPreview, audioUnlockTick, onAudioBlocked, onAudioUnlocked])

  useEffect(() => {
    const audio = verseAudioRef.current
    if (!audio || !verseAudioUrl || isPreview) return
    audio.loop = verseAudio?.loop ?? true
    audio.volume = verseAudio?.volume ?? 1
    if (displayMode === 'live' && presentation.prayerMediaPlaying) {
      void audio.play().then(() => onAudioUnlocked?.()).catch((error: unknown) => {
        if (error instanceof Error && error.name === 'NotAllowedError') onAudioBlocked?.()
      })
    } else audio.pause()
    return () => audio.pause()
  }, [activeDua?.id, currentVerse?.id, verseAudioUrl, verseAudio?.loop, verseAudio?.volume, displayMode, presentation.prayerMediaPlaying, isPreview, audioUnlockTick, onAudioBlocked, onAudioUnlocked])

  useEffect(() => {
    const video = prayerVideoRef.current
    if (!video || !prayerVideoUrl) return
    video.muted = mutePrayerVideo
    video.loop = selectedVideo?.loop ?? true
    video.volume = selectedVideo?.volume ?? 1
    if (displayMode === 'live' && presentation.prayerMediaPlaying) {
      void video.play().then(() => { if (!mutePrayerVideo) onAudioUnlocked?.() }).catch((error: unknown) => {
        if (!mutePrayerVideo && error instanceof Error && error.name === 'NotAllowedError') onAudioBlocked?.()
      })
    } else video.pause()
    return () => video.pause()
  }, [prayerVideoUrl, selectedVideo?.loop, selectedVideo?.volume, mutePrayerVideo, displayMode, presentation.prayerMediaPlaying, audioUnlockTick, onAudioBlocked, onAudioUnlocked])

  // Sync Standby Background Video
  useEffect(() => {
    const video = standbyVideoRef.current
    if (!video || !standbyBgIsVideo) return
    const muted = Boolean(isPreview || presentation.standbyMediaBgMuted)
    video.muted = muted
    video.loop = presentation.standbyMediaBgLoop
    if (displayMode === 'standby' && presentation.standbyMediaBgPlaying) {
      video
        .play()
        .then(() => {
          if (!isPreview && !muted) onAudioUnlocked?.()
        })
        .catch((err: unknown) => {
          if (!isPreview && !muted && err instanceof Error && err.name === 'NotAllowedError') {
            onAudioBlocked?.()
          }
        })
    } else {
      video.pause()
    }
    return () => video.pause()
  }, [
    displayMode,
    standbyBgIsVideo,
    standbyBgUrl,
    isPreview,
    presentation.standbyMediaBgMuted,
    presentation.standbyMediaBgLoop,
    presentation.standbyMediaBgPlaying,
    audioUnlockTick,
    onAudioBlocked,
    onAudioUnlocked,
  ])

  // Sync Stage Video (displayMode === 'media')
  useEffect(() => {
    const video = stageVideoRef.current
    if (!video || activeStageMedia?.kind !== 'video' || !stageMediaUrl) return

    const seekChanged =
      lastStageSeekVersionRef.current !== presentation.stageMediaSeekVersion ||
      lastStageMediaIdRef.current !== presentation.activeStageMediaId
    if (seekChanged) {
      lastStageSeekVersionRef.current = presentation.stageMediaSeekVersion
      lastStageMediaIdRef.current = presentation.activeStageMediaId
      try {
        video.currentTime = 0
      } catch {
        // Ignore seek errors before metadata loads
      }
    }

    const muted = Boolean(isPreview || presentation.stageMediaMuted)
    video.muted = muted
    video.loop = activeStageMedia.loop
    video.volume = presentation.stageMediaVolume

    if (displayMode === 'media' && presentation.stageMediaPlaying) {
      video
        .play()
        .then(() => {
          if (!isPreview && !muted) onAudioUnlocked?.()
        })
        .catch((err: unknown) => {
          if (!isPreview && !muted && err instanceof Error && err.name === 'NotAllowedError') {
            onAudioBlocked?.()
          }
        })
    } else {
      video.pause()
    }
    return () => video.pause()
  }, [
    displayMode,
    activeStageMedia,
    stageMediaUrl,
    isPreview,
    presentation.activeStageMediaId,
    presentation.stageMediaPlaying,
    presentation.stageMediaMuted,
    presentation.stageMediaVolume,
    presentation.stageMediaSeekVersion,
    audioUnlockTick,
    onAudioBlocked,
    onAudioUnlocked,
  ])

  // Sync Live Background Audio
  useEffect(() => {
    const audio = bgAudioRef.current
    if (!audio || isPreview || !bgAudioUrl) return
    audio.loop = presentation.activeAudioLoop
    audio.volume = presentation.activeAudioVolume

    if (displayMode === 'live' && presentation.activeAudioPlaying && !hasPrayerAudio) {
      audio
        .play()
        .then(() => onAudioUnlocked?.())
        .catch((err: unknown) => {
          if (err instanceof Error && err.name === 'NotAllowedError') {
            onAudioBlocked?.()
          }
        })
    } else {
      audio.pause()
    }
    return () => audio.pause()
  }, [
    isPreview,
    bgAudioUrl,
    displayMode,
    presentation.activeAudioPlaying,
    hasPrayerAudio,
    presentation.activeAudioLoop,
    presentation.activeAudioVolume,
    audioUnlockTick,
    onAudioBlocked,
    onAudioUnlocked,
  ])

  // Sync Standby Audio
  useEffect(() => {
    const audio = standbyAudioRef.current
    if (!audio || isPreview || !standbyAudioUrl) return
    audio.loop = presentation.standbyAudioLoop
    audio.volume = presentation.standbyAudioVolume

    if (displayMode === 'standby' && presentation.standbyAudioPlaying) {
      audio
        .play()
        .then(() => onAudioUnlocked?.())
        .catch((err: unknown) => {
          if (err instanceof Error && err.name === 'NotAllowedError') {
            onAudioBlocked?.()
          }
        })
    } else {
      audio.pause()
    }
    return () => audio.pause()
  }, [
    isPreview,
    standbyAudioUrl,
    displayMode,
    presentation.standbyAudioPlaying,
    presentation.standbyAudioLoop,
    presentation.standbyAudioVolume,
    audioUnlockTick,
    onAudioBlocked,
    onAudioUnlocked,
  ])

  if (displayMode === 'quiz') {
    const index = Math.max(0, Math.min(ALAVI_QUIZ.length - 1, Math.trunc(presentation.quizIndex || 0)))
    const question = ALAVI_QUIZ[index]
    const theme = THEMES[presentation.themeId] ?? THEMES['mehrab-night']
    return (
      <div dir="rtl" style={{ background: theme.backgroundStyle, color: theme.arabicColor }} className={`projector-container relative h-full w-full overflow-hidden ${className}`}>
        <div style={{ borderColor: theme.borderColor }} className="absolute inset-[3cqh] flex flex-col justify-center gap-[3cqh] overflow-hidden rounded-[2cqh] border p-[5cqh]">
          <div style={{ color: theme.accentColor, fontSize: '3cqh' }} className="font-bold">مسابقه جشن علوی · سؤال {index + 1} از {ALAVI_QUIZ.length}</div>
          <h2 style={{ fontSize: '5cqh', lineHeight: 1.5 }} className="font-bold">{question.question}</h2>
          <div className="grid grid-cols-2 gap-[2cqh]">
            {question.options.map((option, i) => {
              const correct = presentation.quizRevealed && i === question.answer
              return <div key={option} style={{ fontSize: '3.6cqh', borderColor: correct ? '#f6c759' : theme.borderColor, backgroundColor: correct ? 'rgba(10, 130, 78, .75)' : 'rgba(0, 0, 0, .28)' }} className="rounded-[1cqh] border px-[2cqw] py-[1.5cqh] font-bold"><span style={{ color: theme.accentColor }} className="ml-[1cqw]">{['الف', 'ب', 'ج', 'د'][i]})</span>{option}{correct ? ' ✓' : ''}</div>
            })}
          </div>
          {presentation.quizRevealed && <p style={{ color: theme.persianColor, fontSize: '2.8cqh', lineHeight: 1.5 }}>{question.explanation}</p>}
        </div>
      </div>
    )
  }

  if (displayMode === 'blackout') {
    return (
      <div
        className={`projector-container relative h-full w-full overflow-hidden bg-black select-none ${className}`}
      />
    )
  }

  const verses: Verse[] = activeDua
    ? activeDua.verses.slice(verseIndex, verseIndex + presentation.versesPerSlide)
    : []

  const primaryVerse = verses[0]
  const overrideKey =
    activeDua && primaryVerse
      ? getSlideOverrideKey(activeDua.id, primaryVerse.id)
      : null
  const activeOverride =
    displayMode === 'live' && overrideKey
      ? presentation.slideOverrides?.[overrideKey]
      : undefined

  const theme =
    THEMES[activeOverride?.themeId ?? presentation.themeId] ??
    THEMES['mehrab-night']

  const effectiveArabicColor =
    activeOverride?.arabicColor ||
    presentation.arabicColorOverride ||
    theme.arabicColor
  const effectivePersianColor =
    activeOverride?.persianColor ||
    presentation.persianColorOverride ||
    theme.persianColor
  const overrideFontMultiplier = activeOverride?.fontScaleMultiplier ?? 1

  const textShadowLevel: TextShadowIntensity = presentation.textShadow ?? 'soft'
  const arabicTextShadow = getTextShadowValue(textShadowLevel, false)
  const persianTextShadow = getTextShadowValue(textShadowLevel, true)

  const slideAnimation: SlideTransitionEffect =
    presentation.slideAnimation ?? 'slide-up'
  const animationSpeed: AnimationSpeed = presentation.animationSpeed ?? 'normal'
  const speedClass = getSpeedClass(animationSpeed)
  const containerAnimClass = getSlideContainerAnimationClass(
    slideAnimation,
    disableAnimation,
  )
  const isStaggerAnim = !disableAnimation && slideAnimation === 'stagger'

  const totalVerses = activeDua?.verses.length ?? 0
  const slideKey = `${activeDua?.id ?? 'none'}-${verseIndex}-${presentation.versesPerSlide}`

  const densityMultiplier =
    presentation.versesPerSlide === 1
      ? 1
      : presentation.versesPerSlide === 2
        ? 0.76
        : 0.6

  const totalArabicChars = verses.reduce((sum, verse) => sum + verse.arabic.length, 0)
  const totalPersianChars = presentation.showTranslation
    ? verses.reduce((sum, verse) => sum + (verse.persian?.length ?? 0), 0)
    : 0
  const effectiveChars = totalArabicChars + totalPersianChars * 0.45
  const lengthThreshold =
    presentation.versesPerSlide === 1 ? 95 : presentation.versesPerSlide === 2 ? 150 : 190
  const lengthMultiplier =
    effectiveChars > lengthThreshold
      ? Math.max(0.55, Math.min(1, Math.pow(lengthThreshold / effectiveChars, 0.42)))
      : 1

  const translationMultiplier = presentation.showTranslation ? 0.94 : 1.08
  const arabicFontSize = (
    7.4 *
    densityMultiplier *
    translationMultiplier *
    lengthMultiplier *
    presentation.fontScale *
    overrideFontMultiplier
  ).toFixed(2)
  const persianFontSize = (
    3.45 *
    densityMultiplier *
    lengthMultiplier *
    (presentation.persianFontScale ?? 1) *
    overrideFontMultiplier
  ).toFixed(2)

  const arabicLineHeight = presentation.arabicLineHeight ?? 1.72
  const persianLineHeight = presentation.persianLineHeight ?? 1.65
  const resolvedFont = resolveArabicFont(presentation.arabicFont, assets)

  const trimmedTicker = presentation.tickerText.trim()
  const tickerActive = Boolean(presentation.tickerEnabled && trimmedTicker)
  const tickerDuration = Math.max(
    12,
    Math.min(45, Math.round(12 + trimmedTicker.length * 0.18)),
  )

  const slideBgDataUrl =
    activeOverride?.hasCustomBackground && overrideKey
      ? assets?.slideBackgrounds?.[overrideKey]
      : undefined
  const activeBgDataUrl =
    displayMode === 'media' || standbyBgUrl || (displayMode === 'live' && prayerVideoUrl)
      ? null
      : slideBgDataUrl ||
        (presentation.backgroundEnabled ? assets?.backgroundDataUrl : null)
  const activeBgOverlay = slideBgDataUrl
    ? (activeOverride?.backgroundOverlay ?? presentation.backgroundOverlay)
    : presentation.backgroundOverlay
  const activeBgFit = slideBgDataUrl
    ? (activeOverride?.backgroundFit ?? presentation.backgroundFit)
    : presentation.backgroundFit

  const effectiveLogoSrc = assets?.logoDataUrl || DEFAULT_MOKEB_LOGO_URL

  const showLogo = Boolean(
    presentation.logoEnabled &&
      effectiveLogoSrc &&
      (presentation.logoVisibility === 'always' || displayMode === 'standby') &&
      (displayMode !== 'media' || presentation.logoVisibility === 'always'),
  )
  const hasTopMeta = Boolean(
    displayMode === 'live' && presentation.showHeaderMeta && activeDua,
  )

  const safeMargin = presentation.safeMargin ?? 0
  const hasCountdown =
    displayMode === 'standby' && presentation.standbyCountdownEndMs !== null
  const remainingMs =
    hasCountdown && presentation.standbyCountdownEndMs !== null
      ? Math.max(0, presentation.standbyCountdownEndMs - nowMs)
      : 0

  const standbyLayout = presentation.standbyLayout ?? 'classic'
  const mediaBackdropIsTheme =
    displayMode === 'media' && activeStageMedia?.backdropStyle === 'theme'
  const mediaEntranceClass = getMediaEntranceAnimationClass(
    activeStageMedia?.entranceEffect,
    disableAnimation,
  )

  return (
    <div
      dir="rtl"
      style={{
        background:
          displayMode === 'media' && !mediaBackdropIsTheme
            ? '#05070c'
            : theme.backgroundStyle,
      }}
      className={`projector-container relative h-full w-full overflow-hidden select-none ${speedClass} ${className}`}
    >
      {!isPreview && prayerAudioUrl && <audio key={activeDua?.id} ref={prayerAudioRef} src={prayerAudioUrl} preload="auto" />}
      {!isPreview && verseAudioUrl && <audio key={activeDua && currentVerse ? getPrayerMediaKey(activeDua.id, currentVerse.id) : undefined} ref={verseAudioRef} src={verseAudioUrl} preload="auto" />}
      {displayMode === 'live' && prayerVideoUrl && (
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-black">
          <video ref={prayerVideoRef} src={prayerVideoUrl} playsInline muted={mutePrayerVideo}
            className={`h-full w-full ${selectedVideo?.fit === 'contain' ? 'object-contain' : 'object-cover'}`} />
          <div className="absolute inset-0" style={{ backgroundColor: `rgba(0, 0, 0, ${presentation.backgroundOverlay})` }} />
        </div>
      )}
      {!isPreview && bgAudioUrl && (
        <audio
          ref={bgAudioRef}
          src={bgAudioUrl}
          preload="auto"
          onEnded={() => {
            if (!presentation.activeAudioLoop) {
              onMediaEnded?.('audio')
            }
          }}
        />
      )}

      {!isPreview && standbyAudioUrl && (
        <audio
          ref={standbyAudioRef}
          src={standbyAudioUrl}
          preload="auto"
          onEnded={() => {
            if (!presentation.standbyAudioLoop) {
              onMediaEnded?.('standby-audio')
            }
          }}
        />
      )}

      {standbyBgUrl && displayMode === 'standby' && (
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-black">
          {standbyBgIsVideo ? (
            <video
              ref={standbyVideoRef}
              src={standbyBgUrl}
              playsInline
              onEnded={() => {
                if (!isPreview && !presentation.standbyMediaBgLoop) onMediaEnded?.('standby-video')
              }}
              loop={presentation.standbyMediaBgLoop}
              muted={Boolean(isPreview || presentation.standbyMediaBgMuted)}
              className={`h-full w-full ${
                presentation.standbyMediaBgFit === 'contain'
                  ? 'object-contain'
                  : 'object-cover'
              }`}
            />
          ) : (
            <img
              src={standbyBgUrl}
              alt=""
              className={`h-full w-full ${
                presentation.standbyMediaBgFit === 'contain'
                  ? 'object-contain'
                  : 'object-cover'
              }`}
            />
          )}
          <div
            style={{
              backgroundColor: `rgba(0, 0, 0, ${presentation.standbyMediaBgOverlay ?? 0.45})`,
            }}
            className="absolute inset-0"
          />
        </div>
      )}

      {activeBgDataUrl && (
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <img
            src={activeBgDataUrl}
            alt=""
            style={{
              filter:
                presentation.backgroundBlur > 0
                  ? `blur(${presentation.backgroundBlur}px)`
                  : undefined,
              transform:
                presentation.backgroundBlur > 0 ? 'scale(1.06)' : undefined,
            }}
            className={`h-full w-full ${
              activeBgFit === 'contain' ? 'object-contain' : 'object-cover'
            }`}
          />
          <div
            style={{
              backgroundColor: `rgba(0, 0, 0, ${activeBgOverlay})`,
            }}
            className="absolute inset-0"
          />
        </div>
      )}

      <div
        style={
          safeMargin > 0
            ? {
                inset: `${(safeMargin * 0.75).toFixed(2)}cqh ${safeMargin.toFixed(2)}cqw`,
              }
            : undefined
        }
        className="absolute inset-0 z-10 flex flex-col overflow-hidden"
      >
        {presentation.showFrame && displayMode !== 'media' && (
          <>
            <div
              style={{ borderColor: theme.borderColor }}
              className="pointer-events-none absolute inset-[3.2cqh] z-[5] rounded-[2cqh] border"
            />
            <div
              style={{ borderColor: theme.borderColor }}
              className="pointer-events-none absolute inset-[4.3cqh] z-[5] rounded-[1.4cqh] border opacity-45"
            />
          </>
        )}

        {showLogo && effectiveLogoSrc && (
          <div
            style={{ opacity: presentation.logoOpacity }}
            className={`pointer-events-none absolute z-15 ${getLogoPlacementClasses(
              presentation.logoPosition,
              tickerActive,
              hasTopMeta,
            )}`}
          >
            <img
              src={effectiveLogoSrc}
              alt="موکب فاطمة الزهراء"
              style={{
                height: `${presentation.logoSize}cqh`,
                maxWidth: `${(presentation.logoSize * 2.6).toFixed(1)}cqh`,
              }}
              className="w-auto object-contain drop-shadow-[0_3px_14px_rgba(0,0,0,0.65)]"
            />
          </div>
        )}

        {displayMode === 'media' ? (
          <div
            className={`relative z-10 flex flex-1 items-center justify-center overflow-hidden ${
              mediaBackdropIsTheme ? 'bg-transparent' : 'bg-black'
            }`}
          >
            {activeStageMedia && stageMediaUrl ? (
              activeStageMedia.kind === 'video' ? (
                <video
                  key={activeStageMedia.id}
                  ref={stageVideoRef}
                  src={stageMediaUrl}
                  playsInline
                  loop={activeStageMedia.loop}
                  muted={Boolean(isPreview || presentation.stageMediaMuted)}
                  onEnded={() => {
                    if (!isPreview && !activeStageMedia.loop) {
                      onMediaEnded?.('stage')
                    }
                  }}
                  className={`h-full w-full ${
                    activeStageMedia.fit === 'cover' ? 'object-cover' : 'object-contain'
                  } ${mediaEntranceClass}`}
                />
              ) : (
                <img
                  key={activeStageMedia.id}
                  src={stageMediaUrl}
                  alt={activeStageMedia.name}
                  className={`h-full w-full ${
                    activeStageMedia.fit === 'cover' ? 'object-cover' : 'object-contain'
                  } ${mediaEntranceClass}`}
                />
              )
            ) : (
              <p
                style={{ color: theme.metaText }}
                className="font-persian text-[3.2cqh]"
              >
                فایل رسانه‌ای برای پخش انتخاب نشده است
              </p>
            )}

            {activeStageMedia?.caption.trim() && (
              <div
                style={{
                  backgroundColor: theme.tickerBg,
                  borderColor: theme.borderColor,
                  color: effectiveArabicColor,
                  textShadow: persianTextShadow,
                }}
                className={`font-persian pointer-events-none absolute right-[6cqw] left-[6cqw] mx-auto max-w-[82cqw] rounded-[1.4cqh] border px-[3cqw] py-[1.4cqh] text-center text-[3.1cqh] font-bold backdrop-blur-md ${
                  activeStageMedia.captionPosition === 'top'
                    ? 'top-[4cqh]'
                    : 'bottom-[4cqh]'
                }`}
              >
                {activeStageMedia.caption}
              </div>
            )}
          </div>
        ) : displayMode === 'standby' ? (
          <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-[8cqw] text-center">
            {standbyLayout === 'ornate' ? (
              <div
                style={{
                  borderColor: theme.borderColor,
                  backgroundColor: theme.tickerBg,
                }}
                className="flex max-w-[84cqw] flex-col items-center rounded-[2.4cqh] border px-[5.5cqw] py-[4.5cqh] shadow-2xl backdrop-blur-md"
              >
                <div className="mb-[1.8cqh] flex items-center gap-[2cqw] opacity-80">
                  <span
                    style={{ backgroundColor: theme.borderColor }}
                    className="h-[1px] w-[10cqw]"
                  />
                  <span style={{ color: theme.accentColor }} className="text-[2.4cqh]">
                    ✦
                  </span>
                  <span
                    style={{ backgroundColor: theme.borderColor }}
                    className="h-[1px] w-[10cqw]"
                  />
                </div>
                <p
                  style={{
                    color: effectiveArabicColor,
                    fontSize: `${(7.4 * presentation.fontScale).toFixed(2)}cqh`,
                    lineHeight: arabicLineHeight,
                    fontFamily: resolvedFont.styleFontFamily,
                    textShadow: arabicTextShadow,
                  }}
                  className={`${resolvedFont.className} whitespace-pre-line font-bold`}
                >
                  {presentation.standbyTitle || 'بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيمِ'}
                </p>
                {presentation.standbySubtitle && (
                  <p
                    style={{
                      color: effectivePersianColor,
                      fontSize: `${(3.2 * (presentation.persianFontScale ?? 1)).toFixed(2)}cqh`,
                      lineHeight: persianLineHeight,
                      textShadow: persianTextShadow,
                    }}
                    className="font-persian mt-[1.8cqh] whitespace-pre-line font-medium opacity-95"
                  >
                    {presentation.standbySubtitle}
                  </p>
                )}
                {(presentation.standbyShowClock || hasCountdown) && (
                  <div className="mt-[3cqh] flex flex-wrap items-center justify-center gap-[2.5cqw]">
                    {presentation.standbyShowClock && (
                      <div
                        style={{
                          borderColor: theme.borderColor,
                          color: effectiveArabicColor,
                        }}
                        className="font-persian flex items-baseline gap-[1.4cqw] rounded-[1.4cqh] border bg-black/25 px-[2.6cqw] py-[1cqh]"
                      >
                        <span
                          style={{ color: theme.metaText }}
                          className="text-[2.1cqh] font-medium"
                        >
                          ساعت
                        </span>
                        <span className="text-[4cqh] font-bold tabular-nums">
                          {formatClockTime(nowMs)}
                        </span>
                      </div>
                    )}
                    {hasCountdown && (
                      <div
                        style={{
                          borderColor: theme.accentColor,
                          color: effectivePersianColor,
                        }}
                        className="font-persian flex items-baseline gap-[1.5cqw] rounded-[1.4cqh] border bg-black/25 px-[2.8cqw] py-[1cqh]"
                      >
                        {presentation.standbyCountdownLabel.trim() && (
                          <span
                            style={{ color: theme.metaText }}
                            className="text-[2.1cqh] font-medium"
                          >
                            {presentation.standbyCountdownLabel}
                          </span>
                        )}
                        <span
                          dir="ltr"
                          className="text-[4.2cqh] font-extrabold tabular-nums"
                        >
                          {formatCountdown(remainingMs)}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : standbyLayout === 'clock-focus' ? (
              <div className="flex flex-col items-center">
                <div className="mb-[2.8cqh] flex flex-wrap items-center justify-center gap-[3cqw]">
                  <div
                    style={{
                      borderColor: theme.borderColor,
                      backgroundColor: theme.tickerBg,
                      color: effectiveArabicColor,
                      textShadow: arabicTextShadow,
                    }}
                    className="font-persian rounded-[2cqh] border px-[4.2cqw] py-[1.6cqh] backdrop-blur-md"
                  >
                    <span className="text-[8.8cqh] leading-none font-extrabold tabular-nums">
                      {formatClockTime(nowMs)}
                    </span>
                  </div>
                  {hasCountdown && (
                    <div
                      style={{
                        borderColor: theme.accentColor,
                        backgroundColor: theme.tickerBg,
                        color: effectivePersianColor,
                      }}
                      className="font-persian flex flex-col items-center rounded-[2cqh] border px-[3.6cqw] py-[1.4cqh] backdrop-blur-md"
                    >
                      {presentation.standbyCountdownLabel.trim() && (
                        <span
                          style={{ color: theme.metaText }}
                          className="mb-[0.4cqh] text-[2.1cqh] font-semibold"
                        >
                          {presentation.standbyCountdownLabel}
                        </span>
                      )}
                      <span
                        dir="ltr"
                        className="text-[6.2cqh] leading-none font-extrabold tabular-nums"
                      >
                        {formatCountdown(remainingMs)}
                      </span>
                    </div>
                  )}
                </div>

                <p
                  style={{
                    color: effectiveArabicColor,
                    fontSize: `${(5.8 * presentation.fontScale).toFixed(2)}cqh`,
                    lineHeight: arabicLineHeight,
                    fontFamily: resolvedFont.styleFontFamily,
                    textShadow: arabicTextShadow,
                  }}
                  className={`${resolvedFont.className} whitespace-pre-line font-bold`}
                >
                  {presentation.standbyTitle || 'بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيمِ'}
                </p>
                {presentation.standbySubtitle && (
                  <p
                    style={{
                      color: effectivePersianColor,
                      fontSize: `${(3.1 * (presentation.persianFontScale ?? 1)).toFixed(2)}cqh`,
                      lineHeight: persianLineHeight,
                      textShadow: persianTextShadow,
                    }}
                    className="font-persian mt-[1.4cqh] whitespace-pre-line font-medium opacity-90"
                  >
                    {presentation.standbySubtitle}
                  </p>
                )}
              </div>
            ) : (
              <>
                <p
                  style={{
                    color: effectiveArabicColor,
                    fontSize: `${(7.8 * presentation.fontScale).toFixed(2)}cqh`,
                    lineHeight: arabicLineHeight,
                    fontFamily: resolvedFont.styleFontFamily,
                    textShadow: arabicTextShadow,
                  }}
                  className={`${resolvedFont.className} whitespace-pre-line font-bold`}
                >
                  {presentation.standbyTitle || 'بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيمِ'}
                </p>
                {presentation.standbySubtitle && (
                  <p
                    style={{
                      color: effectivePersianColor,
                      fontSize: `${(3.4 * (presentation.persianFontScale ?? 1)).toFixed(2)}cqh`,
                      lineHeight: persianLineHeight,
                      textShadow: persianTextShadow,
                    }}
                    className="font-persian mt-[2cqh] whitespace-pre-line font-medium opacity-90"
                  >
                    {presentation.standbySubtitle}
                  </p>
                )}

                {(presentation.standbyShowClock || hasCountdown) && (
                  <div className="mt-[3.4cqh] flex flex-wrap items-center justify-center gap-[3cqw]">
                    {presentation.standbyShowClock && (
                      <div
                        style={{
                          borderColor: theme.borderColor,
                          backgroundColor: theme.tickerBg,
                          color: effectiveArabicColor,
                        }}
                        className="font-persian flex items-baseline gap-[1.4cqw] rounded-[1.4cqh] border px-[2.8cqw] py-[1.2cqh] backdrop-blur-sm"
                      >
                        <span
                          style={{ color: theme.metaText }}
                          className="text-[2.2cqh] font-medium"
                        >
                          ساعت
                        </span>
                        <span className="text-[4.2cqh] font-bold tabular-nums">
                          {formatClockTime(nowMs)}
                        </span>
                      </div>
                    )}

                    {hasCountdown && (
                      <div
                        style={{
                          borderColor: theme.accentColor,
                          backgroundColor: theme.tickerBg,
                          color: effectivePersianColor,
                        }}
                        className="font-persian flex items-baseline gap-[1.6cqw] rounded-[1.4cqh] border px-[3cqw] py-[1.2cqh] backdrop-blur-sm"
                      >
                        {presentation.standbyCountdownLabel.trim() && (
                          <span
                            style={{ color: theme.metaText }}
                            className="text-[2.2cqh] font-medium"
                          >
                            {presentation.standbyCountdownLabel}
                          </span>
                        )}
                        <span
                          dir="ltr"
                          className="text-[4.4cqh] font-extrabold tabular-nums"
                        >
                          {formatCountdown(remainingMs)}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <>
            {hasTopMeta && activeDua && (
              <div
                style={{ color: theme.metaText }}
                className="relative z-10 flex items-center justify-between px-[6cqw] pt-[5.4cqh] text-[2.4cqh] font-medium"
              >
                <span className="truncate">{activeDua.title}</span>
                {totalVerses > 0 && (
                  <span className="shrink-0 tabular-nums">
                    {toPersianDigits(verseIndex + 1)}
                    {verses.length > 1
                      ? ` تا ${toPersianDigits(verseIndex + verses.length)}`
                      : ''}{' '}
                    / {toPersianDigits(totalVerses)}
                  </span>
                )}
              </div>
            )}

            <div
              key={slideKey}
              className={`relative z-10 flex flex-1 flex-col items-center justify-center gap-[3.6cqh] px-[7.5cqw] py-[3cqh] text-center ${containerAnimClass}`}
            >
              {verses.length === 0 ? (
                <p
                  style={{ color: theme.metaText }}
                  className="font-persian text-[3.5cqh]"
                >
                  متنی برای نمایش انتخاب نشده است
                </p>
              ) : (
                verses.map((verse, idx) => {
                  const isCouplet = activeDua?.layoutMode === 'couplet'
                  const hemistichs = isCouplet
                    ? verse.arabic
                        .split(/\s*\/\/\s*|\n+/)
                        .map((part) => part.trim())
                        .filter(Boolean)
                    : []
                  const renderTwoColumnBayt =
                    isCouplet &&
                    hemistichs.length === 2 &&
                    hemistichs[0].length <= 36 &&
                    hemistichs[1].length <= 36

                  return (
                    <div
                      key={verse.id}
                      className="flex w-full max-w-[92%] flex-col items-center"
                    >
                      {idx > 0 && (
                        <div
                          style={{ backgroundColor: theme.borderColor }}
                          className="mb-[2.8cqh] h-[1px] w-[28cqw] opacity-80"
                        />
                      )}
                      {isCouplet && hemistichs.length >= 2 ? (
                        renderTwoColumnBayt ? (
                          <div
                            className={`grid w-full grid-cols-[1fr_auto_1fr] items-center gap-[2.4cqw] ${
                              isStaggerAnim ? 'animate-slide-stagger-ar' : ''
                            }`}
                          >
                            <p
                              style={{
                                color: effectiveArabicColor,
                                fontSize: `${arabicFontSize}cqh`,
                                lineHeight: arabicLineHeight,
                                fontFamily: resolvedFont.styleFontFamily,
                                textShadow: arabicTextShadow,
                              }}
                              className={`${resolvedFont.className} text-center font-bold tracking-normal`}
                            >
                              {hemistichs[0]}
                            </p>
                            <span
                              aria-hidden="true"
                              style={{ color: theme.accentColor, fontSize: '2.6cqh' }}
                              className="opacity-75"
                            >
                              ✦
                            </span>
                            <p
                              style={{
                                color: effectiveArabicColor,
                                fontSize: `${arabicFontSize}cqh`,
                                lineHeight: arabicLineHeight,
                                fontFamily: resolvedFont.styleFontFamily,
                                textShadow: arabicTextShadow,
                              }}
                              className={`${resolvedFont.className} text-center font-bold tracking-normal`}
                            >
                              {hemistichs[1]}
                            </p>
                          </div>
                        ) : (
                          <div
                            className={`flex w-full flex-col items-center gap-[1.1cqh] ${
                              isStaggerAnim ? 'animate-slide-stagger-ar' : ''
                            }`}
                          >
                            {hemistichs.map((part, pIdx) => (
                              <p
                                key={pIdx}
                                style={{
                                  color: effectiveArabicColor,
                                  fontSize: `${arabicFontSize}cqh`,
                                  lineHeight: arabicLineHeight,
                                  fontFamily: resolvedFont.styleFontFamily,
                                  textShadow: arabicTextShadow,
                                }}
                                className={`${resolvedFont.className} font-bold tracking-normal`}
                              >
                                {part}
                              </p>
                            ))}
                          </div>
                        )
                      ) : (
                        <p
                          style={{
                            color: effectiveArabicColor,
                            fontSize: `${arabicFontSize}cqh`,
                            lineHeight: arabicLineHeight,
                            fontFamily: resolvedFont.styleFontFamily,
                            textShadow: arabicTextShadow,
                          }}
                          className={`${resolvedFont.className} whitespace-pre-line font-bold tracking-normal ${
                            isStaggerAnim ? 'animate-slide-stagger-ar' : ''
                          }`}
                        >
                          {verse.arabic}
                        </p>
                      )}
                      {presentation.showTranslation && verse.persian && (
                        <p
                          style={{
                            color: effectivePersianColor,
                            fontSize: `${persianFontSize}cqh`,
                            lineHeight: persianLineHeight,
                            textShadow: persianTextShadow,
                          }}
                          className={`font-persian mt-[1.5cqh] max-w-[92%] whitespace-pre-line font-normal opacity-95 ${
                            isStaggerAnim ? 'animate-slide-stagger-fa' : ''
                          }`}
                        >
                          {verse.persian}
                        </p>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          </>
        )}

        {tickerActive && (
          <div
            style={{
              backgroundColor: theme.tickerBg,
              color: theme.tickerText,
              borderColor: theme.borderColor,
            }}
            className="relative z-20 flex h-[7.2cqh] w-full shrink-0 items-center overflow-hidden border-t"
          >
            <div
              style={{
                fontSize: '2.9cqh',
                animationDuration: `${tickerDuration}s`,
              }}
              className="animate-ticker-rtl font-persian px-8 font-medium"
            >
              {trimmedTicker}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

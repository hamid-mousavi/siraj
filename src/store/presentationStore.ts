import { create } from 'zustand'
import { ALAVI_QUIZ } from '../data/alaviQuiz'
import { OCCASION_PRESETS } from '../data/occasionPresets'
import { DEFAULT_DUAS, loadCatalogDuaVerses } from '../data/defaultDuas'
import {
  STANDBY_AUDIO_BLOB_KEY,
  STANDBY_BG_BLOB_KEY,
  deletePresetMediaSnapshot,
  loadAllMediaAssets,
  loadPresetMediaSnapshot,
  optimizeBackgroundImageFile,
  readFileAsDataUrl,
  registerAllCustomFonts,
  registerCustomFontFace,
  saveBackgroundAsset,
  saveCustomFontsAsset,
  saveLogoAsset,
  saveMediaBlob,
  saveMediaLibraryMeta,
  savePresetMediaSnapshot,
  saveSlideBackgroundsAsset,
} from '../services/assetsDatabase'
import {
  loadCustomDuas,
  removeCustomDua,
  saveCustomDua,
} from '../services/duaDatabase'
import { describeStorageError, emitStorageError } from '../services/storageEvents'
import type {
  AnimationSpeed,
  ArabicFontFamily,
  BackgroundFit,
  CeremonyPreset,
  CeremonyPresetSettings,
  CustomFontAsset,
  DisplayMode,
  Dua,
  LogoPosition,
  LogoVisibility,
  MediaItemKind,
  MediaLibraryItem,
  PrayerBackgroundMedia,
  PlaylistItem,
  PresentationState,
  SlideOverrideConfig,
  SlideTransitionEffect,
  StandbyLayoutStyle,
  StoredMediaAssets,
  TextShadowIntensity,
  ThemeId,
} from '../types/dua'
import {
  cleanSlideOverrideConfig,
  getSlideOverrideKey,
  getPrayerMediaKey,
} from '../utils/slideOverrides'

const SETTINGS_KEY = 'mehrab-operator-settings-v1'
const PLAYLIST_KEY = 'mehrab-ceremony-playlist-v1'
const PRESETS_KEY = 'mehrab-ceremony-presets-v1'
const BUILTIN_FONTS = new Set(['scheherazade', 'amiri', 'noto-naskh', 'vazirmatn'])

const DEFAULT_PRESENTATION_STATE: PresentationState = {
  duaId: DEFAULT_DUAS[0].id,
  verseIndex: 0,
  versesPerSlide: 1,
  showTranslation: true,
  showFrame: true,
  showHeaderMeta: true,
  displayMode: 'live',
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
  tickerText:
    'لطفاً تلفن همراه خود را در حالت سکوت قرار دهید  ✦  اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَآلِ مُحَمَّدٍ',
  standbyTitle: 'بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيمِ',
  standbySubtitle: 'موکب فاطمة الزهراء (س) — محفل انس با دعا و مناجات',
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

function loadSavedState(): PresentationState {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (!raw) return DEFAULT_PRESENTATION_STATE
    const parsed = JSON.parse(raw) as Partial<PresentationState>
    return {
      ...DEFAULT_PRESENTATION_STATE,
      ...parsed,
      displayMode: 'live',
      quizIndex: 0,
      quizRevealed: false,
      activeStageMediaId: null,
      stageMediaPlaying: false,
      activeAudioPlaying: false,
      standbyAudioPlaying: false,
      standbyMediaBgPlaying: false,
      prayerMediaPlaying: true,
      prayerMedia: parsed.prayerMedia && typeof parsed.prayerMedia === 'object' && !Array.isArray(parsed.prayerMedia) ? parsed.prayerMedia : {},
      verseIndex:
        typeof parsed.verseIndex === 'number' && parsed.verseIndex >= 0
          ? parsed.verseIndex
          : 0,
      standbyCountdownEndMs:
        typeof parsed.standbyCountdownEndMs === 'number' &&
        parsed.standbyCountdownEndMs > Date.now()
          ? parsed.standbyCountdownEndMs
          : null,
      slideOverrides:
        parsed.slideOverrides && typeof parsed.slideOverrides === 'object'
          ? parsed.slideOverrides
          : {},
    }
  } catch {
    return DEFAULT_PRESENTATION_STATE
  }
}

function loadSavedPlaylist(): PlaylistItem[] {
  try {
    const raw = localStorage.getItem(PLAYLIST_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is PlaylistItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as PlaylistItem).id === 'string' &&
        (typeof (item as PlaylistItem).duaId === 'string' ||
          ((item as PlaylistItem).itemType === 'media' &&
            typeof (item as PlaylistItem).mediaId === 'string')),
    )
  } catch {
    return []
  }
}

function persistPlaylist(playlist: PlaylistItem[]): void {
  try {
    localStorage.setItem(PLAYLIST_KEY, JSON.stringify(playlist))
  } catch (error) {
    emitStorageError(describeStorageError(error))
  }
}

function loadSavedPresets(): CeremonyPreset[] {
  try {
    const raw = localStorage.getItem(PRESETS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is CeremonyPreset =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as CeremonyPreset).id === 'string' &&
        typeof (item as CeremonyPreset).name === 'string' &&
        Boolean((item as CeremonyPreset).settings),
    )
  } catch {
    return []
  }
}

function persistPresets(presets: CeremonyPreset[]): void {
  try {
    localStorage.setItem(PRESETS_KEY, JSON.stringify(presets))
  } catch (error) {
    emitStorageError(describeStorageError(error))
  }
}

function extractPresetSettings(state: PresentationState): CeremonyPresetSettings {
  return {
    versesPerSlide: state.versesPerSlide,
    showTranslation: state.showTranslation,
    showFrame: state.showFrame,
    showHeaderMeta: state.showHeaderMeta,
    fontScale: state.fontScale,
    persianFontScale: state.persianFontScale,
    arabicLineHeight: state.arabicLineHeight,
    persianLineHeight: state.persianLineHeight,
    arabicFont: state.arabicFont,
    arabicColorOverride: state.arabicColorOverride,
    persianColorOverride: state.persianColorOverride,
    textShadow: state.textShadow,
    slideAnimation: state.slideAnimation,
    animationSpeed: state.animationSpeed,
    themeId: state.themeId,
    tickerEnabled: state.tickerEnabled,
    tickerText: state.tickerText,
    standbyTitle: state.standbyTitle,
    standbySubtitle: state.standbySubtitle,
    standbyShowClock: state.standbyShowClock,
    standbyCountdownLabel: state.standbyCountdownLabel,
    standbyLayout: state.standbyLayout,
    standbyShowEmblem: state.standbyShowEmblem,
    safeMargin: state.safeMargin,
    backgroundEnabled: state.backgroundEnabled,
    backgroundOverlay: state.backgroundOverlay,
    backgroundBlur: state.backgroundBlur,
    backgroundFit: state.backgroundFit,
    logoEnabled: state.logoEnabled,
    logoPosition: state.logoPosition,
    logoVisibility: state.logoVisibility,
    logoSize: state.logoSize,
    logoOpacity: state.logoOpacity,
  }
}

function persistSettings(state: PresentationState): void {
  try {
    const toSave: Partial<PresentationState> = {
      duaId: state.duaId,
      verseIndex: state.verseIndex,
      versesPerSlide: state.versesPerSlide,
      showTranslation: state.showTranslation,
      showFrame: state.showFrame,
      showHeaderMeta: state.showHeaderMeta,
      fontScale: state.fontScale,
      persianFontScale: state.persianFontScale,
      arabicLineHeight: state.arabicLineHeight,
      persianLineHeight: state.persianLineHeight,
      arabicFont: state.arabicFont,
      arabicColorOverride: state.arabicColorOverride,
      persianColorOverride: state.persianColorOverride,
      textShadow: state.textShadow,
      slideAnimation: state.slideAnimation,
      animationSpeed: state.animationSpeed,
      themeId: state.themeId,
      tickerEnabled: state.tickerEnabled,
      tickerText: state.tickerText,
      standbyTitle: state.standbyTitle,
      standbySubtitle: state.standbySubtitle,
      standbyShowClock: state.standbyShowClock,
      standbyCountdownEndMs: state.standbyCountdownEndMs,
      standbyCountdownLabel: state.standbyCountdownLabel,
      standbyLayout: state.standbyLayout,
      standbyShowEmblem: state.standbyShowEmblem,
      standbyMediaBgKind: state.standbyMediaBgKind,
      standbyMediaBgFit: state.standbyMediaBgFit,
      standbyMediaBgOverlay: state.standbyMediaBgOverlay,
      standbyMediaBgLoop: state.standbyMediaBgLoop,
      standbyMediaBgMuted: state.standbyMediaBgMuted,
      standbyAudioName: state.standbyAudioName,
      standbyAudioLoop: state.standbyAudioLoop,
      standbyAudioVolume: state.standbyAudioVolume,
      safeMargin: state.safeMargin,
      backgroundEnabled: state.backgroundEnabled,
      backgroundOverlay: state.backgroundOverlay,
      backgroundBlur: state.backgroundBlur,
      backgroundFit: state.backgroundFit,
      logoEnabled: state.logoEnabled,
      logoPosition: state.logoPosition,
      logoVisibility: state.logoVisibility,
      logoSize: state.logoSize,
      logoOpacity: state.logoOpacity,
      slideOverrides: state.slideOverrides,
      prayerMedia: state.prayerMedia,
      assetsRevision: state.assetsRevision,
    }
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(toSave))
  } catch (error) {
    emitStorageError(describeStorageError(error))
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function clampVerseIndex(index: number, totalVerses: number): number {
  if (totalVerses <= 0) return 0
  return Math.max(0, Math.min(index, totalVerses - 1))
}

interface PresentationStore {
  duas: Dua[]
  presentation: PresentationState
  playlist: PlaylistItem[]
  activePlaylistItemId: string | null
  presets: CeremonyPreset[]
  autoAdvanceEnabled: boolean
  autoAdvanceIntervalSec: number
  autoAdvanceLoop: boolean
  mediaAssets: StoredMediaAssets
  projectorConnected: boolean
  pausedAudioForVideo: boolean
  isLoaded: boolean
  loadingDuaId: string | null

  initDatabase: () => Promise<void>
  ensureDuaLoaded: (duaId: string, preserveVerseIndex?: number) => Promise<Dua | null>
  ensureAllCatalogDuasLoaded: () => Promise<void>
  setProjectorConnected: (connected: boolean) => void

  setPrayerMedia: (duaId: string, verseId: string | undefined, patch: PrayerBackgroundMedia) => void
  setPrayerMediaPlaying: (playing: boolean) => void
  applyAlaviPreset: () => void
  applyOccasionPreset: (id: string) => void
  startQuiz: () => void
  setQuizIndex: (index: number) => void
  revealQuiz: () => void
  selectDua: (duaId: string) => void
  setVerseIndex: (index: number) => void
  nextSlide: () => void
  prevSlide: () => void
  setVersesPerSlide: (count: 1 | 2 | 3) => void
  toggleTranslation: () => void
  toggleFrame: () => void
  toggleHeaderMeta: () => void
  setDisplayMode: (mode: DisplayMode) => void
  toggleBlackout: () => void
  toggleStandby: () => void

  increaseFontScale: () => void
  decreaseFontScale: () => void
  resetFontScale: () => void
  setFontScale: (scale: number) => void
  setPersianFontScale: (scale: number) => void
  setArabicLineHeight: (lineHeight: number) => void
  setPersianLineHeight: (lineHeight: number) => void
  resetTypography: () => void
  setArabicFont: (font: ArabicFontFamily) => void
  setArabicColorOverride: (color: string | null) => void
  setPersianColorOverride: (color: string | null) => void
  setTextShadow: (shadow: TextShadowIntensity) => void
  setSlideAnimation: (effect: SlideTransitionEffect) => void
  setAnimationSpeed: (speed: AnimationSpeed) => void
  setThemeId: (themeId: ThemeId) => void

  updateSlideOverride: (
    duaId: string,
    verseId: string,
    patch: Partial<SlideOverrideConfig>,
  ) => void
  uploadSlideBackgroundImage: (
    duaId: string,
    verseId: string,
    file: File,
  ) => Promise<void>
  removeSlideBackgroundImage: (duaId: string, verseId: string) => Promise<void>
  resetSlideOverride: (duaId: string, verseId: string) => Promise<void>

  setTickerEnabled: (enabled: boolean) => void
  setTickerText: (text: string) => void
  setStandbyTitle: (title: string) => void
  setStandbySubtitle: (subtitle: string) => void
  setStandbyShowClock: (show: boolean) => void
  setStandbyCountdownMinutes: (minutes: number | null) => void
  setStandbyCountdownTargetTime: (hhmm: string) => boolean
  setStandbyCountdownLabel: (label: string) => void
  setStandbyLayout: (layout: StandbyLayoutStyle) => void
  setStandbyShowEmblem: (show: boolean) => void
  uploadStandbyBackgroundMedia: (file: File) => Promise<void>
  removeStandbyBackgroundMedia: () => Promise<void>
  setStandbyMediaBgFit: (fit: BackgroundFit) => void
  setStandbyMediaBgOverlay: (overlay: number) => void
  setStandbyMediaBgPlaying: (playing: boolean) => void
  setStandbyMediaBgLoop: (loop: boolean) => void
  setStandbyMediaBgMuted: (muted: boolean) => void
  uploadStandbyAudio: (file: File) => Promise<void>
  removeStandbyAudio: () => Promise<void>
  setStandbyAudioPlaying: (playing: boolean) => void
  setStandbyAudioLoop: (loop: boolean) => void
  setStandbyAudioVolume: (volume: number) => void

  addMediaLibraryFile: (file: File) => Promise<MediaLibraryItem | null>
  updateMediaLibraryItem: (
    id: string,
    patch: Partial<
      Pick<
        MediaLibraryItem,
        | 'name'
        | 'caption'
        | 'fit'
        | 'loop'
        | 'volume'
        | 'pinned'
        | 'autoReturnSec'
        | 'autoReturnOnEnd'
        | 'muteBgAudioDuringVideo'
        | 'entranceEffect'
        | 'captionPosition'
        | 'backdropStyle'
      >
    >,
  ) => Promise<void>
  deleteMediaLibraryItem: (id: string) => Promise<void>
  playStageMedia: (id: string) => void
  toggleQuickStageMedia: () => boolean
  handleStageMediaEnded: () => void
  exitMediaMode: () => void
  setStageMediaPlaying: (playing: boolean) => void
  setStageMediaMuted: (muted: boolean) => void
  setStageMediaVolume: (volume: number) => void
  restartStageMedia: () => void
  playBackgroundAudio: (id: string) => void
  stopBackgroundAudio: () => void
  setActiveAudioPlaying: (playing: boolean) => void
  setActiveAudioLoop: (loop: boolean) => void
  setActiveAudioVolume: (volume: number) => void

  setSafeMargin: (margin: number) => void

  addToPlaylist: (duaId: string, startVerseIndex?: number, note?: string) => void
  addMediaToPlaylist: (mediaId: string, note?: string) => void
  removeFromPlaylist: (itemId: string) => void
  movePlaylistItem: (itemId: string, direction: 'up' | 'down') => void
  clearPlaylist: () => void
  activatePlaylistItem: (itemId: string) => Promise<void>
  nextPlaylistItem: () => Promise<void>

  saveCurrentAsPreset: (name: string) => Promise<CeremonyPreset | null>
  applyPreset: (presetId: string) => Promise<void>
  deletePreset: (presetId: string) => Promise<void>

  setAutoAdvanceEnabled: (enabled: boolean) => void
  setAutoAdvanceIntervalSec: (seconds: number) => void
  setAutoAdvanceLoop: (loop: boolean) => void
  advanceAutoSlide: () => void

  setBackgroundEnabled: (enabled: boolean) => void
  setBackgroundOverlay: (overlay: number) => void
  setBackgroundBlur: (blur: number) => void
  setBackgroundFit: (fit: BackgroundFit) => void
  uploadBackgroundImage: (file: File) => Promise<void>
  removeBackgroundImage: () => Promise<void>

  setLogoEnabled: (enabled: boolean) => void
  setLogoPosition: (position: LogoPosition) => void
  setLogoVisibility: (visibility: LogoVisibility) => void
  setLogoSize: (size: number) => void
  setLogoOpacity: (opacity: number) => void
  uploadLogoImage: (file: File) => Promise<void>
  removeLogoImage: () => Promise<void>

  uploadCustomFont: (file: File) => Promise<CustomFontAsset | null>
  removeCustomFont: (fontId: string) => Promise<void>

  addCustomDua: (dua: Dua) => Promise<void>
  updateCustomDua: (dua: Dua) => Promise<void>
  duplicateAsCustomDua: (sourceDuaId: string) => Promise<Dua | null>
  importDuas: (newDuas: Dua[]) => Promise<void>
  deleteCustomDua: (duaId: string) => Promise<void>
  getActiveDua: () => Dua | null
}

export const usePresentationStore = create<PresentationStore>((set, get) => ({
  duas: DEFAULT_DUAS,
  presentation: loadSavedState(),
  playlist: loadSavedPlaylist(),
  activePlaylistItemId: null,
  presets: loadSavedPresets(),
  autoAdvanceEnabled: false,
  autoAdvanceIntervalSec: 8,
  autoAdvanceLoop: false,
  mediaAssets: {
    backgroundDataUrl: null,
    logoDataUrl: null,
    customFonts: [],
    slideBackgrounds: {},
    mediaLibrary: [],
    mediaUrls: {},
  },
  projectorConnected: false,
  pausedAudioForVideo: false,
  isLoaded: false,
  loadingDuaId: null,

  initDatabase: async () => {
    const [customDuas, mediaAssets] = await Promise.all([
      loadCustomDuas(),
      loadAllMediaAssets(),
    ])
    await registerAllCustomFonts(mediaAssets.customFonts)

    let targetLazyDuaId: string | null = null
    let preservedIndex = 0

    set((state) => {
      const merged = [...customDuas, ...DEFAULT_DUAS]
      const validIds = new Set(merged.map((d) => d.id))
      const validMediaIds = new Set(mediaAssets.mediaLibrary.map((m) => m.id))
      const cleanedPlaylist = state.playlist.filter((item) =>
        item.itemType === 'media'
          ? Boolean(item.mediaId && validMediaIds.has(item.mediaId))
          : validIds.has(item.duaId),
      )
      if (cleanedPlaylist.length !== state.playlist.length) {
        persistPlaylist(cleanedPlaylist)
      }

      const targetDua =
        merged.find((item) => item.id === state.presentation.duaId) ?? merged[0] ?? null
      const isSameDua = targetDua?.id === state.presentation.duaId
      const desiredIndex = isSameDua ? state.presentation.verseIndex : 0

      if (targetDua?.isLazy && !targetDua.isLoaded) {
        targetLazyDuaId = targetDua.id
        preservedIndex = desiredIndex
      }

      const fontIsValid =
        BUILTIN_FONTS.has(state.presentation.arabicFont) ||
        mediaAssets.customFonts.some((f) => f.fontFamily === state.presentation.arabicFont)

      const nextPresentation: PresentationState = {
        ...state.presentation,
        duaId: targetDua?.id ?? '',
        verseIndex:
          targetDua && (!targetDua.isLazy || targetDua.isLoaded)
            ? clampVerseIndex(desiredIndex, targetDua.verses.length)
            : desiredIndex,
        arabicFont: fontIsValid ? state.presentation.arabicFont : 'scheherazade',
      }
      persistSettings(nextPresentation)
      return {
        duas: merged,
        playlist: cleanedPlaylist,
        mediaAssets,
        isLoaded: true,
        presentation: nextPresentation,
      }
    })

    if (targetLazyDuaId) {
      await get().ensureDuaLoaded(targetLazyDuaId, preservedIndex)
    }

    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        void get().ensureAllCatalogDuasLoaded()
      }, 600)
    }
  },

  ensureDuaLoaded: async (duaId, preserveVerseIndex) => {
    const existing = get().duas.find((item) => item.id === duaId)
    if (!existing) return null
    if (!existing.isLazy || existing.isLoaded) return existing

    set({ loadingDuaId: duaId })
    try {
      const verses = await loadCatalogDuaVerses(duaId)
      if (!verses) return existing

      let updatedDua: Dua | null = null
      set((state) => {
        const nextDuas = state.duas.map((item) => {
          if (item.id !== duaId) return item
          updatedDua = {
            ...item,
            verses,
            verseCount: verses.length,
            isLoaded: true,
          }
          return updatedDua
        })

        const isActive = state.presentation.duaId === duaId
        let nextPresentation = state.presentation
        if (isActive) {
          const targetIdx =
            preserveVerseIndex !== undefined
              ? preserveVerseIndex
              : state.presentation.verseIndex
          const clamped = clampVerseIndex(targetIdx, verses.length)
          if (clamped !== state.presentation.verseIndex) {
            nextPresentation = { ...state.presentation, verseIndex: clamped }
            persistSettings(nextPresentation)
          }
        }

        return {
          duas: nextDuas,
          presentation: nextPresentation,
          loadingDuaId: state.loadingDuaId === duaId ? null : state.loadingDuaId,
        }
      })

      return updatedDua
    } catch {
      set((state) => ({
        loadingDuaId: state.loadingDuaId === duaId ? null : state.loadingDuaId,
      }))
      return existing
    }
  },

  ensureAllCatalogDuasLoaded: async () => {
    const pending = get().duas.filter((dua) => dua.isLazy && !dua.isLoaded)
    if (pending.length === 0) return
    await Promise.all(pending.map((dua) => get().ensureDuaLoaded(dua.id)))
  },

  setProjectorConnected: (connected) => set({ projectorConnected: connected }),

  setPrayerMedia: (duaId, verseId, patch) => set((state) => {
    const key = getPrayerMediaKey(duaId, verseId)
    const entry = { ...state.presentation.prayerMedia[key], ...patch }
    const prayerMedia = { ...state.presentation.prayerMedia }
    if (!entry.audioId && !entry.videoId) delete prayerMedia[key]
    else prayerMedia[key] = entry
    const next = { ...state.presentation, prayerMedia }
    persistSettings(next)
    return { presentation: next }
  }),
  setPrayerMediaPlaying: (prayerMediaPlaying) => set((state) => ({
    presentation: { ...state.presentation, prayerMediaPlaying },
  })),

  applyAlaviPreset: () => set((state) => {
    const next: PresentationState = { ...state.presentation, themeId: 'celebration-alavi',
      arabicColorOverride: null, persianColorOverride: null, backgroundEnabled: false,
      standbyTitle: 'میلاد امیرالمؤمنین امام علی (ع) مبارک',
      standbySubtitle: 'جشن ولادت حضرت علی (ع) و روز پدر',
      tickerEnabled: true, tickerText: 'میلاد امیرالمؤمنین امام علی (ع) و روز پدر مبارک  ✦  اللهم صل علی محمد و آل محمد' }
    persistSettings(next)
    return { presentation: next }
  }),
  applyOccasionPreset: (id) => set((state) => {
    const preset = OCCASION_PRESETS.find((item) => item.id === id)
    if (!preset) return state
    const next = { ...state.presentation, ...preset.settings }
    persistSettings(next)
    return { presentation: next }
  }),
  startQuiz: () => set((state) => ({ presentation: { ...state.presentation,
    displayMode: 'quiz', quizIndex: 0, quizRevealed: false, stageMediaPlaying: false,
    standbyAudioPlaying: false, standbyMediaBgPlaying: false } })),
  setQuizIndex: (index) => set((state) => ({ presentation: { ...state.presentation,
    quizIndex: clamp(Math.trunc(Number.isFinite(index) ? index : 0), 0, ALAVI_QUIZ.length - 1), quizRevealed: false } })),
  revealQuiz: () => set((state) => ({ presentation: { ...state.presentation, quizRevealed: true } })),

  selectDua: (duaId) => {
    let shouldLazyLoad = false
    set((state) => {
      const target = state.duas.find((item) => item.id === duaId)
      if (!target) return state
      if (target.isLazy && !target.isLoaded) {
        shouldLazyLoad = true
      }
      const next: PresentationState = {
        ...state.presentation,
        duaId: target.id,
        verseIndex: 0,
      }
      persistSettings(next)
      return {
        presentation: next,
        activePlaylistItemId: null,
      }
    })
    if (shouldLazyLoad) {
      void get().ensureDuaLoaded(duaId, 0)
    }
  },

  setVerseIndex: (index) =>
    set((state) => {
      const activeDua = state.duas.find((item) => item.id === state.presentation.duaId)
      const total = activeDua?.verses.length ?? 0
      const next: PresentationState = {
        ...state.presentation,
        verseIndex: clampVerseIndex(index, total),
        displayMode: 'live',
        stageMediaPlaying: false,
        standbyAudioPlaying: false,
        ...(state.pausedAudioForVideo && state.presentation.activeAudioId
          ? { activeAudioPlaying: true }
          : {}),
      }
      persistSettings(next)
      return { presentation: next, pausedAudioForVideo: false }
    }),

  nextSlide: () =>
    set((state) => {
      const activeDua = state.duas.find((item) => item.id === state.presentation.duaId)
      const total = activeDua?.verses.length ?? 0
      if (total === 0) return state
      const step = state.presentation.versesPerSlide
      const nextIndex = state.presentation.verseIndex + step
      if (nextIndex >= total) return state
      const next: PresentationState = {
        ...state.presentation,
        verseIndex: nextIndex,
      }
      persistSettings(next)
      return { presentation: next }
    }),

  prevSlide: () =>
    set((state) => {
      const step = state.presentation.versesPerSlide
      const prevIndex = Math.max(0, state.presentation.verseIndex - step)
      const next: PresentationState = {
        ...state.presentation,
        verseIndex: prevIndex,
      }
      persistSettings(next)
      return { presentation: next }
    }),

  setVersesPerSlide: (count) =>
    set((state) => {
      const next = { ...state.presentation, versesPerSlide: count }
      persistSettings(next)
      return { presentation: next }
    }),

  toggleTranslation: () =>
    set((state) => {
      const next = {
        ...state.presentation,
        showTranslation: !state.presentation.showTranslation,
      }
      persistSettings(next)
      return { presentation: next }
    }),

  toggleFrame: () =>
    set((state) => {
      const next = {
        ...state.presentation,
        showFrame: !state.presentation.showFrame,
      }
      persistSettings(next)
      return { presentation: next }
    }),

  toggleHeaderMeta: () =>
    set((state) => {
      const next = {
        ...state.presentation,
        showHeaderMeta: !state.presentation.showHeaderMeta,
      }
      persistSettings(next)
      return { presentation: next }
    }),

  setDisplayMode: (mode) =>
    set((state) => ({
      pausedAudioForVideo:
        mode === 'media' ? state.pausedAudioForVideo : false,
      presentation: {
        ...state.presentation,
        displayMode: mode,
        ...(mode !== 'media' ? { stageMediaPlaying: false } : {}),
        standbyAudioPlaying: mode === 'standby' && state.presentation.displayMode !== 'standby'
          ? Boolean(state.presentation.standbyAudioName) : mode === 'standby' && state.presentation.standbyAudioPlaying,
        standbyMediaBgPlaying: mode === 'standby' && state.presentation.displayMode !== 'standby'
          ? state.presentation.standbyMediaBgKind === 'video' : mode === 'standby' && state.presentation.standbyMediaBgPlaying,
        ...(mode === 'live' && state.pausedAudioForVideo && state.presentation.activeAudioId
          ? { activeAudioPlaying: true }
          : {}),
      },
    })),

  toggleBlackout: () =>
    set((state) => {
      const nextMode = state.presentation.displayMode === 'blackout' ? 'live' : 'blackout'
      return {
        pausedAudioForVideo: false,
        presentation: {
          ...state.presentation,
          displayMode: nextMode,
          stageMediaPlaying: false,
          standbyAudioPlaying: false,
          standbyMediaBgPlaying: false,
          ...(nextMode === 'live' &&
          state.pausedAudioForVideo &&
          state.presentation.activeAudioId
            ? { activeAudioPlaying: true }
            : {}),
        },
      }
    }),

  toggleStandby: () =>
    set((state) => {
      const nextMode = state.presentation.displayMode === 'standby' ? 'live' : 'standby'
      return {
        pausedAudioForVideo: false,
        presentation: {
          ...state.presentation,
          displayMode: nextMode,
          stageMediaPlaying: false,
          standbyAudioPlaying: nextMode === 'standby' && Boolean(state.presentation.standbyAudioName),
          standbyMediaBgPlaying: nextMode === 'standby' && state.presentation.standbyMediaBgKind === 'video',
          ...(nextMode === 'live' &&
          state.pausedAudioForVideo &&
          state.presentation.activeAudioId
            ? { activeAudioPlaying: true }
            : {}),
        },
      }
    }),

  increaseFontScale: () =>
    set((state) => {
      const nextScale = clamp(Number((state.presentation.fontScale + 0.1).toFixed(2)), 0.6, 1.8)
      const next = { ...state.presentation, fontScale: nextScale }
      persistSettings(next)
      return { presentation: next }
    }),

  decreaseFontScale: () =>
    set((state) => {
      const nextScale = clamp(Number((state.presentation.fontScale - 0.1).toFixed(2)), 0.6, 1.8)
      const next = { ...state.presentation, fontScale: nextScale }
      persistSettings(next)
      return { presentation: next }
    }),

  resetFontScale: () =>
    set((state) => {
      const next = { ...state.presentation, fontScale: 1 }
      persistSettings(next)
      return { presentation: next }
    }),

  setFontScale: (scale) =>
    set((state) => {
      const next = {
        ...state.presentation,
        fontScale: clamp(Number(scale.toFixed(2)), 0.6, 1.8),
      }
      persistSettings(next)
      return { presentation: next }
    }),

  setPersianFontScale: (scale) =>
    set((state) => {
      const next = {
        ...state.presentation,
        persianFontScale: clamp(Number(scale.toFixed(2)), 0.6, 1.8),
      }
      persistSettings(next)
      return { presentation: next }
    }),

  setArabicLineHeight: (lineHeight) =>
    set((state) => {
      const next = {
        ...state.presentation,
        arabicLineHeight: clamp(Number(lineHeight.toFixed(2)), 1.2, 2.5),
      }
      persistSettings(next)
      return { presentation: next }
    }),

  setPersianLineHeight: (lineHeight) =>
    set((state) => {
      const next = {
        ...state.presentation,
        persianLineHeight: clamp(Number(lineHeight.toFixed(2)), 1.2, 2.5),
      }
      persistSettings(next)
      return { presentation: next }
    }),

  resetTypography: () =>
    set((state) => {
      const next = {
        ...state.presentation,
        fontScale: 1,
        persianFontScale: 1,
        arabicLineHeight: 1.72,
        persianLineHeight: 1.65,
      }
      persistSettings(next)
      return { presentation: next }
    }),

  setArabicFont: (arabicFont) =>
    set((state) => {
      const next = { ...state.presentation, arabicFont }
      persistSettings(next)
      return { presentation: next }
    }),

  setArabicColorOverride: (arabicColorOverride) =>
    set((state) => {
      const next = { ...state.presentation, arabicColorOverride }
      persistSettings(next)
      return { presentation: next }
    }),

  setPersianColorOverride: (persianColorOverride) =>
    set((state) => {
      const next = { ...state.presentation, persianColorOverride }
      persistSettings(next)
      return { presentation: next }
    }),

  setTextShadow: (textShadow) =>
    set((state) => {
      const next = { ...state.presentation, textShadow }
      persistSettings(next)
      return { presentation: next }
    }),

  setSlideAnimation: (slideAnimation) =>
    set((state) => {
      const next = { ...state.presentation, slideAnimation }
      persistSettings(next)
      return { presentation: next }
    }),

  setAnimationSpeed: (animationSpeed) =>
    set((state) => {
      const next = { ...state.presentation, animationSpeed }
      persistSettings(next)
      return { presentation: next }
    }),

  setThemeId: (themeId) =>
    set((state) => {
      const next = { ...state.presentation, themeId }
      persistSettings(next)
      return { presentation: next }
    }),

  updateSlideOverride: (duaId, verseId, patch) =>
    set((state) => {
      const key = getSlideOverrideKey(duaId, verseId)
      const current = state.presentation.slideOverrides[key] ?? {}
      const merged = cleanSlideOverrideConfig({ ...current, ...patch })
      const nextOverrides = { ...state.presentation.slideOverrides }
      if (merged) {
        nextOverrides[key] = merged
      } else {
        delete nextOverrides[key]
      }
      const next = { ...state.presentation, slideOverrides: nextOverrides }
      persistSettings(next)
      return { presentation: next }
    }),

  uploadSlideBackgroundImage: async (duaId, verseId, file) => {
    const key = getSlideOverrideKey(duaId, verseId)
    const dataUrl = await optimizeBackgroundImageFile(file)
    const nextSlideBackgrounds = {
      ...get().mediaAssets.slideBackgrounds,
      [key]: dataUrl,
    }
    const stored = await saveSlideBackgroundsAsset(nextSlideBackgrounds)
    if (!stored) return
    set((state) => {
      const current = state.presentation.slideOverrides[key] ?? {}
      const merged = cleanSlideOverrideConfig({
        ...current,
        hasCustomBackground: true,
      })
      const nextOverrides = {
        ...state.presentation.slideOverrides,
        ...(merged ? { [key]: merged } : {}),
      }
      const nextPresentation: PresentationState = {
        ...state.presentation,
        slideOverrides: nextOverrides,
        assetsRevision: state.presentation.assetsRevision + 1,
      }
      persistSettings(nextPresentation)
      return {
        mediaAssets: {
          ...state.mediaAssets,
          slideBackgrounds: nextSlideBackgrounds,
        },
        presentation: nextPresentation,
      }
    })
  },

  removeSlideBackgroundImage: async (duaId, verseId) => {
    const key = getSlideOverrideKey(duaId, verseId)
    const nextSlideBackgrounds = { ...get().mediaAssets.slideBackgrounds }
    const hadImage = key in nextSlideBackgrounds
    delete nextSlideBackgrounds[key]
    if (hadImage) {
      await saveSlideBackgroundsAsset(nextSlideBackgrounds)
    }
    set((state) => {
      const current = state.presentation.slideOverrides[key] ?? {}
      const merged = cleanSlideOverrideConfig({
        ...current,
        hasCustomBackground: false,
        backgroundOverlay: undefined,
        backgroundFit: undefined,
      })
      const nextOverrides = { ...state.presentation.slideOverrides }
      if (merged) {
        nextOverrides[key] = merged
      } else {
        delete nextOverrides[key]
      }
      const nextPresentation: PresentationState = {
        ...state.presentation,
        slideOverrides: nextOverrides,
        assetsRevision: hadImage
          ? state.presentation.assetsRevision + 1
          : state.presentation.assetsRevision,
      }
      persistSettings(nextPresentation)
      return {
        mediaAssets: {
          ...state.mediaAssets,
          slideBackgrounds: nextSlideBackgrounds,
        },
        presentation: nextPresentation,
      }
    })
  },

  resetSlideOverride: async (duaId, verseId) => {
    const key = getSlideOverrideKey(duaId, verseId)
    const nextSlideBackgrounds = { ...get().mediaAssets.slideBackgrounds }
    const hadImage = key in nextSlideBackgrounds
    delete nextSlideBackgrounds[key]
    if (hadImage) {
      await saveSlideBackgroundsAsset(nextSlideBackgrounds)
    }
    set((state) => {
      const nextOverrides = { ...state.presentation.slideOverrides }
      delete nextOverrides[key]
      const nextPresentation: PresentationState = {
        ...state.presentation,
        slideOverrides: nextOverrides,
        assetsRevision: hadImage
          ? state.presentation.assetsRevision + 1
          : state.presentation.assetsRevision,
      }
      persistSettings(nextPresentation)
      return {
        mediaAssets: {
          ...state.mediaAssets,
          slideBackgrounds: nextSlideBackgrounds,
        },
        presentation: nextPresentation,
      }
    })
  },

  setTickerEnabled: (tickerEnabled) =>
    set((state) => {
      const next = { ...state.presentation, tickerEnabled }
      persistSettings(next)
      return { presentation: next }
    }),

  setTickerText: (tickerText) =>
    set((state) => {
      const next = { ...state.presentation, tickerText }
      persistSettings(next)
      return { presentation: next }
    }),

  setStandbyTitle: (standbyTitle) =>
    set((state) => {
      const next = { ...state.presentation, standbyTitle }
      persistSettings(next)
      return { presentation: next }
    }),

  setStandbySubtitle: (standbySubtitle) =>
    set((state) => {
      const next = { ...state.presentation, standbySubtitle }
      persistSettings(next)
      return { presentation: next }
    }),

  setStandbyShowClock: (standbyShowClock) =>
    set((state) => {
      const next = { ...state.presentation, standbyShowClock }
      persistSettings(next)
      return { presentation: next }
    }),

  setStandbyCountdownMinutes: (minutes) =>
    set((state) => {
      const endMs =
        minutes !== null && minutes > 0
          ? Date.now() + Math.round(minutes * 60_000)
          : null
      const next = { ...state.presentation, standbyCountdownEndMs: endMs }
      persistSettings(next)
      return { presentation: next }
    }),

  setStandbyCountdownTargetTime: (hhmm) => {
    const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim())
    if (!match) return false
    const hours = Number.parseInt(match[1], 10)
    const minutes = Number.parseInt(match[2], 10)
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return false

    const now = new Date()
    const target = new Date(now)
    target.setHours(hours, minutes, 0, 0)
    if (target.getTime() <= now.getTime()) {
      target.setDate(target.getDate() + 1)
    }

    set((state) => {
      const next = {
        ...state.presentation,
        standbyCountdownEndMs: target.getTime(),
      }
      persistSettings(next)
      return { presentation: next }
    })
    return true
  },

  setStandbyCountdownLabel: (standbyCountdownLabel) =>
    set((state) => {
      const next = { ...state.presentation, standbyCountdownLabel }
      persistSettings(next)
      return { presentation: next }
    }),

  setStandbyLayout: (standbyLayout) =>
    set((state) => {
      const next = { ...state.presentation, standbyLayout }
      persistSettings(next)
      return { presentation: next }
    }),

  setStandbyShowEmblem: (standbyShowEmblem) =>
    set((state) => {
      const next = { ...state.presentation, standbyShowEmblem }
      persistSettings(next)
      return { presentation: next }
    }),

  uploadStandbyBackgroundMedia: async (file) => {
    const kind: 'image' | 'video' = file.type.startsWith('video/')
      ? 'video'
      : 'image'
    const url = await saveMediaBlob(STANDBY_BG_BLOB_KEY, file)
    if (!url) return
    set((state) => {
      const nextMediaUrls = { ...state.mediaAssets.mediaUrls }
      nextMediaUrls[STANDBY_BG_BLOB_KEY] = url
      const nextPresentation: PresentationState = {
        ...state.presentation,
        standbyMediaBgKind: kind,
        standbyMediaBgPlaying: kind === 'video' && state.presentation.displayMode === 'standby',
        assetsRevision: state.presentation.assetsRevision + 1,
      }
      persistSettings(nextPresentation)
      return {
        mediaAssets: {
          ...state.mediaAssets,
          mediaUrls: nextMediaUrls,
        },
        presentation: nextPresentation,
      }
    })
  },

  removeStandbyBackgroundMedia: async () => {
    await saveMediaBlob(STANDBY_BG_BLOB_KEY, null)
    set((state) => {
      const nextMediaUrls = { ...state.mediaAssets.mediaUrls }
      delete nextMediaUrls[STANDBY_BG_BLOB_KEY]
      const nextPresentation: PresentationState = {
        ...state.presentation,
        standbyMediaBgKind: 'none',
        standbyMediaBgPlaying: false,
        assetsRevision: state.presentation.assetsRevision + 1,
      }
      persistSettings(nextPresentation)
      return {
        mediaAssets: {
          ...state.mediaAssets,
          mediaUrls: nextMediaUrls,
        },
        presentation: nextPresentation,
      }
    })
  },

  setStandbyMediaBgFit: (standbyMediaBgFit) =>
    set((state) => {
      const next = { ...state.presentation, standbyMediaBgFit }
      persistSettings(next)
      return { presentation: next }
    }),

  setStandbyMediaBgOverlay: (overlay) =>
    set((state) => {
      const next = {
        ...state.presentation,
        standbyMediaBgOverlay: clamp(Number(overlay.toFixed(2)), 0, 0.9),
      }
      persistSettings(next)
      return { presentation: next }
    }),

  setStandbyMediaBgPlaying: (standbyMediaBgPlaying) =>
    set((state) => ({
      presentation: { ...state.presentation, standbyMediaBgPlaying },
    })),

  setStandbyMediaBgLoop: (standbyMediaBgLoop) =>
    set((state) => {
      const next = { ...state.presentation, standbyMediaBgLoop }
      persistSettings(next)
      return { presentation: next }
    }),

  setStandbyMediaBgMuted: (standbyMediaBgMuted) =>
    set((state) => {
      const next = { ...state.presentation, standbyMediaBgMuted }
      persistSettings(next)
      return { presentation: next }
    }),

  uploadStandbyAudio: async (file) => {
    const cleanName = file.name.replace(/\.[^.]+$/, '').trim() || 'صوت انتظار'
    const url = await saveMediaBlob(STANDBY_AUDIO_BLOB_KEY, file)
    if (!url) return
    set((state) => {
      const nextMediaUrls = { ...state.mediaAssets.mediaUrls }
      nextMediaUrls[STANDBY_AUDIO_BLOB_KEY] = url
      const nextPresentation: PresentationState = {
        ...state.presentation,
        standbyAudioName: cleanName,
        standbyAudioPlaying: state.presentation.displayMode === 'standby',
        assetsRevision: state.presentation.assetsRevision + 1,
      }
      persistSettings(nextPresentation)
      return {
        mediaAssets: {
          ...state.mediaAssets,
          mediaUrls: nextMediaUrls,
        },
        presentation: nextPresentation,
      }
    })
  },

  removeStandbyAudio: async () => {
    await saveMediaBlob(STANDBY_AUDIO_BLOB_KEY, null)
    set((state) => {
      const nextMediaUrls = { ...state.mediaAssets.mediaUrls }
      delete nextMediaUrls[STANDBY_AUDIO_BLOB_KEY]
      const nextPresentation: PresentationState = {
        ...state.presentation,
        standbyAudioName: null,
        standbyAudioPlaying: false,
        assetsRevision: state.presentation.assetsRevision + 1,
      }
      persistSettings(nextPresentation)
      return {
        mediaAssets: {
          ...state.mediaAssets,
          mediaUrls: nextMediaUrls,
        },
        presentation: nextPresentation,
      }
    })
  },

  setStandbyAudioPlaying: (standbyAudioPlaying) =>
    set((state) => ({
      presentation: { ...state.presentation, standbyAudioPlaying },
    })),

  setStandbyAudioLoop: (standbyAudioLoop) =>
    set((state) => {
      const next = { ...state.presentation, standbyAudioLoop }
      persistSettings(next)
      return { presentation: next }
    }),

  setStandbyAudioVolume: (volume) =>
    set((state) => {
      const next = {
        ...state.presentation,
        standbyAudioVolume: clamp(Number(volume.toFixed(2)), 0, 1),
      }
      persistSettings(next)
      return { presentation: next }
    }),

  addMediaLibraryFile: async (file) => {
    const kind: MediaItemKind = file.type.startsWith('video/')
      ? 'video'
      : file.type.startsWith('audio/')
        ? 'audio'
        : 'image'
    const timestamp = Date.now()
    const id = `media-${timestamp}-${Math.random().toString(36).slice(2, 6)}`
    const cleanName = file.name.replace(/\.[^.]+$/, '').trim() || 'فایل رسانه'
    const item: MediaLibraryItem = {
      id,
      name: cleanName,
      kind,
      mimeType: file.type || `${kind}/*`,
      caption: '',
      fit: 'contain',
      loop: kind === 'audio',
      volume: 0.9,
      createdAt: timestamp,
      pinned: false,
      autoReturnSec: null,
      autoReturnOnEnd: kind === 'video',
      muteBgAudioDuringVideo: true,
      entranceEffect: 'fade',
      captionPosition: 'bottom',
      backdropStyle: 'black',
    }
    const url = await saveMediaBlob(id, file)
    if (!url) return null

    const nextLibrary = [item, ...get().mediaAssets.mediaLibrary]
    const metaStored = await saveMediaLibraryMeta(nextLibrary)
    if (!metaStored) return null
    set((state) => {
      const nextPresentation: PresentationState = {
        ...state.presentation,
        assetsRevision: state.presentation.assetsRevision + 1,
      }
      persistSettings(nextPresentation)
      return {
        mediaAssets: {
          ...state.mediaAssets,
          mediaLibrary: nextLibrary,
          mediaUrls: {
            ...state.mediaAssets.mediaUrls,
            [id]: url,
          },
        },
        presentation: nextPresentation,
      }
    })
    return item
  },

  updateMediaLibraryItem: async (id, patch) => {
    const current = get().mediaAssets.mediaLibrary
    const nextLibrary = current.map((item) =>
      item.id === id ? { ...item, ...patch } : item,
    )
    await saveMediaLibraryMeta(nextLibrary)
    set((state) => {
      const updatedItem = nextLibrary.find((item) => item.id === id)
      const nextPresentation: PresentationState = {
        ...state.presentation,
        ...(updatedItem && state.presentation.activeStageMediaId === id
          ? { stageMediaVolume: updatedItem.volume }
          : {}),
        ...(updatedItem && state.presentation.activeAudioId === id
          ? {
              activeAudioLoop: updatedItem.loop,
              activeAudioVolume: updatedItem.volume,
            }
          : {}),
        assetsRevision: state.presentation.assetsRevision + 1,
      }
      persistSettings(nextPresentation)
      return {
        mediaAssets: {
          ...state.mediaAssets,
          mediaLibrary: nextLibrary,
        },
        presentation: nextPresentation,
      }
    })
  },

  deleteMediaLibraryItem: async (id) => {
    await saveMediaBlob(id, null)
    const nextLibrary = get().mediaAssets.mediaLibrary.filter(
      (item) => item.id !== id,
    )
    await saveMediaLibraryMeta(nextLibrary)
    set((state) => {
      const nextUrls = { ...state.mediaAssets.mediaUrls }
      delete nextUrls[id]
      const removingStage = state.presentation.activeStageMediaId === id
      const removingAudio = state.presentation.activeAudioId === id
      const prayerMedia = Object.fromEntries(
        Object.entries(state.presentation.prayerMedia).flatMap(([key, media]) => {
          const cleaned = { ...media, audioId: media.audioId === id ? undefined : media.audioId, videoId: media.videoId === id ? undefined : media.videoId }
          return cleaned.audioId || cleaned.videoId ? [[key, cleaned]] : []
        }),
      )
      const nextPresentation: PresentationState = {
        ...state.presentation,
        prayerMedia,
        ...(removingStage
          ? {
              activeStageMediaId: null,
              stageMediaPlaying: false,
              displayMode:
                state.presentation.displayMode === 'media'
                  ? 'live'
                  : state.presentation.displayMode,
            }
          : {}),
        ...(removingAudio
          ? {
              activeAudioId: null,
              activeAudioPlaying: false,
            }
          : {}),
        assetsRevision: state.presentation.assetsRevision + 1,
      }
      const nextPlaylist = state.playlist.filter(
        (item) => !(item.itemType === 'media' && item.mediaId === id),
      )
      if (nextPlaylist.length !== state.playlist.length) {
        persistPlaylist(nextPlaylist)
      }
      persistSettings(nextPresentation)
      return {
        playlist: nextPlaylist,
        activePlaylistItemId:
          nextPlaylist.some((item) => item.id === state.activePlaylistItemId)
            ? state.activePlaylistItemId
            : null,
        mediaAssets: {
          ...state.mediaAssets,
          mediaLibrary: nextLibrary,
          mediaUrls: nextUrls,
        },
        presentation: nextPresentation,
      }
    })
  },

  playStageMedia: (id) =>
    set((state) => {
      const target = state.mediaAssets.mediaLibrary.find((item) => item.id === id)
      if (!target || target.kind === 'audio') return state

      const shouldDuckAudio =
        target.kind === 'video' && target.muteBgAudioDuringVideo !== false
      const hadActiveAudio = Boolean(
        state.presentation.activeAudioId && state.presentation.activeAudioPlaying,
      )
      const nextPausedForVideo = shouldDuckAudio
        ? state.pausedAudioForVideo || hadActiveAudio
        : false
      const shouldRestoreAudio =
        !shouldDuckAudio &&
        state.pausedAudioForVideo &&
        Boolean(state.presentation.activeAudioId)

      return {
        pausedAudioForVideo: nextPausedForVideo,
        presentation: {
          ...state.presentation,
          displayMode: 'media',
          activeStageMediaId: id,
          stageMediaPlaying: true,
          stageMediaMuted: false,
          stageMediaVolume: target.volume,
          stageMediaSeekVersion: state.presentation.stageMediaSeekVersion + 1,
          ...(shouldDuckAudio && hadActiveAudio ? { activeAudioPlaying: false } : {}),
          ...(shouldRestoreAudio ? { activeAudioPlaying: true } : {}),
        },
      }
    }),

  toggleQuickStageMedia: () => {
    const state = get()
    if (state.presentation.displayMode === 'media') {
      state.exitMediaMode()
      return true
    }
    const stageItems = state.mediaAssets.mediaLibrary.filter(
      (item) => item.kind !== 'audio',
    )
    if (stageItems.length === 0) return false
    const lastActive = state.presentation.activeStageMediaId
      ? stageItems.find((item) => item.id === state.presentation.activeStageMediaId)
      : undefined
    const pinnedFirst = stageItems.find((item) => item.pinned)
    const target = lastActive ?? pinnedFirst ?? stageItems[0]
    if (!target) return false
    state.playStageMedia(target.id)
    return true
  },

  handleStageMediaEnded: () => {
    const state = get()
    const activeId = state.presentation.activeStageMediaId
    const activeMedia = activeId
      ? state.mediaAssets.mediaLibrary.find((item) => item.id === activeId)
      : undefined
    if (activeMedia?.autoReturnOnEnd) {
      state.exitMediaMode()
      return
    }
    set((prev) => ({
      presentation: { ...prev.presentation, stageMediaPlaying: false },
    }))
  },

  exitMediaMode: () =>
    set((state) => ({
      pausedAudioForVideo: false,
      presentation: {
        ...state.presentation,
        displayMode: 'live',
        stageMediaPlaying: false,
        ...(state.pausedAudioForVideo && state.presentation.activeAudioId
          ? { activeAudioPlaying: true }
          : {}),
      },
    })),

  setStageMediaPlaying: (stageMediaPlaying) =>
    set((state) => ({
      presentation: { ...state.presentation, stageMediaPlaying },
    })),

  setStageMediaMuted: (stageMediaMuted) =>
    set((state) => ({
      presentation: { ...state.presentation, stageMediaMuted },
    })),

  setStageMediaVolume: (volume) =>
    set((state) => ({
      presentation: {
        ...state.presentation,
        stageMediaVolume: clamp(Number(volume.toFixed(2)), 0, 1),
      },
    })),

  restartStageMedia: () =>
    set((state) => ({
      presentation: {
        ...state.presentation,
        stageMediaPlaying: true,
        stageMediaSeekVersion: state.presentation.stageMediaSeekVersion + 1,
      },
    })),

  playBackgroundAudio: (id) =>
    set((state) => {
      const target = state.mediaAssets.mediaLibrary.find((item) => item.id === id)
      if (!target || target.kind !== 'audio') return state
      return {
        pausedAudioForVideo: false,
        presentation: {
          ...state.presentation,
          activeAudioId: id,
          activeAudioPlaying: true,
          activeAudioLoop: target.loop,
          activeAudioVolume: target.volume,
        },
      }
    }),

  stopBackgroundAudio: () =>
    set((state) => ({
      pausedAudioForVideo: false,
      presentation: {
        ...state.presentation,
        activeAudioId: null,
        activeAudioPlaying: false,
      },
    })),

  setActiveAudioPlaying: (activeAudioPlaying) =>
    set((state) => ({
      pausedAudioForVideo: false,
      presentation: { ...state.presentation, activeAudioPlaying },
    })),

  setActiveAudioLoop: (activeAudioLoop) =>
    set((state) => ({
      presentation: { ...state.presentation, activeAudioLoop },
    })),

  setActiveAudioVolume: (volume) =>
    set((state) => ({
      presentation: {
        ...state.presentation,
        activeAudioVolume: clamp(Number(volume.toFixed(2)), 0, 1),
      },
    })),

  setSafeMargin: (margin) =>
    set((state) => {
      const next = {
        ...state.presentation,
        safeMargin: clamp(Number(margin.toFixed(1)), 0, 10),
      }
      persistSettings(next)
      return { presentation: next }
    }),

  addToPlaylist: (duaId, startVerseIndex, note) =>
    set((state) => {
      const item: PlaylistItem = {
        id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        itemType: 'dua',
        duaId,
        startVerseIndex:
          typeof startVerseIndex === 'number' && startVerseIndex > 0
            ? startVerseIndex
            : undefined,
        note: note?.trim() || undefined,
      }
      const nextPlaylist = [...state.playlist, item]
      persistPlaylist(nextPlaylist)
      return { playlist: nextPlaylist }
    }),

  addMediaToPlaylist: (mediaId, note) =>
    set((state) => {
      const target = state.mediaAssets.mediaLibrary.find((m) => m.id === mediaId)
      if (!target) return state
      const item: PlaylistItem = {
        id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        itemType: 'media',
        duaId: '',
        mediaId,
        note: note?.trim() || undefined,
      }
      const nextPlaylist = [...state.playlist, item]
      persistPlaylist(nextPlaylist)
      return { playlist: nextPlaylist }
    }),

  removeFromPlaylist: (itemId) =>
    set((state) => {
      const nextPlaylist = state.playlist.filter((item) => item.id !== itemId)
      persistPlaylist(nextPlaylist)
      return {
        playlist: nextPlaylist,
        activePlaylistItemId:
          state.activePlaylistItemId === itemId ? null : state.activePlaylistItemId,
      }
    }),

  movePlaylistItem: (itemId, direction) =>
    set((state) => {
      const idx = state.playlist.findIndex((item) => item.id === itemId)
      if (idx === -1) return state
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1
      if (targetIdx < 0 || targetIdx >= state.playlist.length) return state
      const nextPlaylist = [...state.playlist]
      const [moved] = nextPlaylist.splice(idx, 1)
      nextPlaylist.splice(targetIdx, 0, moved)
      persistPlaylist(nextPlaylist)
      return { playlist: nextPlaylist }
    }),

  clearPlaylist: () => {
    persistPlaylist([])
    set({ playlist: [], activePlaylistItemId: null })
  },

  activatePlaylistItem: async (itemId) => {
    const item = get().playlist.find((entry) => entry.id === itemId)
    if (!item) return

    if (item.itemType === 'media' && item.mediaId) {
      const targetMedia = get().mediaAssets.mediaLibrary.find(
        (m) => m.id === item.mediaId,
      )
      if (!targetMedia) return
      if (targetMedia.kind === 'audio') {
        get().playBackgroundAudio(targetMedia.id)
      } else {
        get().playStageMedia(targetMedia.id)
      }
      set({ activePlaylistItemId: item.id })
      return
    }

    const targetDua = get().duas.find((d) => d.id === item.duaId)
    if (!targetDua) return

    const desiredIndex = item.startVerseIndex ?? 0
    set((state) => {
      const next: PresentationState = {
        ...state.presentation,
        duaId: targetDua.id,
        verseIndex:
          !targetDua.isLazy || targetDua.isLoaded
            ? clampVerseIndex(desiredIndex, targetDua.verses.length)
            : desiredIndex,
        displayMode: 'live',
        stageMediaPlaying: false,
        standbyAudioPlaying: false,
      }
      persistSettings(next)
      return {
        presentation: next,
        activePlaylistItemId: item.id,
      }
    })

    if (targetDua.isLazy && !targetDua.isLoaded) {
      await get().ensureDuaLoaded(targetDua.id, desiredIndex)
    }
  },

  nextPlaylistItem: async () => {
    const { playlist, activePlaylistItemId } = get()
    if (playlist.length === 0) return
    const currentIdx = activePlaylistItemId
      ? playlist.findIndex((item) => item.id === activePlaylistItemId)
      : -1
    const nextItem = playlist[currentIdx + 1] ?? playlist[0]
    if (nextItem) {
      await get().activatePlaylistItem(nextItem.id)
    }
  },

  saveCurrentAsPreset: async (name) => {
    const cleanName = name.trim()
    if (!cleanName) return null
    const { presentation, mediaAssets, presets } = get()
    const preset: CeremonyPreset = {
      id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      createdAt: Date.now(),
      hasBackground: Boolean(mediaAssets.backgroundDataUrl),
      hasLogo: Boolean(mediaAssets.logoDataUrl),
      settings: extractPresetSettings(presentation),
    }

    if (preset.hasBackground || preset.hasLogo) {
      await savePresetMediaSnapshot(
        preset.id,
        mediaAssets.backgroundDataUrl,
        mediaAssets.logoDataUrl,
      )
    }

    const nextPresets = [preset, ...presets]
    persistPresets(nextPresets)
    set({ presets: nextPresets })
    return preset
  },

  applyPreset: async (presetId) => {
    const preset = get().presets.find((item) => item.id === presetId)
    if (!preset) return

    const snapshot =
      preset.hasBackground || preset.hasLogo
        ? await loadPresetMediaSnapshot(preset.id)
        : { backgroundDataUrl: null, logoDataUrl: null }

    const nextBackground = preset.hasBackground ? snapshot.backgroundDataUrl : null
    const nextLogo = preset.hasLogo ? snapshot.logoDataUrl : null

    await Promise.all([
      saveBackgroundAsset(nextBackground),
      saveLogoAsset(nextLogo),
    ])

    set((state) => {
      const fontIsValid =
        BUILTIN_FONTS.has(preset.settings.arabicFont) ||
        state.mediaAssets.customFonts.some(
          (font) => font.fontFamily === preset.settings.arabicFont,
        )

      const nextPresentation: PresentationState = {
        ...state.presentation,
        ...preset.settings,
        arabicFont: fontIsValid ? preset.settings.arabicFont : 'scheherazade',
        assetsRevision: state.presentation.assetsRevision + 1,
      }
      persistSettings(nextPresentation)
      return {
        presentation: nextPresentation,
        mediaAssets: {
          ...state.mediaAssets,
          backgroundDataUrl: nextBackground,
          logoDataUrl: nextLogo,
        },
      }
    })
  },

  deletePreset: async (presetId) => {
    await deletePresetMediaSnapshot(presetId)
    set((state) => {
      const nextPresets = state.presets.filter((item) => item.id !== presetId)
      persistPresets(nextPresets)
      return { presets: nextPresets }
    })
  },

  setAutoAdvanceEnabled: (autoAdvanceEnabled) => set({ autoAdvanceEnabled }),

  setAutoAdvanceIntervalSec: (seconds) =>
    set({
      autoAdvanceIntervalSec: clamp(Math.round(seconds), 3, 60),
    }),

  setAutoAdvanceLoop: (autoAdvanceLoop) => set({ autoAdvanceLoop }),

  advanceAutoSlide: () =>
    set((state) => {
      if (state.presentation.displayMode !== 'live') return state
      const activeDua = state.duas.find((item) => item.id === state.presentation.duaId)
      const total = activeDua?.verses.length ?? 0
      if (total === 0) return state

      const step = state.presentation.versesPerSlide
      const nextIndex = state.presentation.verseIndex + step
      if (nextIndex < total) {
        const next: PresentationState = {
          ...state.presentation,
          verseIndex: nextIndex,
        }
        persistSettings(next)
        return { presentation: next }
      }

      if (state.autoAdvanceLoop) {
        const next: PresentationState = {
          ...state.presentation,
          verseIndex: 0,
        }
        persistSettings(next)
        return { presentation: next }
      }

      return { autoAdvanceEnabled: false }
    }),

  setBackgroundEnabled: (backgroundEnabled) =>
    set((state) => {
      const next = { ...state.presentation, backgroundEnabled }
      persistSettings(next)
      return { presentation: next }
    }),

  setBackgroundOverlay: (overlay) =>
    set((state) => {
      const next = {
        ...state.presentation,
        backgroundOverlay: clamp(Number(overlay.toFixed(2)), 0, 0.9),
      }
      persistSettings(next)
      return { presentation: next }
    }),

  setBackgroundBlur: (blur) =>
    set((state) => {
      const next = {
        ...state.presentation,
        backgroundBlur: clamp(Math.round(blur), 0, 24),
      }
      persistSettings(next)
      return { presentation: next }
    }),

  setBackgroundFit: (backgroundFit) =>
    set((state) => {
      const next = { ...state.presentation, backgroundFit }
      persistSettings(next)
      return { presentation: next }
    }),

  uploadBackgroundImage: async (file) => {
    const dataUrl = await optimizeBackgroundImageFile(file)
    const stored = await saveBackgroundAsset(dataUrl)
    if (!stored) return
    set((state) => {
      const nextPresentation: PresentationState = {
        ...state.presentation,
        backgroundEnabled: true,
        assetsRevision: state.presentation.assetsRevision + 1,
      }
      persistSettings(nextPresentation)
      return {
        mediaAssets: {
          ...state.mediaAssets,
          backgroundDataUrl: dataUrl,
        },
        presentation: nextPresentation,
      }
    })
  },

  removeBackgroundImage: async () => {
    await saveBackgroundAsset(null)
    set((state) => {
      const nextPresentation: PresentationState = {
        ...state.presentation,
        assetsRevision: state.presentation.assetsRevision + 1,
      }
      persistSettings(nextPresentation)
      return {
        mediaAssets: {
          ...state.mediaAssets,
          backgroundDataUrl: null,
        },
        presentation: nextPresentation,
      }
    })
  },

  setLogoEnabled: (logoEnabled) =>
    set((state) => {
      const next = { ...state.presentation, logoEnabled }
      persistSettings(next)
      return { presentation: next }
    }),

  setLogoPosition: (logoPosition) =>
    set((state) => {
      const next = { ...state.presentation, logoPosition }
      persistSettings(next)
      return { presentation: next }
    }),

  setLogoVisibility: (logoVisibility) =>
    set((state) => {
      const next = { ...state.presentation, logoVisibility }
      persistSettings(next)
      return { presentation: next }
    }),

  setLogoSize: (size) =>
    set((state) => {
      const next = {
        ...state.presentation,
        logoSize: clamp(Math.round(size), 4, 24),
      }
      persistSettings(next)
      return { presentation: next }
    }),

  setLogoOpacity: (opacity) =>
    set((state) => {
      const next = {
        ...state.presentation,
        logoOpacity: clamp(Number(opacity.toFixed(2)), 0.1, 1),
      }
      persistSettings(next)
      return { presentation: next }
    }),

  uploadLogoImage: async (file) => {
    const dataUrl = await readFileAsDataUrl(file)
    const stored = await saveLogoAsset(dataUrl)
    if (!stored) return
    set((state) => {
      const nextPresentation: PresentationState = {
        ...state.presentation,
        logoEnabled: true,
        assetsRevision: state.presentation.assetsRevision + 1,
      }
      persistSettings(nextPresentation)
      return {
        mediaAssets: {
          ...state.mediaAssets,
          logoDataUrl: dataUrl,
        },
        presentation: nextPresentation,
      }
    })
  },

  removeLogoImage: async () => {
    await saveLogoAsset(null)
    set((state) => {
      const nextPresentation: PresentationState = {
        ...state.presentation,
        assetsRevision: state.presentation.assetsRevision + 1,
      }
      persistSettings(nextPresentation)
      return {
        mediaAssets: {
          ...state.mediaAssets,
          logoDataUrl: null,
        },
        presentation: nextPresentation,
      }
    })
  },

  uploadCustomFont: async (file) => {
    try {
      const dataUrl = await readFileAsDataUrl(file)
      const timestamp = Date.now()
      const cleanName =
        file.name.replace(/\.(ttf|otf|woff2?)$/i, '').trim() || 'فونت سفارشی'
      const asset: CustomFontAsset = {
        id: `font-${timestamp}-${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName,
        fontFamily: `MehrabCustomFont_${timestamp}`,
        dataUrl,
      }
      const nextFonts = [...get().mediaAssets.customFonts, asset]
      const stored = await saveCustomFontsAsset(nextFonts)
      if (!stored) return null
      await registerCustomFontFace(asset)
      set((state) => {
        const nextPresentation: PresentationState = {
          ...state.presentation,
          arabicFont: asset.fontFamily,
          assetsRevision: state.presentation.assetsRevision + 1,
        }
        persistSettings(nextPresentation)
        return {
          mediaAssets: {
            ...state.mediaAssets,
            customFonts: nextFonts,
          },
          presentation: nextPresentation,
        }
      })
      return asset
    } catch {
      return null
    }
  },

  removeCustomFont: async (fontId) => {
    const currentFonts = get().mediaAssets.customFonts
    const target = currentFonts.find((font) => font.id === fontId)
    if (!target) return
    const nextFonts = currentFonts.filter((font) => font.id !== fontId)
    await saveCustomFontsAsset(nextFonts)
    set((state) => {
      const nextFont =
        state.presentation.arabicFont === target.fontFamily
          ? 'scheherazade'
          : state.presentation.arabicFont
      const nextPresentation: PresentationState = {
        ...state.presentation,
        arabicFont: nextFont,
        assetsRevision: state.presentation.assetsRevision + 1,
      }
      persistSettings(nextPresentation)
      return {
        mediaAssets: {
          ...state.mediaAssets,
          customFonts: nextFonts,
        },
        presentation: nextPresentation,
      }
    })
  },

  addCustomDua: async (dua) => {
    const normalized: Dua = {
      ...dua,
      isCustom: true,
      isLoaded: true,
      verseCount: dua.verses.length,
    }
    await saveCustomDua(normalized)
    set((state) => {
      const nextPresentation: PresentationState = {
        ...state.presentation,
        duaId: normalized.id,
        verseIndex: 0,
      }
      persistSettings(nextPresentation)
      return {
        duas: [normalized, ...state.duas.filter((item) => item.id !== normalized.id)],
        presentation: nextPresentation,
      }
    })
  },

  updateCustomDua: async (dua) => {
    const normalized: Dua = {
      ...dua,
      isCustom: true,
      isLoaded: true,
      verseCount: dua.verses.length,
    }
    await saveCustomDua(normalized)
    set((state) => {
      const exists = state.duas.some((item) => item.id === normalized.id)
      const nextDuas = exists
        ? state.duas.map((item) => (item.id === normalized.id ? normalized : item))
        : [normalized, ...state.duas]
      const isActive = state.presentation.duaId === normalized.id
      const nextPresentation: PresentationState = isActive
        ? {
            ...state.presentation,
            verseIndex: clampVerseIndex(
              state.presentation.verseIndex,
              normalized.verses.length,
            ),
          }
        : state.presentation
      if (isActive) {
        persistSettings(nextPresentation)
      }
      return {
        duas: nextDuas,
        presentation: nextPresentation,
      }
    })
  },

  duplicateAsCustomDua: async (sourceDuaId) => {
    const loadedSource = await get().ensureDuaLoaded(sourceDuaId)
    const source = loadedSource ?? get().duas.find((item) => item.id === sourceDuaId)
    if (!source) return null
    const timestamp = Date.now()
    const cloned: Dua = {
      ...source,
      id: `custom-${timestamp}-${Math.random().toString(36).slice(2, 6)}`,
      title: source.title.includes('(نسخه سفارشی)')
        ? source.title
        : `${source.title} (نسخه سفارشی)`,
      isCustom: true,
      isLazy: false,
      isLoaded: true,
      verseCount: source.verses.length,
      verses: source.verses.map((verse, idx) => ({
        ...verse,
        id: `cv-${timestamp}-${idx}`,
      })),
    }
    await saveCustomDua(cloned)
    set((state) => {
      const nextPresentation: PresentationState = {
        ...state.presentation,
        duaId: cloned.id,
        verseIndex: 0,
      }
      persistSettings(nextPresentation)
      return {
        duas: [cloned, ...state.duas],
        presentation: nextPresentation,
      }
    })
    return cloned
  },

  importDuas: async (newDuas) => {
    const normalizedList = newDuas.map((dua) => ({
      ...dua,
      isCustom: true,
      isLoaded: true,
      verseCount: dua.verses.length,
    }))
    for (const dua of normalizedList) {
      await saveCustomDua(dua)
    }
    if (normalizedList.length === 0) return
    set((state) => {
      const nextPresentation: PresentationState = {
        ...state.presentation,
        duaId: normalizedList[0].id,
        verseIndex: 0,
      }
      persistSettings(nextPresentation)
      return {
        duas: [...normalizedList, ...state.duas],
        presentation: nextPresentation,
      }
    })
  },

  deleteCustomDua: async (duaId) => {
    await removeCustomDua(duaId)
    const prefix = `${duaId}::`
    const currentSlideBgs = get().mediaAssets.slideBackgrounds
    const hasScopedBg = Object.keys(currentSlideBgs).some((k) => k.startsWith(prefix))
    const nextSlideBgs = hasScopedBg
      ? Object.fromEntries(
          Object.entries(currentSlideBgs).filter(([k]) => !k.startsWith(prefix)),
        )
      : currentSlideBgs
    if (hasScopedBg) {
      await saveSlideBackgroundsAsset(nextSlideBgs)
    }
    set((state) => {
      const remaining = state.duas.filter((item) => item.id !== duaId)
      const nextPlaylist = state.playlist.filter((item) => item.duaId !== duaId)
      if (nextPlaylist.length !== state.playlist.length) {
        persistPlaylist(nextPlaylist)
      }
      const cleanedOverrides = Object.fromEntries(
        Object.entries(state.presentation.slideOverrides).filter(
          ([k]) => !k.startsWith(prefix),
        ),
      )
      const isDeletingActive = state.presentation.duaId === duaId
      const nextPresentation: PresentationState = {
        ...state.presentation,
        slideOverrides: cleanedOverrides,
        prayerMedia: Object.fromEntries(Object.entries(state.presentation.prayerMedia).filter(
          ([key]) => !key.startsWith(`[${JSON.stringify(duaId)},`),
        )),
        ...(isDeletingActive
          ? {
              duaId: remaining[0]?.id ?? '',
              verseIndex: 0,
            }
          : {}),
        assetsRevision: hasScopedBg
          ? state.presentation.assetsRevision + 1
          : state.presentation.assetsRevision,
      }
      persistSettings(nextPresentation)
      return {
        duas: remaining,
        playlist: nextPlaylist,
        mediaAssets: hasScopedBg
          ? { ...state.mediaAssets, slideBackgrounds: nextSlideBgs }
          : state.mediaAssets,
        presentation: nextPresentation,
      }
    })
  },

  getActiveDua: () => {
    const state = get()
    return state.duas.find((item) => item.id === state.presentation.duaId) ?? null
  },
}))

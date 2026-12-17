export type DuaCategory = 'dua' | 'qadr' | 'ziyarat' | 'monajat' | 'noheh' | 'dhikr'

export type DuaLayoutMode = 'standard' | 'couplet'

export interface Verse {
  id: string
  arabic: string
  persian?: string
  cue?: string
}

export interface Dua {
  id: string
  title: string
  subtitle?: string
  category: DuaCategory
  layoutMode?: DuaLayoutMode
  verses: Verse[]
  verseCount?: number
  isCustom?: boolean
  isLazy?: boolean
  isLoaded?: boolean
}

export type ThemeId =
  | 'celebration-alavi'
  | 'mehrab-night'
  | 'celestial-navy'
  | 'razavi-emerald'
  | 'ashura-crimson'
  | 'high-contrast'

export type BuiltinFontId = 'scheherazade' | 'amiri' | 'noto-naskh' | 'vazirmatn'

export type ArabicFontFamily = BuiltinFontId | string

export type DisplayMode = 'live' | 'blackout' | 'standby' | 'media' | 'quiz'

export type StandbyLayoutStyle = 'classic' | 'ornate' | 'clock-focus'

export type MediaItemKind = 'image' | 'video' | 'audio'

export type MediaEntranceEffect = 'fade' | 'zoom' | 'none'

export type MediaCaptionPosition = 'bottom' | 'top'

export type MediaBackdropStyle = 'black' | 'theme'

export interface MediaLibraryItem {
  id: string
  name: string
  kind: MediaItemKind
  mimeType: string
  caption: string
  fit: BackgroundFit
  loop: boolean
  volume: number
  createdAt: number
  pinned?: boolean
  autoReturnSec?: number | null
  autoReturnOnEnd?: boolean
  muteBgAudioDuringVideo?: boolean
  entranceEffect?: MediaEntranceEffect
  captionPosition?: MediaCaptionPosition
  backdropStyle?: MediaBackdropStyle
}

export type LogoPosition =
  | 'top-right'
  | 'top-center'
  | 'top-left'
  | 'bottom-right'
  | 'bottom-center'
  | 'bottom-left'

export type LogoVisibility = 'always' | 'standby-only'

export type BackgroundFit = 'cover' | 'contain'

export interface CustomFontAsset {
  id: string
  name: string
  fontFamily: string
  dataUrl: string
}

export interface CustomFontSummary {
  id: string
  name: string
  fontFamily: string
}

export type SlideTransitionEffect = 'fade' | 'slide-up' | 'zoom' | 'stagger' | 'none'

export type AnimationSpeed = 'fast' | 'normal' | 'slow'

export type TextShadowIntensity = 'none' | 'soft' | 'strong'

export interface SlideOverrideConfig {
  themeId?: ThemeId
  arabicColor?: string
  persianColor?: string
  fontScaleMultiplier?: number
  hasCustomBackground?: boolean
  backgroundOverlay?: number
  backgroundFit?: BackgroundFit
}

export interface PrayerBackgroundMedia {
  audioId?: string
  videoId?: string
}

export interface StoredMediaAssets {
  backgroundDataUrl: string | null
  logoDataUrl: string | null
  customFonts: CustomFontAsset[]
  slideBackgrounds: Record<string, string>
  mediaLibrary: MediaLibraryItem[]
  mediaUrls: Record<string, string>
}

export interface ThemeConfig {
  id: ThemeId
  name: string
  swatch: string
  backgroundStyle: string
  arabicColor: string
  persianColor: string
  accentColor: string
  borderColor: string
  tickerBg: string
  tickerText: string
  metaText: string
}

export interface PlaylistItem {
  id: string
  itemType?: 'dua' | 'media'
  duaId: string
  mediaId?: string
  startVerseIndex?: number
  note?: string
}

export interface PresentationState {
  duaId: string
  verseIndex: number
  versesPerSlide: 1 | 2 | 3
  showTranslation: boolean
  showFrame: boolean
  showHeaderMeta: boolean
  displayMode: DisplayMode
  quizIndex: number
  quizRevealed: boolean
  fontScale: number
  persianFontScale: number
  arabicLineHeight: number
  persianLineHeight: number
  arabicFont: ArabicFontFamily
  arabicColorOverride: string | null
  persianColorOverride: string | null
  textShadow: TextShadowIntensity
  slideAnimation: SlideTransitionEffect
  animationSpeed: AnimationSpeed
  themeId: ThemeId
  tickerEnabled: boolean
  tickerText: string
  standbyTitle: string
  standbySubtitle: string
  standbyShowClock: boolean
  standbyCountdownEndMs: number | null
  standbyCountdownLabel: string
  standbyLayout: StandbyLayoutStyle
  standbyShowEmblem: boolean
  standbyMediaBgKind: 'none' | 'image' | 'video'
  standbyMediaBgFit: BackgroundFit
  standbyMediaBgOverlay: number
  standbyMediaBgLoop: boolean
  standbyMediaBgPlaying: boolean
  standbyMediaBgMuted: boolean
  standbyAudioName: string | null
  standbyAudioPlaying: boolean
  standbyAudioLoop: boolean
  standbyAudioVolume: number
  activeStageMediaId: string | null
  stageMediaPlaying: boolean
  stageMediaMuted: boolean
  stageMediaVolume: number
  stageMediaSeekVersion: number
  activeAudioId: string | null
  activeAudioPlaying: boolean
  activeAudioLoop: boolean
  activeAudioVolume: number
  safeMargin: number
  backgroundEnabled: boolean
  backgroundOverlay: number
  backgroundBlur: number
  backgroundFit: BackgroundFit
  logoEnabled: boolean
  logoPosition: LogoPosition
  logoVisibility: LogoVisibility
  logoSize: number
  logoOpacity: number
  slideOverrides: Record<string, SlideOverrideConfig>
  prayerMedia: Record<string, PrayerBackgroundMedia>
  prayerMediaPlaying: boolean
  assetsRevision: number
}

export interface CeremonyPresetSettings {
  versesPerSlide: 1 | 2 | 3
  showTranslation: boolean
  showFrame: boolean
  showHeaderMeta: boolean
  fontScale: number
  persianFontScale: number
  arabicLineHeight: number
  persianLineHeight: number
  arabicFont: ArabicFontFamily
  arabicColorOverride: string | null
  persianColorOverride: string | null
  textShadow: TextShadowIntensity
  slideAnimation: SlideTransitionEffect
  animationSpeed: AnimationSpeed
  themeId: ThemeId
  tickerEnabled: boolean
  tickerText: string
  standbyTitle: string
  standbySubtitle: string
  standbyShowClock: boolean
  standbyCountdownLabel: string
  standbyLayout: StandbyLayoutStyle
  standbyShowEmblem: boolean
  safeMargin: number
  backgroundEnabled: boolean
  backgroundOverlay: number
  backgroundBlur: number
  backgroundFit: BackgroundFit
  logoEnabled: boolean
  logoPosition: LogoPosition
  logoVisibility: LogoVisibility
  logoSize: number
  logoOpacity: number
}

export interface CeremonyPreset {
  id: string
  name: string
  createdAt: number
  hasBackground: boolean
  hasLogo: boolean
  settings: CeremonyPresetSettings
}

export interface SyncPayload {
  state: PresentationState
  activeDua: Dua | null
  timestamp: number
}

export type SyncMessage =
  | { type: 'STATE_UPDATE'; payload: SyncPayload }
  | { type: 'ASSETS_UPDATED'; revision: number }
  | { type: 'REQUEST_SYNC' }
  | { type: 'PROJECTOR_PING'; senderId: string }
  | { type: 'PROJECTOR_PONG'; senderId: string }
  | { type: 'PROJECTOR_COMMAND'; command: 'NEXT_SLIDE' | 'PREV_SLIDE' }
  | { type: 'MEDIA_ENDED'; target: 'stage' | 'audio' | 'standby-audio' | 'standby-video' }

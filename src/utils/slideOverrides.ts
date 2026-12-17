import type { SlideOverrideConfig } from '../types/dua'

export function getSlideOverrideKey(duaId: string, verseId: string): string {
  return `${duaId}::${verseId}`
}

export function cleanSlideOverrideConfig(
  config: SlideOverrideConfig,
): SlideOverrideConfig | null {
  const cleaned: SlideOverrideConfig = {}
  if (config.themeId) cleaned.themeId = config.themeId
  if (config.arabicColor) cleaned.arabicColor = config.arabicColor
  if (config.persianColor) cleaned.persianColor = config.persianColor
  if (
    typeof config.fontScaleMultiplier === 'number' &&
    Math.abs(config.fontScaleMultiplier - 1) > 0.01
  ) {
    cleaned.fontScaleMultiplier = Number(config.fontScaleMultiplier.toFixed(2))
  }
  if (config.hasCustomBackground) {
    cleaned.hasCustomBackground = true
    if (typeof config.backgroundOverlay === 'number') {
      cleaned.backgroundOverlay = Number(config.backgroundOverlay.toFixed(2))
    }
    if (config.backgroundFit) {
      cleaned.backgroundFit = config.backgroundFit
    }
  }
  return Object.keys(cleaned).length > 0 ? cleaned : null
}

// JSON encoding avoids collisions between arbitrary custom dua and verse IDs.
export function getPrayerMediaKey(duaId: string, verseId?: string): string {
  return JSON.stringify([duaId, verseId ?? null])
}

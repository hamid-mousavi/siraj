import type {
  CustomFontAsset,
  MediaLibraryItem,
  StoredMediaAssets,
} from '../types/dua'
import { describeStorageError, emitStorageError } from './storageEvents'

const ASSETS_DB_NAME = 'mehrab-assets-db'
const ASSETS_DB_VERSION = 2
const ASSETS_STORE_NAME = 'assets'
const MEDIA_BLOBS_STORE = 'media_blobs'

const BACKGROUND_KEY = 'custom_background'
const LOGO_KEY = 'custom_logo'
const FONTS_KEY = 'custom_fonts'
const SLIDE_BACKGROUNDS_KEY = 'slide_backgrounds'
const MEDIA_LIBRARY_KEY = 'media_library_meta'

export const STANDBY_BG_BLOB_KEY = 'standby-bg'
export const STANDBY_AUDIO_BLOB_KEY = 'standby-audio'

interface StoredBlobRecord {
  blob: Blob
  updatedAt: number
}

const loadedFontFamilies = new Set<string>()
const cachedBlobUrls = new Map<string, { updatedAt: number; url: string }>()

function openAssetsDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'))
      return
    }
    const request = indexedDB.open(ASSETS_DB_NAME, ASSETS_DB_VERSION)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(ASSETS_STORE_NAME)) {
        database.createObjectStore(ASSETS_STORE_NAME)
      }
      if (!database.objectStoreNames.contains(MEDIA_BLOBS_STORE)) {
        database.createObjectStore(MEDIA_BLOBS_STORE)
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Failed to open assets DB'))
  })
}

async function readAssetValue<T>(
  key: string,
  fallback: T,
  storeName = ASSETS_STORE_NAME,
): Promise<T> {
  try {
    const db = await openAssetsDatabase()
    return await new Promise<T>((resolve) => {
      const tx = db.transaction(storeName, 'readonly')
      const store = tx.objectStore(storeName)
      const request = store.get(key)
      request.onsuccess = () => {
        resolve(request.result !== undefined ? (request.result as T) : fallback)
      }
      request.onerror = () => resolve(fallback)
    })
  } catch {
    return fallback
  }
}

let lastStorageFailureAt = 0

function reportStorageFailure(error: unknown): void {
  // Coalesce bursts of failures (e.g. a multi-file upload) into one banner
  const now = Date.now()
  if (now - lastStorageFailureAt < 1500) return
  lastStorageFailureAt = now
  emitStorageError(describeStorageError(error))
}

async function writeAssetValue<T>(
  key: string,
  value: T,
  storeName = ASSETS_STORE_NAME,
): Promise<boolean> {
  try {
    const db = await openAssetsDatabase()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite')
      const store = tx.objectStore(storeName)
      const request = value === null ? store.delete(key) : store.put(value, key)
      let requestError: DOMException | null = null
      request.onerror = () => { requestError = request.error }
      tx.oncomplete = () => { db.close(); resolve() }
      tx.onerror = () => { db.close(); reject(requestError ?? tx.error ?? new Error('IndexedDB write failed')) }
      tx.onabort = () => { db.close(); reject(requestError ?? tx.error ?? new Error('transaction aborted')) }
    })
    return true
  } catch (error) {
    reportStorageFailure(error)
    return false
  }
}

async function readAllMediaBlobUrls(
  knownKeys: string[],
): Promise<Record<string, string>> {
  const result: Record<string, string> = {}
  const activeKeySet = new Set(knownKeys)

  // Revoke any cached URLs no longer in knownKeys
  for (const [cachedKey, entry] of cachedBlobUrls.entries()) {
    if (!activeKeySet.has(cachedKey)) {
      URL.revokeObjectURL(entry.url)
      cachedBlobUrls.delete(cachedKey)
    }
  }

  await Promise.all(
    knownKeys.map(async (key) => {
      const record = await readAssetValue<StoredBlobRecord | Blob | null>(
        key,
        null,
        MEDIA_BLOBS_STORE,
      )
      if (!record) {
        const existing = cachedBlobUrls.get(key)
        if (existing) {
          URL.revokeObjectURL(existing.url)
          cachedBlobUrls.delete(key)
        }
        return
      }

      const blob = record instanceof Blob ? record : record.blob
      const updatedAt = record instanceof Blob ? 1 : record.updatedAt
      if (!(blob instanceof Blob)) return

      const cached = cachedBlobUrls.get(key)
      if (cached && cached.updatedAt === updatedAt) {
        result[key] = cached.url
        return
      }

      if (cached) {
        URL.revokeObjectURL(cached.url)
      }
      const url = URL.createObjectURL(blob)
      cachedBlobUrls.set(key, { updatedAt, url })
      result[key] = url
    }),
  )

  return result
}

export async function loadAllMediaAssets(): Promise<StoredMediaAssets> {
  const [
    backgroundDataUrl,
    logoDataUrl,
    customFonts,
    slideBackgrounds,
    mediaLibraryRaw,
  ] = await Promise.all([
    readAssetValue<string | null>(BACKGROUND_KEY, null),
    readAssetValue<string | null>(LOGO_KEY, null),
    readAssetValue<CustomFontAsset[]>(FONTS_KEY, []),
    readAssetValue<Record<string, string>>(SLIDE_BACKGROUNDS_KEY, {}),
    readAssetValue<MediaLibraryItem[]>(MEDIA_LIBRARY_KEY, []),
  ])

  const mediaLibrary = Array.isArray(mediaLibraryRaw) ? mediaLibraryRaw : []
  const blobKeys = [
    STANDBY_BG_BLOB_KEY,
    STANDBY_AUDIO_BLOB_KEY,
    ...mediaLibrary.map((item) => item.id),
  ]
  const mediaUrls = await readAllMediaBlobUrls(blobKeys)

  return {
    backgroundDataUrl,
    logoDataUrl,
    customFonts: Array.isArray(customFonts) ? customFonts : [],
    slideBackgrounds:
      slideBackgrounds && typeof slideBackgrounds === 'object' ? slideBackgrounds : {},
    mediaLibrary,
    mediaUrls,
  }
}

export async function saveMediaLibraryMeta(
  items: MediaLibraryItem[],
): Promise<boolean> {
  return writeAssetValue(MEDIA_LIBRARY_KEY, items)
}

export async function saveMediaBlob(
  key: string,
  blob: Blob | null,
): Promise<string | null> {
  if (blob === null) {
    await writeAssetValue(key, null, MEDIA_BLOBS_STORE)
    const existing = cachedBlobUrls.get(key)
    if (existing) {
      URL.revokeObjectURL(existing.url)
      cachedBlobUrls.delete(key)
    }
    return null
  }

  const updatedAt = Date.now()
  const record: StoredBlobRecord = { blob, updatedAt }
  const stored = await writeAssetValue(key, record, MEDIA_BLOBS_STORE)
  if (!stored) {
    // Do not expose an in-memory-only URL: it would look saved but vanish on reload
    return null
  }

  const existing = cachedBlobUrls.get(key)
  if (existing) {
    URL.revokeObjectURL(existing.url)
  }
  const url = URL.createObjectURL(blob)
  cachedBlobUrls.set(key, { updatedAt, url })
  return url
}

export async function saveBackgroundAsset(
  dataUrl: string | null,
): Promise<boolean> {
  return writeAssetValue(BACKGROUND_KEY, dataUrl)
}

export async function saveLogoAsset(dataUrl: string | null): Promise<boolean> {
  return writeAssetValue(LOGO_KEY, dataUrl)
}

export async function saveCustomFontsAsset(
  fonts: CustomFontAsset[],
): Promise<boolean> {
  return writeAssetValue(FONTS_KEY, fonts)
}

export async function saveSlideBackgroundsAsset(
  slideBackgrounds: Record<string, string>,
): Promise<boolean> {
  return writeAssetValue(SLIDE_BACKGROUNDS_KEY, slideBackgrounds)
}

export async function savePresetMediaSnapshot(
  presetId: string,
  backgroundDataUrl: string | null,
  logoDataUrl: string | null,
): Promise<void> {
  await Promise.all([
    writeAssetValue(`preset_bg_${presetId}`, backgroundDataUrl),
    writeAssetValue(`preset_logo_${presetId}`, logoDataUrl),
  ])
}

export async function loadPresetMediaSnapshot(presetId: string): Promise<{
  backgroundDataUrl: string | null
  logoDataUrl: string | null
}> {
  const [backgroundDataUrl, logoDataUrl] = await Promise.all([
    readAssetValue<string | null>(`preset_bg_${presetId}`, null),
    readAssetValue<string | null>(`preset_logo_${presetId}`, null),
  ])
  return { backgroundDataUrl, logoDataUrl }
}

export async function deletePresetMediaSnapshot(presetId: string): Promise<void> {
  await Promise.all([
    writeAssetValue(`preset_bg_${presetId}`, null),
    writeAssetValue(`preset_logo_${presetId}`, null),
  ])
}

export async function registerCustomFontFace(font: CustomFontAsset): Promise<void> {
  if (typeof document === 'undefined' || typeof FontFace === 'undefined') return
  if (loadedFontFamilies.has(font.fontFamily)) return
  try {
    const face = new FontFace(font.fontFamily, `url("${font.dataUrl}")`)
    const loaded = await face.load()
    document.fonts.add(loaded)
    loadedFontFamilies.add(font.fontFamily)
  } catch {
    // Ignore invalid or unsupported font file
  }
}

export async function registerAllCustomFonts(fonts: CustomFontAsset[]): Promise<void> {
  await Promise.all(fonts.map((font) => registerCustomFontFace(font)))
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('Failed to read file'))
      }
    }
    reader.onerror = () => reject(reader.error ?? new Error('File read error'))
    reader.readAsDataURL(file)
  })
}

export async function optimizeBackgroundImageFile(file: File): Promise<string> {
  const rawDataUrl = await readFileAsDataUrl(file)
  if (file.type === 'image/svg+xml' || file.size <= 1_800_000) {
    return rawDataUrl
  }

  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const maxWidth = 1920
      const maxHeight = 1080
      let { width, height } = img
      const ratio = Math.min(maxWidth / width, maxHeight / height, 1)
      width = Math.round(width * ratio)
      height = Math.round(height * ratio)

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(rawDataUrl)
        return
      }
      ctx.drawImage(img, 0, 0, width, height)
      resolve(canvas.toDataURL('image/jpeg', 0.88))
    }
    img.onerror = () => resolve(rawDataUrl)
    img.src = rawDataUrl
  })
}

import type { Dua, DuaCategory, DuaLayoutMode, Verse } from '../types/dua'
import { describeStorageError, emitStorageError } from './storageEvents'
import { normalizeSearchText } from '../utils/textNormalize'

const DB_NAME = 'mehrab-dua-db'
const DB_VERSION = 1
const STORE_NAME = 'custom_duas'
const FALLBACK_KEY = 'mehrab-custom-duas-v1'

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'))
  })
}

function readFallback(): Dua[] {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeFallback(duas: Dua[]): void {
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(duas))
  } catch (error) {
    emitStorageError(describeStorageError(error))
  }
}

export async function loadCustomDuas(): Promise<Dua[]> {
  try {
    const database = await openDatabase()
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readonly')
      const store = transaction.objectStore(STORE_NAME)
      const request = store.getAll()
      request.onsuccess = () => resolve((request.result as Dua[]) ?? [])
      request.onerror = () => reject(request.error)
    })
  } catch {
    return readFallback()
  }
}

export async function saveCustomDua(dua: Dua): Promise<void> {
  const normalized: Dua = { ...dua, isCustom: true }
  try {
    const database = await openDatabase()
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      const store = transaction.objectStore(STORE_NAME)
      store.put(normalized)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error)
    })
  } catch {
    const existing = readFallback().filter((item) => item.id !== normalized.id)
    writeFallback([normalized, ...existing])
  }
}

export async function removeCustomDua(duaId: string): Promise<void> {
  try {
    const database = await openDatabase()
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      const store = transaction.objectStore(STORE_NAME)
      store.delete(duaId)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error)
    })
  } catch {
    const existing = readFallback().filter((item) => item.id !== duaId)
    writeFallback(existing)
  }
}

const VALID_CATEGORIES = new Set<DuaCategory>(['dua', 'qadr', 'ziyarat', 'monajat', 'noheh', 'dhikr'])

export function parseImportedDuas(jsonText: string): Dua[] {
  const parsed = JSON.parse(jsonText)
  const items = Array.isArray(parsed) ? parsed : [parsed]
  const result: Dua[] = []

  for (const item of items) {
    if (!item || typeof item !== 'object') continue
    const rawTitle = typeof item.title === 'string' ? item.title.trim() : ''
    const rawVerses = Array.isArray(item.verses) ? item.verses : []
    if (!rawTitle || rawVerses.length === 0) continue

    const verses: Verse[] = rawVerses
      .map((verse: Record<string, unknown>, idx: number): Verse | null => {
        const arabic = typeof verse?.arabic === 'string' ? verse.arabic.trim() : ''
        if (!arabic) return null
        return {
          id:
            typeof verse.id === 'string' && verse.id.trim()
              ? verse.id.trim()
              : `v-${Date.now()}-${idx}`,
          arabic,
          persian:
            typeof verse.persian === 'string' && verse.persian.trim()
              ? verse.persian.trim()
              : undefined,
          cue:
            typeof verse.cue === 'string' && verse.cue.trim()
              ? verse.cue.trim()
              : undefined,
        }
      })
      .filter((verse: Verse | null): verse is Verse => verse !== null)

    if (verses.length === 0) continue

    const category: DuaCategory = VALID_CATEGORIES.has(item.category) ? item.category : 'dua'
    const layoutMode: DuaLayoutMode | undefined =
      item.layoutMode === 'couplet' || item.layoutMode === 'standard'
        ? item.layoutMode
        : undefined
    result.push({
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: rawTitle,
      subtitle: typeof item.subtitle === 'string' ? item.subtitle.trim() : undefined,
      category,
      layoutMode,
      verses,
      isCustom: true,
    })
  }

  return result
}

function buildDuaFingerprint(dua: Dua): string {
  const titleNorm = normalizeSearchText(dua.title)
  const firstVerse = normalizeSearchText(dua.verses[0]?.arabic ?? '')
  return `${dua.category}::${titleNorm}::${dua.verses.length}::${firstVerse}`
}

export function deduplicateImportedDuas(
  incoming: Dua[],
  existing: Dua[],
): { unique: Dua[]; skippedCount: number } {
  const existingFingerprints = new Set(existing.map(buildDuaFingerprint))
  const unique: Dua[] = []
  let skippedCount = 0

  for (const dua of incoming) {
    const fp = buildDuaFingerprint(dua)
    if (existingFingerprints.has(fp)) {
      skippedCount += 1
      continue
    }
    existingFingerprints.add(fp)
    unique.push(dua)
  }

  return { unique, skippedCount }
}

export function exportDuasToJson(duas: Dua[]): string {
  return JSON.stringify(duas, null, 2)
}

type StorageErrorListener = (message: string) => void

const listeners = new Set<StorageErrorListener>()
let lastMessage: string | null = null

export function describeStorageError(error: unknown): string {
  const name = typeof error === 'object' && error !== null && 'name' in error
    ? String(error.name) : ''
  const code = (error as { code?: number } | null)?.code
  if (name === 'QuotaExceededError' || code === 22) {
    return 'فضای ذخیره‌سازی مرورگر پر شده است و آخرین تغییر ذخیره نشد. برای آزادسازی فضا چند فایل رسانه‌ای را حذف کنید.'
  }
  if (name === 'SecurityError' || (error instanceof Error && /unavailable/i.test(error.message))) {
    return 'ذخیره‌سازی محلی در این حالت مرورگر در دسترس نیست (مثلاً حالت ناشناس). تغییرات پس از بستن صفحه از بین می‌رود.'
  }
  if (name === 'DataCloneError' || name === 'NotReadableError') {
    return 'فایل انتخاب‌شده برای ذخیره‌سازی قابل خواندن نیست. آن را ابتدا در حافظه دستگاه ذخیره و دوباره انتخاب کنید.'
  }
  return `ذخیره‌سازی محلی با خطا مواجه شد؛ ممکن است آخرین تغییرات ذخیره نشده باشد.${name && /^[A-Za-z]+Error$/.test(name) ? ` (${name})` : ''}`
}

export function emitStorageError(message: string): void {
  lastMessage = message
  for (const listener of listeners) {
    listener(message)
  }
}

export function getLastStorageError(): string | null {
  return lastMessage
}

export function clearLastStorageError(): void {
  lastMessage = null
}

export function subscribeStorageErrors(listener: StorageErrorListener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

let persistRequested = false

export async function requestPersistentStorage(): Promise<boolean> {
  if (persistRequested) return false
  persistRequested = true
  try {
    if (typeof navigator === 'undefined' || !navigator.storage?.persist) return false
    const alreadyPersisted = await navigator.storage.persisted?.()
    if (alreadyPersisted) return true
    return await navigator.storage.persist()
  } catch {
    return false
  }
}

export async function estimateStorageUsage(): Promise<{
  usage: number
  quota: number
} | null> {
  try {
    if (typeof navigator === 'undefined' || !navigator.storage?.estimate) return null
    const { usage, quota } = await navigator.storage.estimate()
    if (typeof usage !== 'number') return null
    return { usage, quota: typeof quota === 'number' ? quota : 0 }
  } catch {
    return null
  }
}

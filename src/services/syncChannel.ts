import type { SyncMessage, SyncPayload } from '../types/dua'

const CHANNEL_NAME = 'mehrab-projector-sync-v1'
const SNAPSHOT_STORAGE_KEY = 'mehrab-live-snapshot-v1'

export function saveSnapshot(payload: SyncPayload): void {
  try {
    localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // Ignore storage unavailability
  }
}

export function loadSnapshot(): SyncPayload | null {
  try {
    const raw = localStorage.getItem(SNAPSHOT_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as SyncPayload
  } catch {
    return null
  }
}

export class ProjectorSyncChannel {
  private channel: BroadcastChannel | null = null
  private listeners = new Set<(message: SyncMessage) => void>()

  constructor() {
    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel(CHANNEL_NAME)
      this.channel.onmessage = (event: MessageEvent<SyncMessage>) => {
        if (event.data && typeof event.data.type === 'string') {
          this.emit(event.data)
        }
      }
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', this.handleStorageEvent)
    }
  }

  private handleStorageEvent = (event: StorageEvent) => {
    if (event.key !== SNAPSHOT_STORAGE_KEY || !event.newValue) return
    try {
      const payload = JSON.parse(event.newValue) as SyncPayload
      this.emit({ type: 'STATE_UPDATE', payload })
    } catch {
      // Ignore malformed payload
    }
  }

  private emit(message: SyncMessage): void {
    for (const listener of this.listeners) {
      listener(message)
    }
  }

  subscribe(listener: (message: SyncMessage) => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  send(message: SyncMessage): void {
    if (message.type === 'STATE_UPDATE') {
      saveSnapshot(message.payload)
    }
    if (this.channel) {
      try {
        this.channel.postMessage(message)
      } catch {
        // Channel might be closed
      }
    }
  }

  destroy(): void {
    if (this.channel) {
      this.channel.close()
      this.channel = null
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', this.handleStorageEvent)
    }
    this.listeners.clear()
  }
}

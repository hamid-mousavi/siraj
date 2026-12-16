import { registerSW } from 'virtual:pwa-register'

export interface PwaUpdateState {
  needRefresh: boolean
  offlineReady: boolean
}

type Listener = () => void

let state: PwaUpdateState = { needRefresh: false, offlineReady: false }
const listeners = new Set<Listener>()

function emit(): void {
  for (const listener of listeners) {
    listener()
  }
}

let updateSW: ((reloadPage?: boolean) => Promise<void>) | null = null

export function initServiceWorker(): void {
  updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      state = { ...state, needRefresh: true }
      emit()
    },
    onOfflineReady() {
      state = { ...state, offlineReady: true }
      emit()
    },
    onRegisterError(error) {
      console.error('Service worker registration failed:', error)
    },
  })
}

export function subscribePwaUpdate(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getPwaUpdateState(): PwaUpdateState {
  return state
}

export function applyPwaUpdate(): void {
  void updateSW?.(true)
}

export function dismissPwaUpdateNotice(): void {
  state = { needRefresh: false, offlineReady: false }
  emit()
}

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  loadAllMediaAssets,
  registerAllCustomFonts,
} from '../services/assetsDatabase'
import {
  ProjectorSyncChannel,
  loadSnapshot,
  saveSnapshot,
} from '../services/syncChannel'
import { usePresentationStore } from '../store/presentationStore'
import type { StoredMediaAssets, SyncPayload } from '../types/dua'

function buildCurrentPayload(): SyncPayload {
  const { presentation, duas } = usePresentationStore.getState()
  const activeDua = duas.find((item) => item.id === presentation.duaId) ?? null
  return {
    state: presentation,
    activeDua,
    timestamp: Date.now(),
  }
}

export function useOperatorSync(): void {
  const presentation = usePresentationStore((state) => state.presentation)
  const duas = usePresentationStore((state) => state.duas)
  const setProjectorConnected = usePresentationStore((state) => state.setProjectorConnected)

  const channelRef = useRef<ProjectorSyncChannel | null>(null)
  const lastPongRef = useRef<number>(0)
  const lastAssetsRevisionRef = useRef<number>(presentation.assetsRevision)

  useEffect(() => {
    const channel = new ProjectorSyncChannel()
    channelRef.current = channel
    const senderId = `op-${Math.random().toString(36).slice(2, 8)}`

    const unsubscribe = channel.subscribe((message) => {
      if (message.type === 'REQUEST_SYNC') {
        lastPongRef.current = Date.now()
        setProjectorConnected(true)
        channel.send({
          type: 'STATE_UPDATE',
          payload: buildCurrentPayload(),
        })
      } else if (message.type === 'PROJECTOR_PONG') {
        lastPongRef.current = Date.now()
        setProjectorConnected(true)
      } else if (message.type === 'PROJECTOR_COMMAND') {
        const store = usePresentationStore.getState()
        if (store.presentation.displayMode !== 'live') return
        if (message.command === 'NEXT_SLIDE') {
          store.nextSlide()
        } else if (message.command === 'PREV_SLIDE') {
          store.prevSlide()
        }
      } else if (message.type === 'MEDIA_ENDED') {
        const store = usePresentationStore.getState()
        if (message.target === 'stage') {
          store.handleStageMediaEnded()
        } else if (message.target === 'audio') {
          store.setActiveAudioPlaying(false)
        } else if (message.target === 'standby-video') {
          store.setStandbyMediaBgPlaying(false)
        } else if (message.target === 'standby-audio') {
          store.setStandbyAudioPlaying(false)
        }
      }
    })

    channel.send({ type: 'PROJECTOR_PING', senderId })

    const heartbeat = window.setInterval(() => {
      channel.send({ type: 'PROJECTOR_PING', senderId })
      if (Date.now() - lastPongRef.current > 4500) {
        setProjectorConnected(false)
      }
    }, 2000)

    return () => {
      window.clearInterval(heartbeat)
      unsubscribe()
      channel.destroy()
      channelRef.current = null
    }
  }, [setProjectorConnected])

  useEffect(() => {
    if (!channelRef.current) return
    const activeDua = duas.find((item) => item.id === presentation.duaId) ?? null
    channelRef.current.send({
      type: 'STATE_UPDATE',
      payload: {
        state: presentation,
        activeDua,
        timestamp: Date.now(),
      },
    })
    if (presentation.assetsRevision !== lastAssetsRevisionRef.current) {
      lastAssetsRevisionRef.current = presentation.assetsRevision
      channelRef.current.send({
        type: 'ASSETS_UPDATED',
        revision: presentation.assetsRevision,
      })
    }
  }, [presentation, duas])
}

export function useProjectorReceiver(): {
  payload: SyncPayload | null
  navigateSlide: (direction: 'next' | 'prev') => void
  notifyMediaEnded: (target: 'stage' | 'audio' | 'standby-audio' | 'standby-video') => void
} {
  const [payload, setPayload] = useState<SyncPayload | null>(() => loadSnapshot())
  const channelRef = useRef<ProjectorSyncChannel | null>(null)
  const lastOperatorSeenRef = useRef<number>(0)

  useEffect(() => {
    const channel = new ProjectorSyncChannel()
    channelRef.current = channel
    const projectorId = `proj-${Math.random().toString(36).slice(2, 8)}`

    const unsubscribe = channel.subscribe((message) => {
      if (message.type === 'STATE_UPDATE') {
        lastOperatorSeenRef.current = Date.now()
        setPayload(message.payload)
      } else if (message.type === 'PROJECTOR_PING') {
        lastOperatorSeenRef.current = Date.now()
        channel.send({ type: 'PROJECTOR_PONG', senderId: projectorId })
      }
    })

    channel.send({ type: 'REQUEST_SYNC' })
    channel.send({ type: 'PROJECTOR_PONG', senderId: projectorId })

    return () => {
      unsubscribe()
      channel.destroy()
      channelRef.current = null
    }
  }, [])

  const navigateSlide = useCallback((direction: 'next' | 'prev') => {
    const operatorActive = Date.now() - lastOperatorSeenRef.current < 5000
    if (operatorActive && channelRef.current) {
      channelRef.current.send({
        type: 'PROJECTOR_COMMAND',
        command: direction === 'next' ? 'NEXT_SLIDE' : 'PREV_SLIDE',
      })
      return
    }

    setPayload((current) => {
      if (!current || !current.activeDua || current.state.displayMode !== 'live') {
        return current
      }
      const total = current.activeDua.verses.length
      if (total === 0) return current
      const step = current.state.versesPerSlide
      const nextIndex =
        direction === 'next'
          ? current.state.verseIndex + step < total
            ? current.state.verseIndex + step
            : current.state.verseIndex
          : Math.max(0, current.state.verseIndex - step)

      if (nextIndex === current.state.verseIndex) return current

      const updated: SyncPayload = {
        ...current,
        state: {
          ...current.state,
          verseIndex: nextIndex,
        },
        timestamp: Date.now(),
      }
      saveSnapshot(updated)
      return updated
    })
  }, [])

  const notifyMediaEnded = useCallback(
    (target: 'stage' | 'audio' | 'standby-audio' | 'standby-video') => {
      channelRef.current?.send({ type: 'MEDIA_ENDED', target })
    },
    [],
  )

  return { payload, navigateSlide, notifyMediaEnded }
}

export function useProjectorAssets(revision: number): StoredMediaAssets {
  const [assets, setAssets] = useState<StoredMediaAssets>({
    backgroundDataUrl: null,
    logoDataUrl: null,
    customFonts: [],
    slideBackgrounds: {},
    mediaLibrary: [],
    mediaUrls: {},
  })

  useEffect(() => {
    let cancelled = false

    const syncAssets = async () => {
      const loaded = await loadAllMediaAssets()
      await registerAllCustomFonts(loaded.customFonts)
      if (!cancelled) {
        setAssets(loaded)
      }
    }

    void syncAssets()

    const channel = new ProjectorSyncChannel()
    const unsubscribe = channel.subscribe((message) => {
      if (message.type === 'ASSETS_UPDATED') {
        void syncAssets()
      }
    })

    return () => {
      cancelled = true
      unsubscribe()
      channel.destroy()
    }
  }, [revision])

  return assets
}

import {
  Film,
  Image as ImageIcon,
  ListPlus,
  MonitorPlay,
  Music,
  Pause,
  Pin,
  Play,
  Repeat,
  SlidersHorizontal,
  Square,
  Trash2,
  Undo2,
  Upload,
  Volume2,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { estimateStorageUsage } from '../../services/storageEvents'
import { usePresentationStore } from '../../store/presentationStore'
import { ConfirmDialog } from '../common/ConfirmDialog'
import type {
  MediaBackdropStyle,
  MediaCaptionPosition,
  MediaEntranceEffect,
  MediaItemKind,
} from '../../types/dua'

type MediaFilter = 'all' | MediaItemKind

const FILTERS: Array<{ id: MediaFilter; label: string }> = [
  { id: 'all', label: 'همه' },
  { id: 'image', label: 'تصویر' },
  { id: 'video', label: 'ویدئو' },
  { id: 'audio', label: 'صوت' },
]

export function MediaLibraryPanel() {
  const mediaLibrary = usePresentationStore((state) => state.mediaAssets.mediaLibrary)
  const mediaUrls = usePresentationStore((state) => state.mediaAssets.mediaUrls)
  const displayMode = usePresentationStore((state) => state.presentation.displayMode)
  const activeStageMediaId = usePresentationStore(
    (state) => state.presentation.activeStageMediaId,
  )
  const activeAudioId = usePresentationStore((state) => state.presentation.activeAudioId)
  const activeAudioPlaying = usePresentationStore(
    (state) => state.presentation.activeAudioPlaying,
  )

  const addMediaLibraryFile = usePresentationStore((state) => state.addMediaLibraryFile)
  const updateMediaLibraryItem = usePresentationStore(
    (state) => state.updateMediaLibraryItem,
  )
  const deleteMediaLibraryItem = usePresentationStore(
    (state) => state.deleteMediaLibraryItem,
  )
  const playStageMedia = usePresentationStore((state) => state.playStageMedia)
  const exitMediaMode = usePresentationStore((state) => state.exitMediaMode)
  const playBackgroundAudio = usePresentationStore((state) => state.playBackgroundAudio)
  const stopBackgroundAudio = usePresentationStore((state) => state.stopBackgroundAudio)
  const setActiveAudioPlaying = usePresentationStore(
    (state) => state.setActiveAudioPlaying,
  )
  const addMediaToPlaylist = usePresentationStore((state) => state.addMediaToPlaylist)

  const [filter, setFilter] = useState<MediaFilter>('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [queueFeedback, setQueueFeedback] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null)
  const [storageUsage, setStorageUsage] = useState<{ usage: number; quota: number } | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const refreshStorageUsage = () => {
    void estimateStorageUsage().then((next) => setStorageUsage(next))
  }

  useEffect(() => {
    refreshStorageUsage()
  }, [mediaLibrary.length])

  const formatSize = (bytes: number): string => {
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} کیلوبایت`
    return `${(bytes / (1024 * 1024)).toFixed(1)} مگابایت`
  }

  const filteredItems = useMemo(() => {
    if (filter === 'all') return mediaLibrary
    return mediaLibrary.filter((item) => item.kind === filter)
  }, [mediaLibrary, filter])

  const handleFilesUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return
    setUploading(true)
    setUploadError(null)
    try {
      let failedCount = 0
      for (const file of Array.from(files)) {
        const added = await addMediaLibraryFile(file)
        if (added) {
          setExpandedId(added.id)
        } else {
          failedCount += 1
        }
      }
      if (failedCount > 0) {
        setUploadError(
          `${failedCount} فایل ذخیره نشد. ممکن است فضای مرورگر پر شده باشد یا فایل پشتیبانی نشود.`,
        )
      }
      refreshStorageUsage()
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="border-b border-slate-800/80 p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-bold text-slate-200">کتابخانه مدیا</h2>
            <p className="mt-0.5 text-[10px] text-slate-400">
              آپلود عکس، ویدئو و صوت برای پخش در حین مراسم
            </p>
          </div>
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-950 transition hover:bg-amber-400 disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{uploading ? 'در حال ذخیره...' : 'افزودن فایل'}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,video/*,audio/*"
            onChange={handleFilesUpload}
            className="hidden"
          />
        </div>

        <div className="flex flex-wrap gap-1">
          {FILTERS.map((entry) => {
            const active = filter === entry.id
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => setFilter(entry.id)}
                className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition ${
                  active
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {entry.label}
              </button>
            )
          })}
        </div>
      </div>

      {queueFeedback && (
        <div className="mx-2.5 mt-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] text-emerald-200">
          {queueFeedback}
        </div>
      )}

      {uploadError && (
        <div className="mx-2.5 mt-2 flex items-start justify-between gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-[11px] leading-5 text-rose-200">
          <span>{uploadError}</span>
          <button
            type="button"
            aria-label="بستن پیام"
            onClick={() => setUploadError(null)}
            className="shrink-0 text-rose-300/80 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}

      <div className="flex-1 space-y-2 overflow-y-auto p-2.5">
        {filteredItems.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-800 p-5 text-center text-xs text-slate-500">
            <Film className="h-7 w-7 text-slate-600" />
            <p>
              {mediaLibrary.length === 0
                ? 'هنوز فایل رسانه‌ای اضافه نشده است.'
                : 'موردی در این دسته‌بندی وجود ندارد.'}
            </p>
            <p className="text-[11px] leading-5 text-slate-500">
              تصویر، کلیپ یا فایل صوتی دلخواه را اضافه و شخصی‌سازی کنید تا هر لحظه در میان دعا پخش شود.
            </p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const url = mediaUrls[item.id]
            const isExpanded = expandedId === item.id
            const isStageActive =
              displayMode === 'media' && activeStageMediaId === item.id
            const isAudioSelected = activeAudioId === item.id
            const isAudioActive = isAudioSelected && activeAudioPlaying

            return (
              <div
                key={item.id}
                className={`rounded-xl border p-2.5 transition ${
                  isStageActive || isAudioActive
                    ? 'border-amber-500/70 bg-amber-500/10'
                    : 'border-slate-800 bg-slate-900/65 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                    {item.kind === 'image' && url ? (
                      <img
                        src={url}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : item.kind === 'video' ? (
                      <Film className="h-5 w-5 text-purple-400" />
                    ) : item.kind === 'audio' ? (
                      <Music className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <ImageIcon className="h-5 w-5 text-sky-400" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      {item.pinned && (
                        <Pin className="h-3 w-3 shrink-0 text-amber-400" />
                      )}
                      <span className="truncate text-xs font-bold text-slate-100">
                        {item.name}
                      </span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400">
                      <span>
                        {item.kind === 'image'
                          ? 'تصویر'
                          : item.kind === 'video'
                            ? 'ویدئو'
                            : 'صوت'}
                      </span>
                      {item.kind === 'image' &&
                        item.autoReturnSec &&
                        item.autoReturnSec > 0 && (
                          <span className="text-sky-300">
                            • {item.autoReturnSec} ثانیه
                          </span>
                        )}
                      {item.caption.trim() && (
                        <span className="truncate text-amber-300/90">
                          • {item.caption}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-1.5">
                  {item.kind === 'audio' ? (
                    <div className="flex flex-1 items-center gap-1">
                      {isAudioSelected ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setActiveAudioPlaying(!activeAudioPlaying)}
                            className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                              activeAudioPlaying
                                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                                : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                            }`}
                          >
                            {activeAudioPlaying ? (
                              <>
                                <Pause className="h-3 w-3" />
                                <span>توقف موقت</span>
                              </>
                            ) : (
                              <>
                                <Play className="h-3 w-3" />
                                <span>ادامه پخش</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            title="قطع کامل صوت"
                            onClick={stopBackgroundAudio}
                            className="inline-flex items-center justify-center rounded-lg border border-rose-500/40 bg-rose-500/15 p-1 text-rose-300 hover:bg-rose-500/25"
                          >
                            <Square className="h-3 w-3" />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => playBackgroundAudio(item.id)}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-500/20 px-2 py-1 text-[11px] font-bold text-emerald-200 transition hover:bg-emerald-500/30"
                        >
                          <Play className="h-3 w-3" />
                          <span>پخش صوت روی دعا</span>
                        </button>
                      )}
                    </div>
                  ) : isStageActive ? (
                    <button
                      type="button"
                      onClick={exitMediaMode}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-amber-500 px-2 py-1 text-[11px] font-extrabold text-slate-950 transition hover:bg-amber-400"
                    >
                      <Undo2 className="h-3 w-3" />
                      <span>بازگشت به دعا</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => playStageMedia(item.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-purple-500/20 px-2 py-1 text-[11px] font-bold text-purple-200 transition hover:bg-purple-500/30"
                    >
                      <MonitorPlay className="h-3.5 w-3.5" />
                      <span>نمایش روی پرده</span>
                    </button>
                  )}

                  <button
                    type="button"
                    title={
                      item.pinned
                        ? 'حذف سنجاق از دسترسی سریع هدر'
                        : 'سنجاق در دسترسی سریع هدر'
                    }
                    onClick={() =>
                      void updateMediaLibraryItem(item.id, { pinned: !item.pinned })
                    }
                    className={`rounded-lg border p-1 transition ${
                      item.pinned
                        ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                        : 'border-slate-700 bg-slate-800/70 text-slate-400 hover:border-amber-500/40 hover:text-amber-200'
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    title="افزودن به صف مراسم"
                    onClick={() => {
                      addMediaToPlaylist(item.id)
                      setQueueFeedback(`«${item.name}» به صف مراسم اضافه شد.`)
                      window.setTimeout(() => setQueueFeedback(null), 2500)
                    }}
                    className="rounded-lg border border-slate-700 bg-slate-800/70 p-1 text-emerald-300 transition hover:border-emerald-500/50 hover:bg-emerald-500/20"
                  >
                    <ListPlus className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    title="شخصی‌سازی مدیا"
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    className={`rounded-lg border p-1 transition ${
                      isExpanded
                        ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                        : 'border-slate-700 bg-slate-800/70 text-slate-300 hover:text-white'
                    }`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    title="حذف از کتابخانه"
                    onClick={() => setPendingDelete({ id: item.id, name: item.name })}
                    className="rounded-lg border border-slate-800 bg-slate-900 p-1 text-slate-400 transition hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {isExpanded && (
                  <div className="mt-2.5 space-y-2 border-t border-slate-800 pt-2.5">
                    <div>
                      <label className="mb-1 block text-[10px] text-slate-400">
                        نام فایل در کتابخانه
                      </label>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(event) =>
                          void updateMediaLibraryItem(item.id, {
                            name: event.target.value,
                          })
                        }
                        className="w-full rounded-md border border-slate-700/80 bg-slate-950 px-2 py-1 text-[11px] text-slate-100 focus:border-amber-500/70 focus:outline-none"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        void updateMediaLibraryItem(item.id, { pinned: !item.pinned })
                      }
                      className={`flex w-full items-center justify-between rounded-lg border px-2 py-1 text-[10px] font-semibold transition ${
                        item.pinned
                          ? 'border-amber-500/50 bg-amber-500/15 text-amber-200'
                          : 'border-slate-800 bg-slate-950 text-slate-400'
                      }`}
                    >
                      <span className="flex items-center gap-1">
                        <Pin className="h-3 w-3" />
                        <span>نمایش در دسترسی سریع هدر (سنجاق)</span>
                      </span>
                      <span>{item.pinned ? 'سنجاق شده' : 'عادی'}</span>
                    </button>

                    {item.kind !== 'audio' && (
                      <>
                        <div>
                          <label className="mb-1 block text-[10px] text-slate-400">
                            توضیح / کپشن روی تصویر (اختیاری)
                          </label>
                          <input
                            type="text"
                            value={item.caption}
                            onChange={(event) =>
                              void updateMediaLibraryItem(item.id, {
                                caption: event.target.value,
                              })
                            }
                            placeholder="مثلاً: صلوات بر محمد و آل محمد..."
                            className="w-full rounded-md border border-slate-700/80 bg-slate-950 px-2 py-1 text-[11px] text-slate-100 placeholder:text-slate-600 focus:border-amber-500/70 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-[10px] text-slate-400">
                            جایگاه زیرنویس / کپشن
                          </label>
                          <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-950 p-0.5 text-[10px]">
                            {(
                              [
                                { id: 'bottom', label: 'پایین تصویر' },
                                { id: 'top', label: 'بالای تصویر' },
                              ] as Array<{ id: MediaCaptionPosition; label: string }>
                            ).map((pos) => (
                              <button
                                key={pos.id}
                                type="button"
                                onClick={() =>
                                  void updateMediaLibraryItem(item.id, {
                                    captionPosition: pos.id,
                                  })
                                }
                                className={`rounded-md py-1 font-semibold transition ${
                                  (item.captionPosition ?? 'bottom') === pos.id
                                    ? 'bg-slate-700 text-white'
                                    : 'text-slate-400 hover:text-slate-200'
                                }`}
                              >
                                {pos.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-950 p-0.5 text-[10px]">
                          <button
                            type="button"
                            onClick={() =>
                              void updateMediaLibraryItem(item.id, { fit: 'contain' })
                            }
                            className={`rounded-md py-1 font-semibold transition ${
                              item.fit === 'contain'
                                ? 'bg-slate-700 text-white'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            نمایش کامل (Contain)
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void updateMediaLibraryItem(item.id, { fit: 'cover' })
                            }
                            className={`rounded-md py-1 font-semibold transition ${
                              item.fit === 'cover'
                                ? 'bg-slate-700 text-white'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            پرکردن صفحه (Cover)
                          </button>
                        </div>

                        <div>
                          <label className="mb-1 block text-[10px] text-slate-400">
                            حاشیه و پس‌زمینه اطراف تصویر
                          </label>
                          <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-950 p-0.5 text-[10px]">
                            {(
                              [
                                { id: 'black', label: 'پس‌زمینه مشکی' },
                                { id: 'theme', label: 'پس‌زمینه تم دعا' },
                              ] as Array<{ id: MediaBackdropStyle; label: string }>
                            ).map((bgOption) => (
                              <button
                                key={bgOption.id}
                                type="button"
                                onClick={() =>
                                  void updateMediaLibraryItem(item.id, {
                                    backdropStyle: bgOption.id,
                                  })
                                }
                                className={`rounded-md py-1 font-semibold transition ${
                                  (item.backdropStyle ?? 'black') === bgOption.id
                                    ? 'bg-slate-700 text-white'
                                    : 'text-slate-400 hover:text-slate-200'
                                }`}
                              >
                                {bgOption.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="mb-1 block text-[10px] text-slate-400">
                            افکت ورود روی پرده
                          </label>
                          <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-950 p-0.5 text-[10px]">
                            {(
                              [
                                { id: 'fade', label: 'محو نرم' },
                                { id: 'zoom', label: 'بزرگ‌نمایی' },
                                { id: 'none', label: 'بدون افکت' },
                              ] as Array<{ id: MediaEntranceEffect; label: string }>
                            ).map((eff) => (
                              <button
                                key={eff.id}
                                type="button"
                                onClick={() =>
                                  void updateMediaLibraryItem(item.id, {
                                    entranceEffect: eff.id,
                                  })
                                }
                                className={`rounded-md py-1 font-semibold transition ${
                                  (item.entranceEffect ?? 'fade') === eff.id
                                    ? 'bg-slate-700 text-white'
                                    : 'text-slate-400 hover:text-slate-200'
                                }`}
                              >
                                {eff.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </>
                    )}

                    {item.kind === 'image' && (
                      <div>
                        <label className="mb-1 block text-[10px] text-slate-400">
                          مدت نمایش و بازگشت خودکار به دعا
                        </label>
                        <div className="grid grid-cols-5 gap-1 rounded-lg bg-slate-950 p-0.5 text-[10px]">
                          {(
                            [
                              { value: null, label: 'دستی' },
                              { value: 5, label: '۵ ث' },
                              { value: 10, label: '۱۰ ث' },
                              { value: 15, label: '۱۵ ث' },
                              { value: 30, label: '۳۰ ث' },
                            ] as Array<{ value: number | null; label: string }>
                          ).map((opt) => (
                            <button
                              key={String(opt.value)}
                              type="button"
                              onClick={() =>
                                void updateMediaLibraryItem(item.id, {
                                  autoReturnSec: opt.value,
                                })
                              }
                              className={`rounded-md py-1 font-semibold transition ${
                                (item.autoReturnSec ?? null) === opt.value
                                  ? 'bg-amber-500 text-slate-950'
                                  : 'text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {item.kind !== 'image' && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            void updateMediaLibraryItem(item.id, { loop: !item.loop })
                          }
                          className={`flex w-full items-center justify-between rounded-lg border px-2 py-1 text-[10px] font-semibold transition ${
                            item.loop
                              ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                              : 'border-slate-800 bg-slate-950 text-slate-400'
                          }`}
                        >
                          <span className="flex items-center gap-1">
                            <Repeat className="h-3 w-3" />
                            <span>پخش تکراری (Loop)</span>
                          </span>
                          <span>{item.loop ? 'روشن' : 'خاموش'}</span>
                        </button>

                        {item.kind === 'video' && !item.loop && (
                          <button
                            type="button"
                            onClick={() =>
                              void updateMediaLibraryItem(item.id, {
                                autoReturnOnEnd: !(item.autoReturnOnEnd ?? true),
                              })
                            }
                            className={`flex w-full items-center justify-between rounded-lg border px-2 py-1 text-[10px] font-semibold transition ${
                              (item.autoReturnOnEnd ?? true)
                                ? 'border-purple-500/50 bg-purple-500/15 text-purple-200'
                                : 'border-slate-800 bg-slate-950 text-slate-400'
                            }`}
                          >
                            <span className="flex items-center gap-1">
                              <Undo2 className="h-3 w-3" />
                              <span>بازگشت خودکار به دعا پس از پایان ویدئو</span>
                            </span>
                            <span>{(item.autoReturnOnEnd ?? true) ? 'روشن' : 'خاموش'}</span>
                          </button>
                        )}

                        {item.kind === 'video' && (
                          <button
                            type="button"
                            onClick={() =>
                              void updateMediaLibraryItem(item.id, {
                                muteBgAudioDuringVideo: !(
                                  item.muteBgAudioDuringVideo ?? true
                                ),
                              })
                            }
                            className={`flex w-full items-center justify-between rounded-lg border px-2 py-1 text-[10px] font-semibold transition ${
                              (item.muteBgAudioDuringVideo ?? true)
                                ? 'border-sky-500/50 bg-sky-500/15 text-sky-200'
                                : 'border-slate-800 bg-slate-950 text-slate-400'
                            }`}
                          >
                            <span className="flex items-center gap-1">
                              <Music className="h-3 w-3" />
                              <span>مکث خودکار صوت پس‌زمینه هنگام ویدئو</span>
                            </span>
                            <span>
                              {(item.muteBgAudioDuringVideo ?? true) ? 'روشن' : 'خاموش'}
                            </span>
                          </button>
                        )}

                        <div>
                          <div className="mb-1 flex items-center justify-between text-[10px]">
                            <span className="flex items-center gap-1 text-slate-300">
                              <Volume2 className="h-3 w-3 text-amber-400" />
                              <span>میزان صدا</span>
                            </span>
                            <span className="text-amber-300 tabular-nums">
                              {Math.round(item.volume * 100)}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={item.volume}
                            onChange={(event) =>
                              void updateMediaLibraryItem(item.id, {
                                volume: Number(event.target.value),
                              })
                            }
                            className="h-1.5 w-full cursor-pointer accent-amber-500"
                          />
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {storageUsage && (
        <div className="border-t border-slate-800/80 px-3 py-1.5 text-[10px] text-slate-500">
          فضای ذخیره‌سازی مرورگر: {formatSize(storageUsage.usage)}
          {storageUsage.quota > 0
            ? ` از ${formatSize(storageUsage.quota)}`
            : ''}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="حذف فایل رسانه"
        message={`آیا از حذف «${pendingDelete?.name ?? ''}» مطمئن هستید؟ این فایل از کتابخانه و مرورگر حذف می‌شود و قابل بازگشت نیست.`}
        confirmLabel="حذف"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            void deleteMediaLibraryItem(pendingDelete.id)
            refreshStorageUsage()
          }
        }}
      />
    </div>
  )
}

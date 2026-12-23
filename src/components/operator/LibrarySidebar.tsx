import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Copy,
  Download,
  Film,
  ListMusic,
  ListPlus,
  Pencil,
  Play,
  Plus,
  Search,
  SkipForward,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ConfirmDialog } from '../common/ConfirmDialog'
import { CATEGORY_LABELS } from '../../data/themes'
import {
  deduplicateImportedDuas,
  exportDuasToJson,
  parseImportedDuas,
} from '../../services/duaDatabase'
import { usePresentationStore } from '../../store/presentationStore'
import type { Dua, DuaCategory, MediaLibraryItem } from '../../types/dua'
import { normalizeSearchText } from '../../utils/textNormalize'
import { MediaLibraryPanel } from './MediaLibraryPanel'

interface LibrarySidebarProps {
  onOpenAddModal: () => void
  onEditDua: (dua: Dua) => void
  onDuplicateDua: (dua: Dua) => void
}

type SidebarTab = 'library' | 'playlist' | 'media'

const CATEGORIES: Array<'all' | DuaCategory> = [
  'all',
  'dua',
  'qadr',
  'ziyarat',
  'monajat',
  'noheh',
  'dhikr',
]

const FAVORITES_KEY = 'siraj-library-favorites-v1'

function loadFavoriteIds(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function LibrarySidebar({
  onOpenAddModal,
  onEditDua,
  onDuplicateDua,
}: LibrarySidebarProps) {
  const duas = usePresentationStore((state) => state.duas)
  const activeDuaId = usePresentationStore((state) => state.presentation.duaId)
  const playlist = usePresentationStore((state) => state.playlist)
  const mediaLibrary = usePresentationStore((state) => state.mediaAssets.mediaLibrary)
  const mediaCount = mediaLibrary.length
  const activePlaylistItemId = usePresentationStore((state) => state.activePlaylistItemId)
  const selectDua = usePresentationStore((state) => state.selectDua)
  const deleteCustomDua = usePresentationStore((state) => state.deleteCustomDua)
  const importDuas = usePresentationStore((state) => state.importDuas)
  const ensureAllCatalogDuasLoaded = usePresentationStore(
    (state) => state.ensureAllCatalogDuasLoaded,
  )
  const addToPlaylist = usePresentationStore((state) => state.addToPlaylist)
  const removeFromPlaylist = usePresentationStore((state) => state.removeFromPlaylist)
  const movePlaylistItem = usePresentationStore((state) => state.movePlaylistItem)
  const clearPlaylist = usePresentationStore((state) => state.clearPlaylist)
  const activatePlaylistItem = usePresentationStore((state) => state.activatePlaylistItem)
  const nextPlaylistItem = usePresentationStore((state) => state.nextPlaylistItem)

  const [tab, setTab] = useState<SidebarTab>('library')
  const [query, setQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<'all' | DuaCategory>('all')
  const [favoriteIds, setFavoriteIds] = useState<string[]>(loadFavoriteIds)
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [searchLoading, setSearchLoading] = useState(false)
  const [importFeedback, setImportFeedback] = useState<string | null>(null)
  const [queueFeedback, setQueueFeedback] = useState<string | null>(null)
  const [pendingDeleteDua, setPendingDeleteDua] = useState<Dua | null>(null)
  const [confirmClearPlaylist, setConfirmClearPlaylist] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const libraryListRef = useRef<HTMLDivElement | null>(null)
  const searchLoadRef = useRef<Promise<void> | null>(null)

  const scrollToSelectedCard = () => {
    const list = libraryListRef.current
    if (!list) return
    list.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  useLayoutEffect(() => {
    if (libraryListRef.current) libraryListRef.current.scrollTop = 0
  }, [query, selectedCategory, favoritesOnly])

  useEffect(() => {
    try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteIds)) } catch { /* Storage may be unavailable. */ }
  }, [favoriteIds])

  useEffect(() => {
    if (!query.trim()) return
    let cancelled = false
    const timer = window.setTimeout(() => {
      setSearchLoading(true)
      searchLoadRef.current ??= ensureAllCatalogDuasLoaded()
      void searchLoadRef.current.then(
        () => { searchLoadRef.current = null; if (!cancelled) setSearchLoading(false) },
        () => { searchLoadRef.current = null; if (!cancelled) setSearchLoading(false) },
      )
    }, 250)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [query, ensureAllCatalogDuasLoaded])

  const toggleFavorite = (id: string) => {
    setFavoriteIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  }

  const updateQuery = (value: string) => {
    setQuery(value)
    if (!value.trim()) setSearchLoading(false)
  }

  const customDuasCount = useMemo(
    () => duas.filter((dua) => dua.isCustom).length,
    [duas],
  )

  const duaMap = useMemo(() => {
    const map = new Map<string, Dua>()
    for (const dua of duas) {
      map.set(dua.id, dua)
    }
    return map
  }, [duas])

  const mediaMap = useMemo(() => {
    const map = new Map<string, MediaLibraryItem>()
    for (const item of mediaLibrary) {
      map.set(item.id, item)
    }
    return map
  }, [mediaLibrary])

  const normalizedQuery = normalizeSearchText(query)
  const hasSearch = Boolean(normalizedQuery)
  const searchIndex = useMemo(() => {
    if (!hasSearch) return null
    return new Map(duas.map((dua) => {
      const text = normalizeSearchText([
        dua.title, dua.subtitle ?? '', ...dua.verses.flatMap((verse) => [verse.arabic, verse.persian ?? '']),
      ].join(' '))
      return [dua.id, { text, compact: text.replace(/\s/g, '') }]
    }))
    // The index is only needed while searching.
  }, [duas, hasSearch])

  const filteredDuas = useMemo(() => {
    const words = normalizedQuery.split(' ').filter(Boolean)
    return duas.filter((dua) => {
      if (favoritesOnly && !favoriteIds.includes(dua.id)) return false
      if (selectedCategory !== 'all') {
        const matchesQadrAlias =
          selectedCategory === 'qadr' && dua.id === 'dua-jawshan-kabir'
        if (dua.category !== selectedCategory && !matchesQadrAlias) {
          return false
        }
      }
      if (!words.length) return true
      const indexed = searchIndex?.get(dua.id)
      return Boolean(indexed && words.every((word) => indexed.text.includes(word) || indexed.compact.includes(word)))
    })
  }, [duas, normalizedQuery, searchIndex, selectedCategory, favoritesOnly, favoriteIds])

  const selectedCardIsListed = filteredDuas.some((dua) => dua.id === activeDuaId)
  const displayedDuas = useMemo(() => {
    const selected = filteredDuas.find((dua) => dua.id === activeDuaId)
    return selected ? [selected, ...filteredDuas.filter((dua) => dua.id !== activeDuaId)] : filteredDuas
  }, [filteredDuas, activeDuaId])
  useLayoutEffect(() => {
    if (tab === 'library' && selectedCardIsListed) scrollToSelectedCard()
  }, [activeDuaId, tab, selectedCardIsListed])

  const handleQueueDua = (dua: Dua) => {
    addToPlaylist(dua.id)
    setQueueFeedback(`«${dua.title}» به صف مراسم اضافه شد.`)
    window.setTimeout(() => setQueueFeedback(null), 2500)
  }

  const handleExport = async (customOnly: boolean) => {
    if (!customOnly) {
      await ensureAllCatalogDuasLoaded()
    }
    const latestDuas = usePresentationStore.getState().duas
    const targetList = customOnly ? latestDuas.filter((dua) => dua.isCustom) : latestDuas
    if (targetList.length === 0) return
    const json = exportDuasToJson(targetList)
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = customOnly ? 'mehrab-custom-duas.json' : 'mehrab-all-duas.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const parsed = parseImportedDuas(text)
      if (parsed.length === 0) {
        setImportFeedback('فایل JSON معتبر نبود یا فرازی نداشت.')
      } else {
        const { unique, skippedCount } = deduplicateImportedDuas(parsed, duas)
        if (unique.length === 0) {
          setImportFeedback('همه موارد این فایل از قبل در کتابخانه وجود دارند.')
        } else {
          await importDuas(unique)
          setImportFeedback(
            skippedCount > 0
              ? `${unique.length} مجموعه اضافه شد (${skippedCount} مورد تکراری نادیده گرفته شد).`
              : `${unique.length} مجموعه با موفقیت اضافه شد.`,
          )
        }
      }
    } catch {
      setImportFeedback('خطا در خواندن فایل JSON.')
    } finally {
      event.target.value = ''
      window.setTimeout(() => setImportFeedback(null), 4500)
    }
  }

  return (
    <aside className="flex h-full flex-col border-l border-slate-800/90 bg-slate-900/75">
      <div className="border-b border-slate-800/80 p-2.5">
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-slate-950/70 p-1 lg:grid-cols-3">
          <button
            type="button"
            onClick={() => setTab('library')}
            className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold transition ${
              tab === 'library'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>ادعیه</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('playlist')}
            className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold transition ${
              tab === 'playlist'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ListMusic className="h-3.5 w-3.5" />
            <span>صف</span>
            {playlist.length > 0 && (
              <span
                className={`rounded-full px-1 py-0.2 text-[10px] tabular-nums ${
                  tab === 'playlist'
                    ? 'bg-slate-950/25 text-slate-950'
                    : 'bg-slate-800 text-amber-300'
                }`}
              >
                {playlist.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab('media')}
            className={`hidden items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold transition lg:flex ${
              tab === 'media'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Film className="h-3.5 w-3.5" />
            <span>مدیا</span>
            {mediaCount > 0 && (
              <span
                className={`rounded-full px-1 py-0.2 text-[10px] tabular-nums ${
                  tab === 'media'
                    ? 'bg-slate-950/25 text-slate-950'
                    : 'bg-slate-800 text-purple-300'
                }`}
              >
                {mediaCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {tab === 'media' ? (
        <MediaLibraryPanel />
      ) : tab === 'library' ? (
        <>
          <div className="border-b border-slate-800/80 p-3">
            <div className="mb-2.5 flex items-center justify-between">
              <h2 className="text-xs font-bold tracking-wide text-slate-300">
                کتابخانه ادعیه و متون
              </h2>
              <button
                type="button"
                onClick={onOpenAddModal}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/25"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>متن جدید</span>
              </button>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={query}
                onChange={(event) => {
                  updateQuery(event.target.value)
                }}
                aria-label="جست‌وجو در نام و متن دعاها"
                placeholder="نام یا بخشی از متن دعا..."
                className="w-full rounded-lg border border-slate-700/80 bg-slate-950/80 py-2 pr-8 pl-7 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500/60 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  aria-label="پاک کردن جستجو"
                  onClick={() => updateQuery('')}
                  className="absolute top-1/2 left-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {searchLoading && query && <p className="mt-1 text-xs text-slate-400" role="status">در حال جست‌وجو در متن دعاها...</p>}

            <div className="mt-2.5 flex flex-wrap gap-1">
              <button type="button" aria-pressed={favoritesOnly} onClick={() => setFavoritesOnly(!favoritesOnly)} className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold ${favoritesOnly ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-amber-300 hover:bg-slate-700'}`}>
                <Star className={`h-3.5 w-3.5 ${favoritesOnly ? 'fill-current' : ''}`} /> علاقه‌مندی‌ها
              </button>
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-md px-2 py-1 text-xs font-medium transition ${
                      active
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {CATEGORY_LABELS[category]}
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

          <div ref={libraryListRef} className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-2.5">
            {filteredDuas.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-500">
                {favoritesOnly ? 'علاقه‌مندی مطابق فیلتر پیدا نشد.' : 'موردی پیدا نشد.'}
              </div>
            ) : (
              displayedDuas.map((dua) => {
                const isSelected = dua.id === activeDuaId
                return (
                  <div
                    key={dua.id}
                    onClick={() => {
                      if (isSelected) scrollToSelectedCard()
                      else selectDua(dua.id)
                    }}
                    className={`group relative cursor-pointer rounded-xl border p-2.5 transition ${
                      isSelected
                        ? 'border-amber-500/70 bg-amber-500/10 shadow-sm shadow-amber-950/30'
                        : 'border-slate-800/70 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3
                            className={`text-sm leading-6 font-bold ${
                              isSelected ? 'text-amber-300' : 'text-slate-100'
                            }`}
                          >
                            {dua.title}
                          </h3>
                          {dua.isCustom && (
                            <span className="shrink-0 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-medium text-sky-300">
                              سفارشی
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-0.5">
                        <button type="button" aria-label={favoriteIds.includes(dua.id) ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'} aria-pressed={favoriteIds.includes(dua.id)} title="علاقه‌مندی" onClick={(event) => { event.stopPropagation(); toggleFavorite(dua.id) }} className={`rounded-md p-1.5 hover:bg-amber-500/15 ${favoriteIds.includes(dua.id) ? 'text-amber-300' : 'text-slate-400'}`}>
                          <Star className={`h-4 w-4 ${favoriteIds.includes(dua.id) ? 'fill-current' : ''}`} />
                        </button>
                        <button
                          type="button"
                          title="افزودن به صف مراسم"
                          aria-label={`افزودن ${dua.title} به صف مراسم`}
                          onClick={(event) => {
                            event.stopPropagation()
                            handleQueueDua(dua)
                          }}
                          className="rounded-md p-1.5 text-emerald-300 hover:bg-emerald-500/20"
                        >
                          <ListPlus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-xs text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <span>{CATEGORY_LABELS[dua.category] ?? 'دعا'}</span>
                        <span>·</span>
                        <span className="tabular-nums">{dua.isLoaded || !dua.verseCount ? dua.verses.length : dua.verseCount} فراز</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="flex items-center gap-0.5">
                        {dua.isCustom ? (
                          <>
                            <button
                              type="button"
                              title="ویرایش"
                              onClick={(event) => {
                                event.stopPropagation()
                                onEditDua(dua)
                              }}
                              className="rounded-md p-1 text-slate-400 hover:bg-amber-500/20 hover:text-amber-300"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="حذف"
                              onClick={(event) => {
                                event.stopPropagation()
                                setPendingDeleteDua(dua)
                              }}
                              className="rounded-md p-1 text-slate-500 hover:bg-rose-500/20 hover:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            title="ساخت نسخه سفارشی و ویرایش"
                            onClick={(event) => {
                              event.stopPropagation()
                              onDuplicateDua(dua)
                            }}
                            className="rounded-md p-1 text-slate-400 hover:bg-sky-500/20 hover:text-sky-300"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        )}
                        </div>
                        <button type="button" aria-pressed={isSelected} onClick={(event) => { event.stopPropagation(); if (isSelected) scrollToSelectedCard(); else selectDua(dua.id) }} className={`rounded-full px-2 py-1 text-xs font-bold ${isSelected ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
                          {isSelected ? 'انتخاب‌شده' : 'انتخاب'}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          <div className="border-t border-slate-800/80 p-2.5">
            {importFeedback && (
              <p className="mb-2 rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] text-amber-300">
                {importFeedback}
              </p>
            )}
            <div className="space-y-1.5">
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/60 px-2 py-1.5 text-[11px] font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>ورود JSON</span>
                </button>
                <button
                  type="button"
                  disabled={customDuasCount === 0}
                  title={
                    customDuasCount === 0
                      ? 'هنوز متن سفارشی اضافه نکرده‌اید'
                      : 'خروجی گرفتن از دعاهای اضافه‌شده توسط شما'
                  }
                  onClick={() => void handleExport(true)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/60 px-2 py-1.5 text-[11px] font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>بکاپ سفارشی‌ها ({customDuasCount})</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => void handleExport(false)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/60 px-2 py-1 text-[10px] font-medium text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
              >
                <Download className="h-3 w-3" />
                <span>خروجی کامل کل کتابخانه (JSON)</span>
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </>
      ) : (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-800/80 p-3">
            <div>
              <h2 className="text-xs font-bold text-slate-200">صف برنامه‌های مراسم</h2>
              <p className="mt-0.5 text-[10px] text-slate-400">
                ترتیب اجرای دعاها و اسلایدهای امشب
              </p>
            </div>
            {playlist.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClearPlaylist(true)}
                className="rounded-lg bg-slate-800 px-2 py-1 text-[10px] font-semibold text-rose-300 transition hover:bg-rose-500/20"
              >
                پاک‌کردن صف
              </button>
            )}
          </div>

          <div className="flex-1 space-y-1.5 overflow-y-auto p-2.5">
            {playlist.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-800 p-5 text-center text-xs text-slate-500">
                <ListMusic className="h-7 w-7 text-slate-600" />
                <p>صف مراسم هنوز خالی است.</p>
                <p className="text-[11px] leading-5 text-slate-500">
                  در کتابخانه روی آیکون <strong className="text-emerald-300">+</strong> هر دعا بزنید یا از نوار بالای فرازها آن را به صف اضافه کنید.
                </p>
              </div>
            ) : (
              playlist.map((item, idx) => {
                const isMediaItem = item.itemType === 'media' && Boolean(item.mediaId)
                const media =
                  isMediaItem && item.mediaId ? mediaMap.get(item.mediaId) : undefined
                const dua = !isMediaItem ? duaMap.get(item.duaId) : undefined
                if (!media && !dua) return null

                const isActive = activePlaylistItemId === item.id
                const title = media ? media.name : dua!.title
                const subtitleBadge = media
                  ? media.kind === 'image'
                    ? 'مدیا • تصویر'
                    : media.kind === 'video'
                      ? 'مدیا • ویدئو'
                      : 'مدیا • صوت'
                  : (CATEGORY_LABELS[dua!.category] ?? 'دعا')

                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-2.5 transition ${
                      isActive
                        ? 'border-emerald-500/70 bg-emerald-500/10'
                        : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => void activatePlaylistItem(item.id)}
                        className="flex min-w-0 flex-1 items-start gap-2 text-right"
                      >
                        <span
                          className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-bold tabular-nums ${
                            isActive
                              ? 'bg-emerald-500 text-slate-950'
                              : isMediaItem
                                ? 'bg-purple-500/20 text-purple-200'
                                : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-slate-100">
                            {title}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400">
                            <span
                              className={
                                isMediaItem
                                  ? 'rounded bg-purple-500/15 px-1.5 py-0.2 text-purple-200'
                                  : undefined
                              }
                            >
                              {subtitleBadge}
                            </span>
                            {!isMediaItem &&
                              typeof item.startVerseIndex === 'number' &&
                              item.startVerseIndex > 0 && (
                                <span className="rounded bg-amber-500/15 px-1.5 py-0.2 text-amber-300 tabular-nums">
                                  از فراز {item.startVerseIndex + 1}
                                </span>
                              )}
                          </div>
                        </div>
                      </button>

                      <div className="flex shrink-0 items-center gap-0.5">
                        <button
                          type="button"
                          title="پخش فوری"
                          onClick={() => void activatePlaylistItem(item.id)}
                          className="rounded-md p-1 text-emerald-400 hover:bg-emerald-500/20"
                        >
                          <Play className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === 0}
                          title="انتقال به بالا"
                          onClick={() => movePlaylistItem(item.id, 'up')}
                          className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === playlist.length - 1}
                          title="انتقال به پایین"
                          onClick={() => movePlaylistItem(item.id, 'down')}
                          className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="حذف از صف"
                          onClick={() => removeFromPlaylist(item.id)}
                          className="rounded-md p-1 text-slate-500 hover:bg-rose-500/20 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {playlist.length > 0 && (
            <div className="border-t border-slate-800/80 p-2.5">
              <button
                type="button"
                onClick={() => void nextPlaylistItem()}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
              >
                <SkipForward className="h-4 w-4" />
                <span>اجرای برنامه بعدی در صف</span>
              </button>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDeleteDua)}
        title="حذف دعای سفارشی"
        message={`آیا از حذف «${pendingDeleteDua?.title ?? ''}» مطمئن هستید؟ این مورد برای همیشه حذف می‌شود و قابل بازگشت نیست.`}
        confirmLabel="حذف"
        onCancel={() => setPendingDeleteDua(null)}
        onConfirm={() => {
          if (pendingDeleteDua) {
            void deleteCustomDua(pendingDeleteDua.id)
          }
        }}
      />

      <ConfirmDialog
        open={confirmClearPlaylist}
        title="پاک‌کردن صف مراسم"
        message="همه موارد موجود در صف مراسم پاک می‌شوند. ادامه دهید؟"
        confirmLabel="پاک کن"
        onCancel={() => setConfirmClearPlaylist(false)}
        onConfirm={clearPlaylist}
      />
    </aside>
  )
}

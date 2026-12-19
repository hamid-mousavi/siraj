import { useEffect, useMemo, useRef, useState } from 'react'
import { loadCatalogDuaVerses } from '../../data/defaultDuas'
import { usePresentationStore } from '../../store/presentationStore'
import type { Dua, Verse } from '../../types/dua'
import { normalizeSearchText } from '../../utils/textNormalize'

type Bookmark = { duaId: string; verseId: string }
type Tab = 'search' | 'rehearsal' | 'check' | 'templates' | 'keys'
const BOOKMARK_KEY = 'siraj-verse-bookmarks-v1'
const templates = [
  { name: 'شب قدر', ids: ['dua-jawshan-kabir', 'qadr-quran-bar-sar', 'qadr-amaal-moshtarak'] },
  { name: 'محرم و زیارت عاشورا', ids: ['ziyarat-ashura'] },
  { name: 'ماه رمضان', ids: ['dua-iftitah', 'dua-mujir'] },
  { name: 'مراسم مهدوی', ids: ['dua-ahd', 'ziyarat-al-yasin', 'dua-faraj'] },
  { name: 'روز عرفه', ids: ['dua-arafa'] },
]
const button = 'rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-100 hover:bg-slate-700 disabled:opacity-40'
function readBookmarks(): Bookmark[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(BOOKMARK_KEY) || '[]')
    return Array.isArray(value) ? value.filter((v): v is Bookmark => v && typeof v.duaId === 'string' && typeof v.verseId === 'string') : []
  } catch { return [] }
}

export function CeremonyTools({ onClose }: { onClose: () => void }) {
  const duas = usePresentationStore(s => s.duas)
  const playlist = usePresentationStore(s => s.playlist)
  const presentation = usePresentationStore(s => s.presentation)
  const connected = usePresentationStore(s => s.projectorConnected)
  const autoAdvance = usePresentationStore(s => s.autoAdvanceEnabled)
  const media = usePresentationStore(s => s.mediaAssets.mediaLibrary)
  const addToPlaylist = usePresentationStore(s => s.addToPlaylist)
  const [tab, setTab] = useState<Tab>('search')
  const [bookmarks, setBookmarks] = useState(readBookmarks)
  const [storageError, setStorageError] = useState(false)
  const [query, setQuery] = useState('')
  const [onlySaved, setOnlySaved] = useState(false)
  const [cache, setCache] = useState<Record<string, Verse[]>>({})
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [rehearsalId, setRehearsalId] = useState('')
  const [rehearsalIndex, setRehearsalIndex] = useState(0)
  const [feedback, setFeedback] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { dialog.current?.showModal() }, [])
  const getVerses = async (dua: Dua): Promise<Verse[] | null> => {
    if (!dua.isLazy || dua.isLoaded) return dua.verses
    if (cache[dua.id]) return cache[dua.id]
    try { return await loadCatalogDuaVerses(dua.id) } catch { return null }
  }
  const indexAll = async () => {
    setLoading(true); setLoadError('')
    const entries = await Promise.all(duas.map(async dua => [dua.id, await getVerses(dua)] as const))
    const failed = entries.filter(([, verses]) => !verses).length
    setCache(Object.fromEntries(entries.filter((entry): entry is readonly [string, Verse[]] => entry[1] !== null)))
    if (failed) setLoadError(`متن ${failed} دعا بارگذاری نشد؛ اتصال یا نسخه آفلاین را بررسی و دوباره تلاش کنید.`)
    setLoading(false)
  }
  const toggleBookmark = (duaId: string, verseId: string) => {
    const exists = bookmarks.some(b => b.duaId === duaId && b.verseId === verseId)
    const next = exists ? bookmarks.filter(b => b.duaId !== duaId || b.verseId !== verseId) : [...bookmarks, { duaId, verseId }]
    try { localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next)); setBookmarks(next); setStorageError(false) } catch { setStorageError(true) }
  }
  const results = useMemo(() => {
    const q = normalizeSearchText(query)
    if (!q && !onlySaved) return []
    return duas.flatMap(dua => (dua.isLazy && !dua.isLoaded ? cache[dua.id] ?? [] : dua.verses).flatMap((verse, index) => {
      const saved = bookmarks.some(b => b.duaId === dua.id && b.verseId === verse.id)
      if (onlySaved && !saved) return []
      if (q && !normalizeSearchText([verse.arabic, verse.persian, verse.cue].filter(Boolean).join(' ')).includes(q)) return []
      return [{ dua, verse, index, saved }]
    }))
  }, [duas, cache, query, onlySaved, bookmarks])
  const goLive = async (dua: Dua, verseId: string) => {
    const loaded = await usePresentationStore.getState().ensureDuaLoaded(dua.id)
    if (!loaded || (loaded.isLazy && !loaded.isLoaded)) { setLoadError('بارگذاری دعا ناموفق بود؛ خروجی تغییر نکرد.'); return }
    const index = loaded.verses.findIndex(v => v.id === verseId)
    if (index < 0) { setLoadError('فراز دیگر در این دعا وجود ندارد.'); return }
    usePresentationStore.getState().selectDua(dua.id)
    usePresentationStore.getState().setVerseIndex(index)
    onClose()
  }
  const rehearse = async (dua: Dua, index = 0) => {
    setLoadError('')
    const verses = await getVerses(dua)
    if (!verses) { setLoadError('بارگذاری متن برای تمرین ناموفق بود.'); return }
    setCache(prev => ({ ...prev, [dua.id]: verses }))
    setRehearsalId(dua.id); setRehearsalIndex(Math.max(0, Math.min(index, verses.length - 1)))
  }
  const rehearsalDua = duas.find(d => d.id === rehearsalId)
  const rehearsalVerses = rehearsalDua ? (rehearsalDua.isLazy && !rehearsalDua.isLoaded ? cache[rehearsalDua.id] ?? [] : rehearsalDua.verses) : []
  const tabs: [Tab, string][] = [['search', 'جست‌وجو و نشان‌ها'], ['rehearsal', 'تمرین'], ['check', 'بررسی پیش از مراسم'], ['templates', 'قالب صف'], ['keys', 'میانبرها']]
  return <dialog ref={dialog} onCancel={event => { event.preventDefault(); onClose() }} aria-labelledby="ceremony-tools-title" className="fixed inset-0 m-auto max-h-[90vh] w-[min(94vw,56rem)] overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 p-0 text-slate-100 shadow-2xl backdrop:bg-black/75" dir="rtl">
    <div className="flex max-h-[90vh] flex-col">
      <header className="flex items-center justify-between border-b border-slate-800 p-4"><h2 id="ceremony-tools-title" className="font-bold">ابزار مراسم</h2><button type="button" className={button} onClick={onClose}>بستن</button></header>
      <nav className="flex flex-wrap gap-2 border-b border-slate-800 p-3" aria-label="ابزارهای مراسم">{tabs.map(([id, label]) => <button type="button" aria-pressed={tab === id} key={id} onClick={() => { setTab(id); setFeedback(''); setLoadError('') }} className={`${button} ${tab === id ? 'border-amber-400 text-amber-300' : ''}`}>{label}</button>)}</nav>
      <div className="overflow-y-auto p-4 text-sm">
        {loadError && <p role="alert" className="mb-3 text-amber-300">{loadError}</p>}
        {feedback && <p role="status" className="mb-3 text-emerald-300">{feedback}</p>}
        {tab === 'search' && <div className="space-y-3">
          <p className="text-slate-300">جست‌وجو در متن عربی، ترجمه و راهنمای فراز، بدون نیاز به اعراب. برای جست‌وجوی همه دعاها ابتدا متن‌ها را بارگذاری کنید. نشان‌ها فقط در همین مرورگر نگهداری می‌شوند.</p>
          <button type="button" className={button} disabled={loading} onClick={() => void indexAll()}>{loading ? 'در حال بارگذاری...' : 'بارگذاری متن همه دعاها'}</button>
          <div className="flex flex-wrap gap-2"><input value={query} onChange={e => setQuery(e.target.value)} aria-label="جست‌وجو در متن دعاها" placeholder="عبارتی از متن دعا" className="min-w-48 flex-1 rounded-lg border border-slate-600 bg-slate-900 p-2" /><button type="button" className={button} aria-pressed={onlySaved} onClick={() => setOnlySaved(!onlySaved)}>{onlySaved ? 'نمایش همه نتایج' : `فقط نشان‌ها (${bookmarks.length})`}</button><button type="button" className={button} onClick={() => { const d = duas.find(x => x.id === presentation.duaId); const v = d?.verses[presentation.verseIndex]; if (d && v) toggleBookmark(d.id, v.id) }}>تغییر نشان فراز فعلی</button></div>
          {storageError && <p role="alert" className="text-rose-300">ذخیره نشان انجام نشد؛ دسترسی ذخیره‌سازی مرورگر را بررسی کنید.</p>}
          {(query || onlySaved) && <p className="text-xs text-slate-400">{results.length} نتیجه در متن‌های بارگذاری‌شده؛ حداکثر ۱۰۰ مورد نمایش داده می‌شود. نشان‌های مربوط به دعاهای حذف‌شده یا بارگذاری‌نشده ممکن است نمایش داده نشوند.</p>}
          {results.slice(0, 100).map(({ dua, verse, index, saved }) => <div key={`${dua.id}:${verse.id}`} className="space-y-2 rounded-lg border border-slate-700 p-3"><p className="text-xs text-sky-300">{dua.title} — فراز {index + 1}</p><p className="font-arabic-quran text-lg">{verse.arabic}</p>{verse.persian && <p className="text-xs text-slate-300">{verse.persian}</p>}<div className="flex gap-2"><button type="button" className={button} onClick={() => toggleBookmark(dua.id, verse.id)}>{saved ? 'حذف نشان' : 'نشان‌گذاری'}</button><button type="button" className={button} onClick={() => void goLive(dua, verse.id)}>نمایش روی خروجی زنده</button></div></div>)}
        </div>}
        {tab === 'rehearsal' && <div className="space-y-3"><p className="rounded-lg bg-amber-950/40 p-3 text-amber-200">این مرور متنی مستقل است و دکمه‌های آن خروجی را تغییر نمی‌دهند؛ پیش‌نمایش دقیق طراحی یا رسانه نیست. خروجی زنده و پخش خودکار احتمالی در پس‌زمینه به کار خود ادامه می‌دهند.</p><p>یک مورد از صف را انتخاب کنید:</p><div className="flex flex-wrap gap-2">{playlist.length === 0 && <span className="text-slate-400">صف خالی است.</span>}{playlist.map(item => { const d = duas.find(x => x.id === item.duaId); const m = media.find(x => x.id === item.mediaId); return d ? <button className={button} type="button" key={item.id} onClick={() => void rehearse(d, item.startVerseIndex ?? 0)}>{d.title}{item.startVerseIndex ? ` از فراز ${item.startVerseIndex + 1}` : ''}</button> : <span key={item.id} className="rounded-lg border border-slate-700 p-2 text-xs text-slate-400">رسانه: {m?.name ?? 'ناموجود'} (در تمرین پخش نمی‌شود)</span> })}</div>{rehearsalDua && <div className="space-y-3 rounded-xl border border-sky-700 p-4"><p className="font-bold text-sky-200">تمرین: {rehearsalDua.title} — فراز {rehearsalIndex + 1} از {rehearsalVerses.length}</p>{rehearsalVerses.slice(rehearsalIndex, rehearsalIndex + presentation.versesPerSlide).map(v => <div key={v.id}><p className="font-arabic-quran text-xl">{v.arabic}</p>{presentation.showTranslation && v.persian && <p className="text-slate-300">{v.persian}</p>}</div>)}<div className="flex gap-2"><button type="button" className={button} disabled={rehearsalIndex === 0} onClick={() => setRehearsalIndex(Math.max(0, rehearsalIndex - presentation.versesPerSlide))}>قبلی</button><button type="button" className={button} disabled={rehearsalIndex + presentation.versesPerSlide >= rehearsalVerses.length} onClick={() => setRehearsalIndex(rehearsalIndex + presentation.versesPerSlide)}>بعدی</button></div></div>}</div>}
        {tab === 'check' && <div className="space-y-2"><p className="mb-4 text-slate-300">این بررسی جای دیدن تصویر و شنیدن صدای واقعی سالن را نمی‌گیرد.</p><p>{connected ? '✓ ارتباط صفحه خروجی در همین مرورگر برقرار است.' : '⚠ ارتباطی با صفحه خروجی شناسایی نشده است؛ صفحه خروجی را باز و بررسی کنید.'}</p><p>{playlist.length ? `✓ صف دارای ${playlist.length} مورد است.` : '⚠ صف خالی است؛ در صورت نیاز موارد مراسم را اضافه کنید.'}</p><p>{presentation.standbyMediaBgKind !== 'none' ? '⚠ پس‌زمینه اختصاصی انتظار فعال است و ممکن است روی تم دیده شود.' : '✓ پس‌زمینه اختصاصی انتظار فعال نیست.'}</p><p>{autoAdvance ? '⚠ پخش خودکار روشن است و می‌تواند فراز زنده را تغییر دهد.' : '✓ پخش خودکار خاموش است.'}</p><p>⚠ کابل، ورودی و محل پنجره پروژکتور، خوانایی و صدای سالن را دستی بررسی کنید.</p></div>}
        {tab === 'templates' && <div className="space-y-3"><p className="text-slate-300">قالب‌ها موارد پیشنهادی را به انتهای صف فعلی اضافه می‌کنند؛ صف پاک نمی‌شود و پس از افزودن قابل ویرایش است.</p>{templates.map(t => <div key={t.name} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-700 p-3"><div><p className="font-bold">{t.name}</p><p className="mt-1 text-xs text-slate-400">{t.ids.map(id => duas.find(d => d.id === id)?.title ?? `ناموجود: ${id}`).join(' ← ')}</p></div><button type="button" className={button} onClick={() => { const available = t.ids.filter(id => duas.some(d => d.id === id)); available.forEach(id => addToPlaylist(id)); setFeedback(`${available.length} مورد به انتهای صف اضافه شد${available.length < t.ids.length ? '؛ برخی دعاها موجود نبودند' : ''}.`) }}>افزودن به صف</button></div>)}</div>}
        {tab === 'keys' && <div className="space-y-2"><p className="text-slate-300">میانبرها وقتی این پنجره باز است یا در حال تایپ هستید اجرا نمی‌شوند.</p>{[['Space / → / ↓ / Page Down','فراز بعدی'], ['← / ↑ / Page Up','فراز قبلی'], ['B','صفحه سیاه'], ['L','صفحه انتظار'], ['T','ترجمه'], ['M','مدیای سریع'], ['+ / −','اندازه قلم'], ['1 / 2 / 3','تعداد فراز هر اسلاید'], ['/','جست‌وجو در دعای فعلی']].map(([key, action]) => <p key={key} className="flex gap-4 border-b border-slate-800 py-2"><kbd dir="ltr" className="min-w-40 text-amber-300">{key}</kbd><span>{action}</span></p>)}</div>}
      </div>
    </div>
  </dialog>
}

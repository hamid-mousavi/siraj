import { usePresentationStore } from '../../store/presentationStore'
import { getPrayerMediaKey } from '../../utils/slideOverrides'

/** Uses existing media-library assets rather than duplicating large files. */
export function PrayerMediaSettings({ duaId, verseId }: { duaId: string; verseId?: string }) {
  const media = usePresentationStore((state) => state.mediaAssets.mediaLibrary)
  const settings = usePresentationStore((state) => state.presentation.prayerMedia[getPrayerMediaKey(duaId, verseId)])
  const setMedia = usePresentationStore((state) => state.setPrayerMedia)
  const playing = usePresentationStore((state) => state.presentation.prayerMediaPlaying)
  const setPlaying = usePresentationStore((state) => state.setPrayerMediaPlaying)

  return (
    <div className="space-y-2 rounded-xl border border-slate-700 bg-slate-950/70 p-3 text-xs text-slate-200">
      <p className="font-bold">صوت و ویدئوی پس‌زمینه {verseId ? 'این فراز' : 'این دعا'}</p>
      <p className="text-[11px] leading-5 text-slate-400">ابتدا فایل‌ها را در بخش «مدیا» اضافه کنید. {verseId ? 'رسانه این فراز بر رسانه کل دعا اولویت دارد.' : 'رسانه انتخابی در فرازهای این دعا پخش می‌شود.'} صدای انتخابی بر صدای ویدئو اولویت دارد.</p>
      {(['audio', 'video'] as const).map((kind) => {
        const id = kind === 'audio' ? settings?.audioId : settings?.videoId
        const available = media.filter((item) => item.kind === kind)
        return (
          <label key={kind} className="flex items-center gap-2">
            <span className="w-12 shrink-0">{kind === 'audio' ? 'صوت' : 'ویدئو'}</span>
            <select value={id ?? ''} onChange={(event) => setMedia(duaId, verseId, kind === 'audio' ? { audioId: event.target.value || undefined } : { videoId: event.target.value || undefined })} className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 p-2 text-xs">
              <option value="">{verseId ? 'استفاده از تنظیم دعا' : 'بدون رسانه'}</option>
              {id && !available.some((item) => item.id === id) && <option value={id}>فایل در کتابخانه موجود نیست</option>}
              {available.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
        )
      })}
      <button type="button" onClick={() => setPlaying(!playing)} className="rounded-lg border border-sky-700 bg-slate-800 px-3 py-1.5 font-bold text-sky-200">{playing ? 'مکث رسانه‌های دعا' : 'پخش رسانه‌های دعا'}</button>
    </div>
  )
}

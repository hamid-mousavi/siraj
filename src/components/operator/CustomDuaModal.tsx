import {
  ArrowDown,
  ArrowUp,
  Plus,
  Scissors,
  Trash2,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { CATEGORY_LABELS } from '../../data/themes'
import { usePresentationStore } from '../../store/presentationStore'
import type { Dua, DuaCategory, DuaLayoutMode, Verse } from '../../types/dua'
import { splitLongTextToBulkLines } from '../../utils/textSplitter'

interface CustomDuaModalProps {
  open: boolean
  editingDua?: Dua | null
  onClose: () => void
}

interface DraftVerseRow {
  id?: string
  arabic: string
  secondHemistich: string
  persian: string
  cue: string
}

const CATEGORIES: DuaCategory[] = ['dua', 'qadr', 'ziyarat', 'monajat', 'noheh', 'dhikr']

function splitCoupletParts(text: string): { first: string; second: string } {
  const parts = text.split(/\s*\/\/\s*|\n+/)
  if (parts.length >= 2) {
    return {
      first: parts[0].trim(),
      second: parts.slice(1).join(' ').trim(),
    }
  }
  return { first: text.trim(), second: '' }
}

function versesToRows(verses: Verse[], layoutMode: DuaLayoutMode): DraftVerseRow[] {
  if (verses.length === 0) {
    return [{ arabic: '', secondHemistich: '', persian: '', cue: '' }]
  }
  return verses.map((verse) => {
    if (layoutMode === 'couplet') {
      const { first, second } = splitCoupletParts(verse.arabic)
      return {
        id: verse.id,
        arabic: first,
        secondHemistich: second,
        persian: verse.persian ?? '',
        cue: verse.cue ?? '',
      }
    }
    return {
      id: verse.id,
      arabic: verse.arabic,
      secondHemistich: '',
      persian: verse.persian ?? '',
      cue: verse.cue ?? '',
    }
  })
}

function rowsToBulkText(rows: DraftVerseRow[], layoutMode: DuaLayoutMode): string {
  return rows
    .filter((row) => row.arabic.trim() || row.secondHemistich.trim())
    .map((row) => {
      const mainText =
        layoutMode === 'couplet' && row.secondHemistich.trim()
          ? `${row.arabic.trim()} // ${row.secondHemistich.trim()}`
          : row.arabic.trim()
      const persian = row.persian.trim()
      const cue = row.cue.trim()
      if (cue) {
        return `${mainText} | ${persian} | ${cue}`
      }
      if (persian) {
        return `${mainText} | ${persian}`
      }
      return mainText
    })
    .join('\n')
}

function parseBulkToRows(bulkText: string, layoutMode: DuaLayoutMode): DraftVerseRow[] {
  const lines = bulkText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  return lines.map((line) => {
    const [rawMain = '', rawPersian = '', rawCue = ''] = line
      .split('|')
      .map((part) => part.trim())
    if (layoutMode === 'couplet') {
      const { first, second } = splitCoupletParts(rawMain)
      return {
        arabic: first,
        secondHemistich: second,
        persian: rawPersian,
        cue: rawCue,
      }
    }
    return {
      arabic: rawMain,
      secondHemistich: '',
      persian: rawPersian,
      cue: rawCue,
    }
  })
}

interface CustomDuaFormProps {
  editingDua?: Dua | null
  onClose: () => void
}

function CustomDuaForm({ editingDua, onClose }: CustomDuaFormProps) {
  const addCustomDua = usePresentationStore((state) => state.addCustomDua)
  const updateCustomDua = usePresentationStore((state) => state.updateCustomDua)

  const isEditMode = Boolean(editingDua)
  const initialLayout: DuaLayoutMode = editingDua?.layoutMode ?? 'standard'
  const initialRows = editingDua
    ? versesToRows(editingDua.verses, initialLayout)
    : [{ arabic: '', secondHemistich: '', persian: '', cue: '' }]

  const [mode, setMode] = useState<'bulk' | 'structured'>(
    isEditMode ? 'structured' : 'bulk',
  )
  const [title, setTitle] = useState(editingDua?.title ?? '')
  const [subtitle, setSubtitle] = useState(editingDua?.subtitle ?? '')
  const [category, setCategory] = useState<DuaCategory>(editingDua?.category ?? 'noheh')
  const [layoutMode, setLayoutMode] = useState<DuaLayoutMode>(initialLayout)
  const [bulkText, setBulkText] = useState(() =>
    editingDua ? rowsToBulkText(initialRows, initialLayout) : '',
  )
  const [rows, setRows] = useState<DraftVerseRow[]>(initialRows)
  const [error, setError] = useState<string | null>(null)

  const handleLayoutModeChange = (nextLayout: DuaLayoutMode) => {
    if (nextLayout === layoutMode) return
    if (nextLayout === 'couplet') {
      setRows((prev) =>
        prev.map((row) => {
          if (row.secondHemistich.trim()) return row
          const { first, second } = splitCoupletParts(row.arabic)
          return { ...row, arabic: first, secondHemistich: second }
        }),
      )
    } else {
      setRows((prev) =>
        prev.map((row) => ({
          ...row,
          arabic: row.secondHemistich.trim()
            ? `${row.arabic.trim()} // ${row.secondHemistich.trim()}`
            : row.arabic,
          secondHemistich: '',
        })),
      )
    }
    setLayoutMode(nextLayout)
  }

  const handleSwitchMode = (nextMode: 'bulk' | 'structured') => {
    if (nextMode === mode) return
    if (nextMode === 'structured') {
      const parsed = parseBulkToRows(bulkText, layoutMode)
      setRows(
        parsed.length > 0
          ? parsed
          : [{ arabic: '', secondHemistich: '', persian: '', cue: '' }],
      )
    } else {
      setBulkText(rowsToBulkText(rows, layoutMode))
    }
    setMode(nextMode)
  }

  const handleAutoSplit = (pairCouplets: boolean) => {
    if (!bulkText.trim()) return
    setBulkText(splitLongTextToBulkLines(bulkText, 110, pairCouplets))
  }

  const buildVersesForSubmit = (): Verse[] => {
    const sourceRows = mode === 'bulk' ? parseBulkToRows(bulkText, layoutMode) : rows
    const stamp = Date.now()
    return sourceRows
      .filter((row) => row.arabic.trim() || row.secondHemistich.trim())
      .map((row, idx) => {
        const arabic =
          layoutMode === 'couplet' && row.secondHemistich.trim()
            ? `${row.arabic.trim()} // ${row.secondHemistich.trim()}`
            : row.arabic.trim() || row.secondHemistich.trim()
        return {
          id: row.id || `cv-${stamp}-${idx}`,
          arabic,
          persian: row.persian.trim() || undefined,
          cue: row.cue.trim() || undefined,
        }
      })
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) {
      setError('لطفاً عنوان دعا یا شعر را وارد کنید.')
      return
    }

    const verses = buildVersesForSubmit()
    if (verses.length === 0) {
      setError('حداقل یک فراز یا بیت وارد کنید.')
      return
    }

    const payload: Dua = {
      id: editingDua?.id ?? `custom-${Date.now()}`,
      title: cleanTitle,
      subtitle: subtitle.trim() || undefined,
      category,
      layoutMode,
      verses,
      isCustom: true,
    }

    if (isEditMode) {
      await updateCustomDua(payload)
    } else {
      await addCustomDua(payload)
    }
    onClose()
  }

  const updateRow = (index: number, field: keyof DraftVerseRow, value: string) => {
    setRows((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row)),
    )
  }

  const moveRow = (index: number, direction: -1 | 1) => {
    const target = index + direction
    setRows((prev) => {
      if (target < 0 || target >= prev.length) return prev
      const copy = [...prev]
      const [moved] = copy.splice(index, 1)
      copy.splice(target, 0, moved)
      return copy
    })
  }

  const insertRowAfter = (index: number) => {
    setRows((prev) => {
      const copy = [...prev]
      copy.splice(index + 1, 0, {
        arabic: '',
        secondHemistich: '',
        persian: '',
        cue: '',
      })
      return copy
    })
  }

  const previewBulkCount = parseBulkToRows(bulkText, layoutMode).length

  return (
    <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl">
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
        <div>
          <h2 className="text-base font-extrabold text-white">
            {isEditMode
              ? `ویرایش «${editingDua?.title}»`
              : 'افزودن دعا، زیارت یا شعر و نوحه جدید'}
          </h2>
          <p className="text-xs text-slate-400">
            متن شما به‌صورت آفلاین در مرورگر ذخیره می‌شود و بلافاصله روی پروژکتور قابل پخش است.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                عنوان مجموعه *
              </label>
              <input
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="مثلاً: مناجات شعبانیه یا نوحه شب عاشورا"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                دسته‌بندی
              </label>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value as DuaCategory)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                توضیح کوتاه (اختیاری)
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(event) => setSubtitle(event.target.value)}
                placeholder="مثلاً: ویژه شب‌های قدر یا قرائت پس از سخنرانی"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <span className="mb-1 block text-xs font-semibold text-slate-300">
                چیدمان اسلاید در پروژکتور
              </span>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950 p-1">
                <button
                  type="button"
                  onClick={() => handleLayoutModeChange('standard')}
                  className={`rounded-lg py-1.5 text-xs font-bold transition ${
                    layoutMode === 'standard'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  عادی (دعا و متن)
                </button>
                <button
                  type="button"
                  onClick={() => handleLayoutModeChange('couplet')}
                  className={`rounded-lg py-1.5 text-xs font-bold transition ${
                    layoutMode === 'couplet'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  شعر دو مصراعی
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleSwitchMode('bulk')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  mode === 'bulk'
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                ورود سریع (کپی و پیست)
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode('structured')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  mode === 'structured'
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                فرم فراز به فراز ({mode === 'structured' ? rows.length : previewBulkCount})
              </button>
            </div>

            {mode === 'bulk' && (
              <div className="flex flex-wrap items-center gap-1.5">
                {layoutMode === 'couplet' ? (
                  <button
                    type="button"
                    onClick={() => handleAutoSplit(true)}
                    disabled={!bulkText.trim()}
                    className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-200 transition hover:bg-sky-500/25 disabled:opacity-40"
                  >
                    <Scissors className="h-3 w-3" />
                    <span>جفت‌کردن هر ۲ خط به یک بیت (//)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleAutoSplit(false)}
                    disabled={!bulkText.trim()}
                    className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-200 transition hover:bg-sky-500/25 disabled:opacity-40"
                  >
                    <Scissors className="h-3 w-3" />
                    <span>تقسیم خودکار متن طولانی به اسلاید</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {mode === 'bulk' ? (
            <div>
              <p className="mb-2 text-xs leading-6 text-slate-400">
                هر خط یک فراز یا بیت مستقل می‌شود. برای ترجمه و یادداشت از{' '}
                <code className="rounded bg-slate-800 px-1.5 py-0.5 text-amber-300">|</code>{' '}
                استفاده کنید
                {layoutMode === 'couplet' && (
                  <>
                    {' '}
                    و دو مصراع را با{' '}
                    <code className="rounded bg-slate-800 px-1.5 py-0.5 text-sky-300">//</code>{' '}
                    از هم جدا کنید
                  </>
                )}
                .
              </p>
              <textarea
                rows={8}
                value={bulkText}
                onChange={(event) => setBulkText(event.target.value)}
                placeholder={
                  layoutMode === 'couplet'
                    ? `باز این چه شورش است که در خلق عالم است // باز این چه نوحه و چه عزا و چه ماتم است | | بند اول`
                    : `اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَآلِ مُحَمَّدٍ | خدایا بر محمد و آل محمد درود فرست | شروع مراسم\nیا ابا عبدالله الحسین (ع) | سلام بر سالار شهیدان`
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm leading-7 text-white placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
              />
              <p className="mt-1 text-xs text-slate-500">
                تعداد فراز/بیت شناسایی‌شده: {previewBulkCount}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {rows.map((row, idx) => (
                <div
                  key={row.id ?? `draft-${idx}`}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-3"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-400">
                      {layoutMode === 'couplet' ? `بیت ${idx + 1}` : `فراز ${idx + 1}`}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title="انتقال به بالا"
                        disabled={idx === 0}
                        onClick={() => moveRow(idx, -1)}
                        className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="انتقال به پایین"
                        disabled={idx === rows.length - 1}
                        onClick={() => moveRow(idx, 1)}
                        className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="درج فراز جدید بعد از این مورد"
                        onClick={() => insertRowAfter(idx)}
                        className="rounded p-1 text-slate-400 hover:bg-amber-500/20 hover:text-amber-300"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      {rows.length > 1 && (
                        <button
                          type="button"
                          title="حذف فراز"
                          onClick={() =>
                            setRows((prev) => prev.filter((_, rIdx) => rIdx !== idx))
                          }
                          className="rounded p-1 text-slate-500 hover:bg-rose-500/20 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {layoutMode === 'couplet' ? (
                    <div className="mb-2 grid gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={row.arabic}
                        onChange={(event) => updateRow(idx, 'arabic', event.target.value)}
                        placeholder="مصراع اول *"
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={row.secondHemistich}
                        onChange={(event) =>
                          updateRow(idx, 'secondHemistich', event.target.value)
                        }
                        placeholder="مصراع دوم"
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={row.arabic}
                      onChange={(event) => updateRow(idx, 'arabic', event.target.value)}
                      placeholder="متن عربی یا متن اصلی *"
                      className="mb-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                    />
                  )}

                  <div className="grid gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      value={row.persian}
                      onChange={(event) => updateRow(idx, 'persian', event.target.value)}
                      placeholder="ترجمه یا توضیح فارسی (اختیاری)"
                      className="sm:col-span-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={row.cue}
                      onChange={(event) => updateRow(idx, 'cue', event.target.value)}
                      placeholder="یادداشت (مثلاً ۳ بار)"
                      className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() =>
                  setRows((prev) => [
                    ...prev,
                    { arabic: '', secondHemistich: '', persian: '', cue: '' },
                  ])
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-amber-500/60 hover:text-amber-300"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>افزودن {layoutMode === 'couplet' ? 'بیت' : 'فراز'} جدید</span>
              </button>
            </div>
          )}

          {error && (
            <p className="rounded-lg bg-rose-500/15 px-3 py-2 text-xs text-rose-300">
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-800 bg-slate-900/90 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            انصراف
          </button>
          <button
            type="submit"
            className="rounded-xl bg-amber-500 px-5 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-amber-400"
          >
            {isEditMode ? 'ذخیره تغییرات' : 'ذخیره و انتخاب برای پخش'}
          </button>
        </div>
      </form>
    </div>
  )
}

export function CustomDuaModal({ open, editingDua, onClose }: CustomDuaModalProps) {
  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <CustomDuaForm
        key={editingDua?.id ?? 'new-dua'}
        editingDua={editingDua}
        onClose={onClose}
      />
    </div>
  )
}

import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { ALAVI_QUIZ } from '../../data/alaviQuiz'
import { usePresentationStore } from '../../store/presentationStore'

export function QuizPanel({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const presentation = usePresentationStore((state) => state.presentation)
  const startQuiz = usePresentationStore((state) => state.startQuiz)
  const setQuizIndex = usePresentationStore((state) => state.setQuizIndex)
  const revealQuiz = usePresentationStore((state) => state.revealQuiz)
  const setDisplayMode = usePresentationStore((state) => state.setDisplayMode)
  const index = Math.max(0, Math.min(ALAVI_QUIZ.length - 1, presentation.quizIndex || 0))
  const question = ALAVI_QUIZ[index]
  const active = presentation.displayMode === 'quiz'

  useEffect(() => {
    const dialog = dialogRef.current
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (dialog && !dialog.open) dialog.showModal()
    closeRef.current?.focus()
    return () => { if (dialog?.open) dialog.close(); previous?.focus() }
  }, [])

  return (
    <dialog ref={dialogRef} dir="rtl" aria-labelledby="quiz-title" onCancel={(event) => { event.preventDefault(); onClose() }} className="m-auto max-h-[90dvh] w-[min(95vw,620px)] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-0 text-slate-100 shadow-2xl backdrop:bg-black/80">
      <div className="flex items-center justify-between border-b border-slate-700 p-4">
        <div><h2 id="quiz-title" className="font-extrabold">مسابقه جشن ولادت امام علی (ع)</h2><p className="mt-1 text-xs text-slate-400">سؤال {index + 1} از {ALAVI_QUIZ.length}</p></div>
        <button type="button" ref={closeRef} onClick={onClose} aria-label="بستن کنترل مسابقه" className="rounded-lg p-2 text-slate-300 hover:bg-slate-700"><X className="h-5 w-5" /></button>
      </div>
      <div className="space-y-4 p-4">
        {!active && <p className="rounded-lg bg-amber-500/10 p-3 text-xs leading-6 text-amber-200">برای نمایش روی پرده، «شروع مسابقه» را بزنید. بستن این پنجره مسابقه را از روی پرده برنمی‌دارد.</p>}
        <h3 className="text-base font-bold leading-8">{question.question}</h3>
        <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {question.options.map((option, i) => <li key={option} className={`rounded-lg border px-3 py-2 text-sm ${i === question.answer ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200' : 'border-slate-700 bg-slate-950/50'}`}><span className="ml-2 text-slate-400">{['الف', 'ب', 'ج', 'د'][i]})</span>{option}{i === question.answer && <span className="mr-2 text-xs">(پاسخ برای اپراتور)</span>}</li>)}
        </ol>
        <p className="text-xs leading-6 text-slate-300">{question.explanation} <a href={question.source} target="_blank" rel="noreferrer" className="text-sky-300 underline">منبع</a></p>
        <div className="flex flex-wrap gap-2">
          {!active ? <button type="button" onClick={startQuiz} className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950">شروع مسابقه روی پرده</button> : <>
            <button type="button" onClick={() => setQuizIndex(index - 1)} disabled={index === 0} className="rounded-lg bg-slate-700 px-3 py-2 text-sm disabled:opacity-40">سؤال قبل</button>
            <button type="button" onClick={revealQuiz} disabled={presentation.quizRevealed} className="rounded-lg bg-amber-400 px-3 py-2 text-sm font-bold text-slate-950 disabled:opacity-50">{presentation.quizRevealed ? 'پاسخ نمایش داده شد' : 'نمایش پاسخ'}</button>
            <button type="button" onClick={() => setQuizIndex(index + 1)} disabled={index === ALAVI_QUIZ.length - 1} className="rounded-lg bg-slate-700 px-3 py-2 text-sm disabled:opacity-40">سؤال بعد</button>
            <button type="button" onClick={() => setDisplayMode('live')} className="rounded-lg border border-rose-500/50 px-3 py-2 text-sm text-rose-200">پایان و بازگشت به دعا</button>
          </>}
        </div>
      </div>
    </dialog>
  )
}

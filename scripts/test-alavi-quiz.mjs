import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const source = await readFile(new URL('../src/data/alaviQuiz.ts', import.meta.url), 'utf8')
// This data module has one type-only interface and one typed exported array.
const javascript = source.replace(/export interface QuizQuestion \{[^}]*\}/, '').replace('ALAVI_QUIZ: QuizQuestion[]', 'ALAVI_QUIZ')
const { ALAVI_QUIZ } = await import(`data:text/javascript,${encodeURIComponent(javascript)}`)
assert.equal(ALAVI_QUIZ.length, 10)
for (const question of ALAVI_QUIZ) {
  assert.ok(question.question.trim())
  assert.equal(question.options.length, 4)
  assert.equal(new Set(question.options).size, 4)
  assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < 4)
  assert.ok(question.explanation.trim())
  assert.equal(new URL(question.source).protocol, 'https:')
}
console.log('۱۰ سؤال چهارگزینه‌ای، پاسخ‌ها، توضیحات و منابع معتبر از نظر ساختاری بررسی شدند.')

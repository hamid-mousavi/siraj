const ARABIC_DIACRITICS_REGEX =
  /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']

export function normalizeDigits(input: string): string {
  let result = input
  for (let i = 0; i < 10; i++) {
    result = result.replaceAll(PERSIAN_DIGITS[i], String(i))
    result = result.replaceAll(ARABIC_DIGITS[i], String(i))
  }
  return result
}

export function normalizeSearchText(input: string): string {
  if (!input) return ''
  return normalizeDigits(input)
    .replace(ARABIC_DIACRITICS_REGEX, '')
    .replace(/[\u064A\u0649\u0626\u06CC]/g, 'ی')
    .replace(/[\u0643\u06A9]/g, 'ک')
    .replace(/[\u0622\u0623\u0625\u0671]/g, 'ا')
    .replace(/\u0624/g, 'و')
    .replace(/[\u0629\u06c1\u06c3]/g, 'ه')
    .replace(/\u200C/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

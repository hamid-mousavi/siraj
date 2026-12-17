// Run after `npm run build`: older Chromium needs an sRGB fallback for each
// Tailwind OKLCH color variable used by the built app.
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'

const assets = await readdir(new URL('../dist/assets/', import.meta.url))
const cssFiles = assets.filter((file) => file.endsWith('.css'))
assert.ok(cssFiles.length, 'Build the application before checking CSS')
const css = (await Promise.all(cssFiles.map((file) =>
  readFile(new URL(`../dist/assets/${file}`, import.meta.url), 'utf8'),
))).join('\n')
const themeColors = new Set([...css.matchAll(/(--color-[\w-]+):oklch\(/g)].map((match) => match[1]))
assert.ok(themeColors.size, 'No OKLCH theme colors found')
const block = css.match(/@supports not\s*\(color:\s*oklch\(50%\s+0\s+0\)\)\s*\{\s*:root\s*\{([^}]*)\}/)
assert.ok(block, 'Missing legacy color fallback')
const fallbackColors = new Set([...block[1].matchAll(/(--color-[\w-]+):#[\da-fA-F]{3,8}(?=;|\s|$)/g)].map((match) => match[1]))
const missing = [...themeColors].filter((name) => !fallbackColors.has(name))
assert.deepEqual(missing, [], `Missing legacy fallbacks: ${missing.join(', ')}`)
console.log(`Legacy CSS fallback covers ${themeColors.size} theme colors`)

import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const source = await readFile(new URL('../src/data/occasionPresets.ts', import.meta.url), 'utf8')
const javascript = source
  .replace(/^import type .*\n/m, '')
  .replace(/export interface OccasionPreset \{[\s\S]*?\n\}/, '')
  .replace('} as const', '}')
  .replace('OCCASION_PRESETS: OccasionPreset[]', 'OCCASION_PRESETS')
const { OCCASION_PRESETS } = await import(`data:text/javascript,${encodeURIComponent(javascript)}`)
const themesSource = await readFile(new URL('../src/data/themes.ts', import.meta.url), 'utf8')
const allowed = ['themeId', 'fontScale', 'persianFontScale', 'arabicFont', 'arabicColorOverride', 'persianColorOverride', 'backgroundEnabled', 'standbyTitle', 'standbySubtitle', 'tickerEnabled', 'tickerText'].sort()
assert.equal(OCCASION_PRESETS.length, 8)
assert.equal(new Set(OCCASION_PRESETS.map(p => p.id)).size, 8)
for (const p of OCCASION_PRESETS) {
  assert.ok(p.name && p.description && p.settings.standbyTitle && p.settings.standbySubtitle)
  assert.deepEqual(Object.keys(p.settings).sort(), allowed)
  assert.ok(themesSource.includes(`'${p.settings.themeId}':`))
  assert.equal(p.settings.backgroundEnabled, false)
  assert.ok(p.settings.fontScale >= 0.6 && p.settings.fontScale <= 1.8)
}
console.log('Eight occasion presets have distinct IDs, valid themes and limited settings.')

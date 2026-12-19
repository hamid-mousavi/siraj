import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'

// Digests cover the ordered Arabic text from the pinned upstream source.
// When correcting wording intentionally, update the citation and digest too.
const catalogs = [
  { file: 'alYasin', exportName: 'AL_YASIN_VERSES', count: 158, prefix: 'aly', digest: '390559da9b877d7f8ccb56b8cb8cbf12226d916b83ba75f34c480a1587f9f373' },
  { file: 'mujir', exportName: 'MUJIR_VERSES', count: 96, prefix: 'muj', digest: '6b5a4c3e1398d168e358fea39fbbbb3ce708336c8ba55a2fc385f43125adb73a' },
  { file: 'arafa', exportName: 'ARAFA_VERSES', count: 687, prefix: 'arf', digest: '0faf0644f92a5550ed2f83ba13dd5951030fa160dfeca1c52ccb8c60117f3802' },
  { file: 'khamsAshar1', exportName: 'KHAMS_ASHAR_1_VERSES', count: 54, prefix: 'kha1', digest: '433866cc742216847d979a012cd800d2767d21ae07522fde73a639a6b022a01c' },
  { file: 'khamsAshar2', exportName: 'KHAMS_ASHAR_2_VERSES', count: 40, prefix: 'kha2', digest: 'dfaba78dee8c0c84fd853bdc84825b37e8d1098e48b6e5ad48b4d0bdf7eca87a' },
  { file: 'khamsAshar3', exportName: 'KHAMS_ASHAR_3_VERSES', count: 40, prefix: 'kha3', digest: 'b58509ca420c0638ef94cb97c600ecbc793431ff71e78be3883f3e1c0137a14f' },
  { file: 'khamsAshar4', exportName: 'KHAMS_ASHAR_4_VERSES', count: 36, prefix: 'kha4', digest: '9ac540ec7537cc43f89e38fe235121ea398143a3484e1f4b773a205b1bc90375' },
  { file: 'khamsAshar5', exportName: 'KHAMS_ASHAR_5_VERSES', count: 41, prefix: 'kha5', digest: 'f00afa945226a82321f46a1396473a07569e8442745903ef74cca0c3e4b4b471' },
  { file: 'khamsAshar6', exportName: 'KHAMS_ASHAR_6_VERSES', count: 36, prefix: 'kha6', digest: 'f6eae552d890dc7dfe1e7b724728e4ddc83b4b21d1e5607223da3f442ab03279' },
  { file: 'khamsAshar7', exportName: 'KHAMS_ASHAR_7_VERSES', count: 28, prefix: 'kha7', digest: '66c4885530d21bb00b227d49671a32a6a1b9d4457aaf6d0d2c337bac069bb742' },
  { file: 'khamsAshar8', exportName: 'KHAMS_ASHAR_8_VERSES', count: 61, prefix: 'kha8', digest: '1d1df6da586118ed327120e3f60759845f58ee1b0cd31e77c822fb692eeaa561' },
  { file: 'khamsAshar9', exportName: 'KHAMS_ASHAR_9_VERSES', count: 48, prefix: 'kha9', digest: '0e1c6b3c0363cb4b13edd9e72d9a9f9ae7d18f817b482819c3e54f9aa48a6b61' },
  { file: 'khamsAshar10', exportName: 'KHAMS_ASHAR_10_VERSES', count: 26, prefix: 'kha10', digest: 'b95f5d4c530520b51e6791483e5bf963d8cd83c19d68dcdcd416c1d0b8d98ab8' },
  { file: 'khamsAshar11', exportName: 'KHAMS_ASHAR_11_VERSES', count: 50, prefix: 'kha11', digest: 'faec725b8f86a88592d2d3ef06ccc84e4e2be1acfedfbb404f48875b8637b4d6' },
  { file: 'khamsAshar12', exportName: 'KHAMS_ASHAR_12_VERSES', count: 40, prefix: 'kha12', digest: '7f5ea71d2ef06ccc9ac9f54ffccc2ee73daed302158524e35f4d44781c33963f' },
  { file: 'khamsAshar13', exportName: 'KHAMS_ASHAR_13_VERSES', count: 39, prefix: 'kha13', digest: '8da17dccadec42be4e836d73435f930fb30ecf4dedd3e840083d84490bab2ecd' },
  { file: 'khamsAshar14', exportName: 'KHAMS_ASHAR_14_VERSES', count: 36, prefix: 'kha14', digest: 'ebc633160ae1754aa236e59445511deb4cb29e675f58f18522d0cd3051729e1c' },
  { file: 'khamsAshar15', exportName: 'KHAMS_ASHAR_15_VERSES', count: 24, prefix: 'kha15', digest: '19c448f86e2eb273b26e2e09a411f59f3d285e19180e185aaaaa4c47ac1d1067' },
  { file: 'iftitah', exportName: 'IFTITAH_VERSES', count: 189, prefix: 'ift', digest: 'a10fda50ff97a5a733e7d6f169f4b756a55ef0dcf2291b31eff8d5019ae44314' },
  { file: 'munajatAmir', exportName: 'MUNAJAT_AMIR_VERSES', count: 68, prefix: 'ma', digest: '4b45bf6e2c0d7db0d2fb9b7c77d345d3e9bc62cb73a39d6b99b2054b09c78824' },
]
for (const catalog of catalogs) {
  const source = await readFile(new URL(`../src/data/catalog/${catalog.file}.ts`, import.meta.url), 'utf8')
  // Catalog modules contain a type-only import, a typed array declaration, and plain data.
  const javascript = source.replace(/^import type .*\n/m, '').replace(': Verse[] =', ' =')
  const data = await import(`data:text/javascript,${encodeURIComponent(javascript)}`)
  const verses = data[catalog.exportName]
  assert.equal(verses.length, catalog.count)
  assert.deepEqual(verses.map((v) => v.id), verses.map((_, i) => `${catalog.prefix}-${i + 1}`))
  assert.ok(verses.every((v) => typeof v.arabic === 'string' && v.arabic.trim() && v.persian === undefined))
  const hash = createHash('sha256').update(verses.map((v) => v.arabic).join('\n')).digest('hex')
  assert.equal(hash, catalog.digest, `${catalog.file}: text/order differs from the pinned source`)
}
console.log('Arabic prayer catalogs match their pinned sources and have stable IDs.')

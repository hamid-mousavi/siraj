import type { ThemeConfig, ThemeId } from '../types/dua'

export const THEMES: Record<ThemeId, ThemeConfig> = {
  'celebration-alavi': {
    id: 'celebration-alavi',
    name: 'جشن علوی',
    swatch: '#07543b',
    backgroundStyle: 'radial-gradient(ellipse at 50% 20%, #126748 0%, #063426 55%, #02180f 100%)',
    arabicColor: '#fffbed',
    persianColor: '#fce7a0',
    accentColor: '#f6c759',
    borderColor: 'rgba(246, 199, 89, 0.65)',
    tickerBg: 'rgba(3, 40, 28, 0.95)',
    tickerText: '#ffefb5',
    metaText: 'rgba(255, 239, 181, 0.85)',
  },
  'mehrab-night': {
    id: 'mehrab-night',
    name: 'شب محراب',
    swatch: '#0b0f19',
    backgroundStyle:
      'radial-gradient(ellipse at 50% 25%, #172033 0%, #090d16 62%, #04060b 100%)',
    arabicColor: '#fefce8',
    persianColor: '#fcd34d',
    accentColor: '#d97706',
    borderColor: 'rgba(245, 158, 11, 0.28)',
    tickerBg: 'rgba(15, 23, 42, 0.92)',
    tickerText: '#fde68a',
    metaText: 'rgba(253, 230, 138, 0.7)',
  },
  'celestial-navy': {
    id: 'celestial-navy',
    name: 'سرمه‌ای آسمانی',
    swatch: '#0c1b33',
    backgroundStyle:
      'radial-gradient(ellipse at 50% 20%, #173057 0%, #0a162b 65%, #050b16 100%)',
    arabicColor: '#ffffff',
    persianColor: '#93c5fd',
    accentColor: '#38bdf8',
    borderColor: 'rgba(56, 189, 248, 0.26)',
    tickerBg: 'rgba(7, 18, 38, 0.92)',
    tickerText: '#e0f2fe',
    metaText: 'rgba(186, 230, 253, 0.72)',
  },
  'razavi-emerald': {
    id: 'razavi-emerald',
    name: 'سبز رضوی',
    swatch: '#06241c',
    backgroundStyle:
      'radial-gradient(ellipse at 50% 25%, #0d3b2e 0%, #051c16 65%, #020d0a 100%)',
    arabicColor: '#f8fafc',
    persianColor: '#a7f3d0',
    accentColor: '#10b981',
    borderColor: 'rgba(16, 185, 129, 0.3)',
    tickerBg: 'rgba(4, 24, 19, 0.94)',
    tickerText: '#d1fae5',
    metaText: 'rgba(167, 243, 208, 0.72)',
  },
  'ashura-crimson': {
    id: 'ashura-crimson',
    name: 'حسینیه عاشورایی',
    swatch: '#1f080b',
    backgroundStyle:
      'radial-gradient(ellipse at 50% 22%, #3a0d14 0%, #190508 64%, #090203 100%)',
    arabicColor: '#fff7ed',
    persianColor: '#fca5a5',
    accentColor: '#ef4444',
    borderColor: 'rgba(239, 68, 68, 0.3)',
    tickerBg: 'rgba(28, 6, 9, 0.94)',
    tickerText: '#fecaca',
    metaText: 'rgba(254, 202, 202, 0.72)',
  },
  'high-contrast': {
    id: 'high-contrast',
    name: 'کنتراست مطلق',
    swatch: '#000000',
    backgroundStyle: '#000000',
    arabicColor: '#ffffff',
    persianColor: '#fde047',
    accentColor: '#facc15',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    tickerBg: '#111111',
    tickerText: '#ffffff',
    metaText: 'rgba(255, 255, 255, 0.65)',
  },
}

export const THEME_LIST: ThemeConfig[] = Object.values(THEMES)

export const CATEGORY_LABELS: Record<string, string> = {
  all: 'همه',
  dua: 'دعا',
  qadr: 'لیلة القدر',
  ziyarat: 'زیارت',
  monajat: 'مناجات',
  noheh: 'شعر و نوحه',
  dhikr: 'ذکر و صلوات',
}

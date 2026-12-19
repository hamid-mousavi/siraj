import type { PresentationState } from '../types/dua'

export interface OccasionPreset {
  id: string
  name: string
  description: string
  settings: Pick<PresentationState, 'themeId' | 'fontScale' | 'persianFontScale' | 'arabicFont' | 'arabicColorOverride' | 'persianColorOverride' | 'backgroundEnabled' | 'standbyTitle' | 'standbySubtitle' | 'tickerEnabled' | 'tickerText'>
}

const common = {
  fontScale: 1,
  persianFontScale: 1,
  arabicFont: 'scheherazade',
  arabicColorOverride: null,
  persianColorOverride: null,
  backgroundEnabled: false,
  tickerEnabled: false,
  tickerText: '',
} as const

export const OCCASION_PRESETS: OccasionPreset[] = [
  { id: 'muharram', name: 'محرم و صفر', description: 'عزاداری و زیارت عاشورا', settings: { ...common, themeId: 'ashura-crimson', standbyTitle: 'السَّلَامُ عَلَيْكَ يَا أَبَا عَبْدِ اللَّهِ', standbySubtitle: 'مراسم عزاداری سید و سالار شهیدان (ع)' } },
  { id: 'qadr', name: 'شب‌های قدر', description: 'دعا و اعمال احیا', settings: { ...common, themeId: 'mehrab-night', standbyTitle: 'لَيْلَةُ الْقَدْرِ خَيْرٌ مِنْ أَلْفِ شَهْرٍ', standbySubtitle: 'مراسم احیای شب قدر' } },
  { id: 'ramadan', name: 'ماه رمضان', description: 'دعا و مراسم ماه مبارک', settings: { ...common, themeId: 'mehrab-night', standbyTitle: 'شَهْرُ رَمَضَانَ الَّذِي أُنْزِلَ فِيهِ الْقُرْآنُ', standbySubtitle: 'ماه مبارک رمضان، ماه بندگی و نیایش' } },
  { id: 'celebration', name: 'جشن‌های ولادت و اعیاد', description: 'پروفایل عمومی جشن و سرور', settings: { ...common, themeId: 'celebration-alavi', standbyTitle: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَآلِ مُحَمَّدٍ', standbySubtitle: 'جشن و سرور اهل‌بیت (ع) مبارک باد', tickerEnabled: true, tickerText: 'اللهم صل علی محمد و آل محمد و عجل فرجهم' } },
  { id: 'mahdavi', name: 'نیمه شعبان و مراسم مهدوی', description: 'جشن و برنامه‌های مهدوی', settings: { ...common, themeId: 'razavi-emerald', standbyTitle: 'اللَّهُمَّ عَجِّلْ لِوَلِيِّكَ الْفَرَجَ', standbySubtitle: 'به امید ظهور حضرت ولی‌عصر (عج)' } },
  { id: 'mourning', name: 'فاطمیه و شهادت‌ها', description: 'عزاداری با طراحی ساده', settings: { ...common, themeId: 'high-contrast', standbyTitle: 'إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ', standbySubtitle: 'مراسم سوگواری اهل‌بیت (ع)' } },
  { id: 'prayer', name: 'شب جمعه و محفل دعا', description: 'مناسب محافل دعا در طول سال', settings: { ...common, themeId: 'celestial-navy', standbyTitle: 'بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيمِ', standbySubtitle: 'محفل دعا و مناجات' } },
  { id: 'arafa', name: 'روز عرفه', description: 'مناسب قرائت دعای عرفه', settings: { ...common, themeId: 'celestial-navy', standbyTitle: 'يَا رَبِّ يَا رَبِّ يَا رَبِّ', standbySubtitle: 'مراسم قرائت دعای عرفه' } },
]

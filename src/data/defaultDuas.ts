import type { Dua, Verse } from '../types/dua'

export const DEFAULT_DUAS: Dua[] = [
  {
    id: 'dua-kumayl',
    title: 'دعای کمیل',
    subtitle: 'متن کامل ۷۶ فراز — منسوب به حضرت امیرالمؤمنین (ع)',
    category: 'dua',
    isLazy: true,
    isLoaded: false,
    verseCount: 76,
    verses: [
      {
        id: 'k-1',
        arabic: 'بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيمِ',
        persian: 'به نام خدای بخشنده مهربان',
        cue: 'آغاز دعا',
      },
      {
        id: 'k-2',
        arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ بِرَحْمَتِكَ الَّتِي وَسِعَتْ كُلَّ شَيْءٍ',
        persian: 'خدایا، از تو درخواست می‌کنم به رحمتت که همه چیز را فرا گرفته است',
      },
    ],
  },
  {
    id: 'dua-jawshan-kabir',
    title: 'دعای جوشن کبیر',
    subtitle: '۱۰۰ بند کامل با ترجیع‌بند الغوث — ویژه لیالی قدر',
    category: 'dua',
    isLazy: true,
    isLoaded: false,
    verseCount: 100,
    verses: [
      {
        id: 'jk-1',
        arabic:
          'اللَّهُمَّ إِنِّي أَسْأَلُكَ بِاسْمِكَ يَا اللَّهُ يَا رَحْمٰنُ يَا رَحِيمُ يَا كَرِيمُ يَا مُقِيمُ يَا عَظِيمُ يَا قَدِيمُ يَا عَلِيمُ يَا حَلِيمُ يَا حَكِيمُ\nسُبْحَانَكَ يَا لَا إِلٰهَ إِلَّا أَنْتَ الْغَوْثَ الْغَوْثَ خَلِّصْنَا مِنَ النَّارِ يَا رَبِّ',
        persian:
          'خدایا از تو می‌خواهم به نامت ای خدا، ای بخشنده، ای مهربان، ای بزرگوار، ای پایدار، ای بزرگ، ای دیرینه، ای دانا، ای بردبار، ای فرزانه\nپاک و منزهی تو، ای که معبودی جز تو نیست؛ فریادرس، فریادرس، ما را از آتش دوزخ رهایی بخش ای پروردگار',
        cue: 'بند 1 از ۱۰۰',
      },
    ],
  },
  {
    id: 'qadr-quran-bar-sar',
    title: 'دعای قرآن به سر',
    subtitle: 'آیین احیای لیالی قدر — توسل به ذات حق و ۱۴ معصوم (ع) به همراه راهنمای مراحل',
    category: 'qadr',
    isLazy: true,
    isLoaded: false,
    verseCount: 18,
    verses: [
      {
        id: 'qq-1',
        arabic:
          'اَللّٰهُمَّ إِنِّى أَسْأَلُكَ بِكِتَابِكَ الْمُنْزَلِ وَمَا فِيهِ، وَفِيهِ اسْمُكَ الْأَكْبَرُ وَأَسْمَاؤُكَ الْحُسْنَىٰ وَمَا يُخَافُ وَيُرْجَىٰ، أَنْ تَجْعَلَنِى مِنْ عُتَقَائِكَ مِنَ النَّارِ',
        persian:
          'خدایا از تو درخواست می‌کنم به حق کتاب فرودآمده‌ات و آنچه در آن است، و در آن است نام بزرگ‌ترت و نام‌های نیکویت و آنچه از آن بیم است و بدان امید است، که مرا از آزادشدگان از آتش دوزخ قرار دهی',
        cue: 'مرحله ۱ — قرآن را گشوده و در برابر صورت نگه دارید، سپس حاجت بخواهید',
      },
    ],
  },
  {
    id: 'qadr-amaal-moshtarak',
    title: 'اعمال مشترک لیالی قدر',
    subtitle: 'استغفار پس از نماز، دعای تقدیر، لعن قاتلان امیرالمؤمنین (ع)، امسیتُ و زیارت امام حسین (ع)',
    category: 'qadr',
    isLazy: true,
    isLoaded: false,
    verseCount: 14,
    verses: [
      {
        id: 'qa-1',
        arabic: 'بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيمِ',
        persian: 'به نام خدای بخشنده مهربان',
        cue: 'آغاز اعمال مشترک شب‌های قدر (۱۹، ۲۱ و ۲۳ رمضان)',
      },
    ],
  },
  {
    id: 'qadr-night-23',
    title: 'دعاهای ویژه شب بیست‌وسوم رمضان',
    subtitle: 'یا رب لیلة القدر، اللهم امدد لی فی عمری، یا باطناً فی ظهوره و دعای سلامتی امام زمان (عج)',
    category: 'qadr',
    isLazy: true,
    isLoaded: false,
    verseCount: 12,
    verses: [
      {
        id: 'qn23-1',
        arabic:
          'اَللّٰهُمَّ كُنْ لِوَلِيِّكَ الْحُجَّةِ بْنِ الْحَسَنِ صَلَوَاتُكَ عَلَيْهِ وَعَلَىٰ آبَائِهِ فِى هٰذِهِ السَّاعَةِ وَفِى كُلِّ سَاعَةٍ وَلِيّاً وَحَافِظاً وَقَائِداً وَنَاصِراً وَدَلِيلاً وَعَيْناً حَتَّىٰ تُسْكِنَهُ أَرْضَكَ طَوْعاً وَتُمَتِّعَهُ فِيهَا طَوِيلاً',
        persian:
          'خدایا، برای ولیّ خود حضرت حجت بن الحسن که درود تو بر او و پدرانش باد، در این ساعت و در هر ساعت سرپرست، نگهبان، پیشوا، یاور، راهنما و دیده‌بان باش تا او را با رغبت مردم در زمینت ساکن گردانی و زمانی دراز در آن بهره‌مندش سازی',
        cue: 'دعای سلامتی امام زمان (عج) — تلاوت مکرر در شب ۲۳ رمضان',
      },
    ],
  },
  {
    id: 'qadr-surah-qadr',
    title: 'سوره مبارکه قدر',
    subtitle: 'متن کامل سوره قدر با ترجمه فارسی — ویژه تلاوت در لیالی قدر',
    category: 'qadr',
    isLazy: true,
    isLoaded: false,
    verseCount: 6,
    verses: [
      {
        id: 'sq-1',
        arabic: 'بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيمِ',
        persian: 'به نام خدای بخشنده مهربان',
        cue: 'سوره مبارکه قدر — آیه ۱ تا ۵',
      },
    ],
  },
  {
    id: 'dua-tawassul',
    title: 'دعای توسل',
    subtitle: 'متن کامل توسل به چهارده معصوم (ع) — شب‌های چهارشنبه',
    category: 'dua',
    isLazy: true,
    isLoaded: false,
    verseCount: 33,
    verses: [
      {
        id: 't-1',
        arabic: 'بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيمِ',
        persian: 'به نام خدای بخشنده مهربان',
        cue: 'آغاز دعا',
      },
    ],
  },
  {
    id: 'ziyarat-ashura',
    title: 'زیارت عاشورا',
    subtitle: 'متن کامل با سلام‌ها، لعن‌ها و دعای علقمه و سجده',
    category: 'ziyarat',
    isLazy: true,
    isLoaded: false,
    verseCount: 37,
    verses: [
      {
        id: 'a-1',
        arabic: 'السَّلَامُ عَلَيْكَ يَا أَبَا عَبْدِ اللَّهِ',
        persian: 'سلام بر تو ای اباعبدالله',
        cue: 'آغاز زیارت عاشورا',
      },
    ],
  },
  {
    id: 'dua-ahd',
    title: 'دعای عهد',
    subtitle: 'متن کامل ۲۰ فراز — تجدید بیعت با حضرت ولی‌عصر (عج)',
    category: 'dua',
    isLazy: true,
    isLoaded: false,
    verseCount: 20,
    verses: [
      {
        id: 'ahd-1',
        arabic: 'بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيمِ',
        persian: 'به نام خدای بخشنده مهربان',
        cue: 'آغاز دعای عهد',
      },
    ],
  },
  {
    id: 'dua-faraj',
    title: 'دعای فرج (الهی عظم البلاء)',
    subtitle: 'توسل به حضرت ولی‌عصر (عج) — با ترجمه فارسی',
    category: 'dua',
    isLazy: true,
    isLoaded: false,
    verseCount: 11,
    verses: [
      {
        id: 'f-1',
        arabic: 'بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيمِ',
        persian: 'به نام خدای بخشنده مهربان',
        cue: 'آغاز دعای فرج',
      },
    ],
  },
  {
    id: 'monajat-shabaniyah',
    title: 'مناجات شعبانیه',
    subtitle: 'متن کامل ۲۴ فراز — مناجات امیرالمؤمنین و ائمه (ع)',
    category: 'monajat',
    isLazy: true,
    isLoaded: false,
    verseCount: 24,
    verses: [
      {
        id: 'sh-1',
        arabic: 'بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيمِ',
        persian: 'به نام خدای بخشنده مهربان',
        cue: 'آغاز مناجات شعبانیه',
      },
    ],
  },
  {
    id: 'dhikr-ceremony',
    title: 'اذکار و اسلایدهای مراسم',
    subtitle: 'تک‌اسلایدهای آماده برای بین برنامه‌ها',
    category: 'dhikr',
    isLazy: false,
    isLoaded: true,
    verseCount: 5,
    verses: [
      {
        id: 'd-1',
        arabic: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَآلِ مُحَمَّدٍ وَعَجِّلْ فَرَجَهُمْ',
        persian: 'خدایا بر محمد و خاندان محمد درود فرست و در گشایش امرشان شتاب نما',
        cue: 'صلوات',
      },
      {
        id: 'd-2',
        arabic: 'لَبَّيْكَ يَا حُسَيْنُ',
        persian: 'السلام علیک یا اباعبدالله الحسین (ع)',
        cue: 'اسلاید عزاداری',
      },
      {
        id: 'd-3',
        arabic: 'اللَّهُمَّ كُنْ لِوَلِيِّكَ الْحُجَّةِ بْنِ الْحَسَنِ صَلَوَاتُكَ عَلَيْهِ وَعَلَىٰ آبَائِهِ',
        persian: 'خدایا، برای ولیّ خود حضرت حجت بن الحسن که درود تو بر او و پدرانش باد...',
        cue: 'دعای سلامتی امام زمان (عج)',
      },
      {
        id: 'd-4',
        arabic: 'فِي هٰذِهِ السَّاعَةِ وَفِي كُلِّ سَاعَةٍ وَلِيّاً وَحَافِظاً وَقَائِداً وَنَاصِراً وَدَلِيلاً وَعَيْناً',
        persian: 'در این ساعت و در هر ساعت، سرپرست، نگهبان، پیشوا، یاور، راهنما و دیده‌بان باش',
      },
      {
        id: 'd-5',
        arabic: 'حَتَّىٰ تُسْكِنَهُ أَرْضَكَ طَوْعاً وَتُمَتِّعَهُ فِيهَا طَوِيلاً',
        persian: 'تا او را با رغبت مردم در زمینت ساکن گردانی و زمانی دراز در آن بهره‌مندش سازی',
      },
    ],
  },
]

export async function loadCatalogDuaVerses(duaId: string): Promise<Verse[] | null> {
  switch (duaId) {
    case 'dua-kumayl': {
      const mod = await import('./catalog/kumayl')
      return mod.KUMAYL_VERSES
    }
    case 'dua-jawshan-kabir': {
      const mod = await import('./catalog/jawshanKabir')
      return mod.JAWSHAN_KABIR_VERSES
    }
    case 'dua-tawassul': {
      const mod = await import('./catalog/tawassul')
      return mod.TAWASSUL_VERSES
    }
    case 'ziyarat-ashura': {
      const mod = await import('./catalog/ashura')
      return mod.ASHURA_VERSES
    }
    case 'dua-ahd': {
      const mod = await import('./catalog/ahd')
      return mod.AHD_VERSES
    }
    case 'dua-faraj': {
      const mod = await import('./catalog/faraj')
      return mod.FARAJ_VERSES
    }
    case 'monajat-shabaniyah': {
      const mod = await import('./catalog/shabaniyah')
      return mod.SHABANIYAH_VERSES
    }
    case 'qadr-quran-bar-sar': {
      const mod = await import('./catalog/qadrQuran')
      return mod.QADR_QURAN_VERSES
    }
    case 'qadr-amaal-moshtarak': {
      const mod = await import('./catalog/qadrAmaal')
      return mod.QADR_AMAAL_VERSES
    }
    case 'qadr-night-23': {
      const mod = await import('./catalog/qadrNight23')
      return mod.QADR_NIGHT23_VERSES
    }
    case 'qadr-surah-qadr': {
      const mod = await import('./catalog/surahQadr')
      return mod.SURAH_QADR_VERSES
    }
    default:
      return null
  }
}

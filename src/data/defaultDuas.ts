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
    id: 'dua-iftitah',
    title: 'دعای افتتاح',
    subtitle: 'متن عربی — ۱۸۹ فراز، بدون ترجمه فارسی',
    category: 'dua',
    isLazy: true,
    isLoaded: false,
    verseCount: 189,
    verses: [{ id: 'ift-1', arabic: 'بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ' }],
  },
  {
    id: 'munajat-amir-kufa',
    title: 'مناجات امیرالمؤمنین (ع)',
    subtitle: 'مناجات مسجد کوفه، شامل مولای یا مولای — متن عربی، بدون ترجمه فارسی',
    category: 'monajat',
    isLazy: true,
    isLoaded: false,
    verseCount: 68,
    verses: [{ id: 'ma-1', arabic: 'اَللّٰهُمَّ اِنِّىْٓ اَسْئَلُكَ الْاَمَانَ يَوْمَ لَا يَنْفَعُ مَالٌ وَّلَا بَنُوْنَ' }],
  },
  {
    id: "ziyarat-al-yasin",
    title: "زیارت آل‌یاسین",
    subtitle: "متن عربی — بدون ترجمه فارسی",
    category: 'ziyarat',
    isLazy: true,
    isLoaded: false,
    verseCount: 158,
    verses: [{ id: "aly-1", arabic: "سَلَامٌ عَلٰى آلِ يٰسٓ" }],
  },
  {
    id: "dua-mujir",
    title: "دعای مجیر",
    subtitle: "متن عربی — بدون ترجمه فارسی",
    category: 'dua',
    isLazy: true,
    isLoaded: false,
    verseCount: 96,
    verses: [{ id: "muj-1", arabic: "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِیْم" }],
  },
  {
    id: "dua-arafa",
    title: "دعای عرفه امام حسین (ع)",
    subtitle: "متن عربی — بدون ترجمه فارسی",
    category: 'dua',
    isLazy: true,
    isLoaded: false,
    verseCount: 687,
    verses: [{ id: "arf-1", arabic: "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ" }],
  },
  {
    id: "munajat-khams-ashar-1",
    title: "مناجات تائبین",
    subtitle: "مناجات خمس‌عشر — متن عربی، بدون ترجمه فارسی",
    category: 'monajat',
    isLazy: true,
    isLoaded: false,
    verseCount: 54,
    verses: [{ id: "kha1-1", arabic: "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ" }],
  },
  {
    id: "munajat-khams-ashar-2",
    title: "مناجات شاکین",
    subtitle: "مناجات خمس‌عشر — متن عربی، بدون ترجمه فارسی",
    category: 'monajat',
    isLazy: true,
    isLoaded: false,
    verseCount: 40,
    verses: [{ id: "kha2-1", arabic: "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ" }],
  },
  {
    id: "munajat-khams-ashar-3",
    title: "مناجات خائفین",
    subtitle: "مناجات خمس‌عشر — متن عربی، بدون ترجمه فارسی",
    category: 'monajat',
    isLazy: true,
    isLoaded: false,
    verseCount: 40,
    verses: [{ id: "kha3-1", arabic: "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ" }],
  },
  {
    id: "munajat-khams-ashar-4",
    title: "مناجات راجین",
    subtitle: "مناجات خمس‌عشر — متن عربی، بدون ترجمه فارسی",
    category: 'monajat',
    isLazy: true,
    isLoaded: false,
    verseCount: 36,
    verses: [{ id: "kha4-1", arabic: "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ" }],
  },
  {
    id: "munajat-khams-ashar-5",
    title: "مناجات راغبین",
    subtitle: "مناجات خمس‌عشر — متن عربی، بدون ترجمه فارسی",
    category: 'monajat',
    isLazy: true,
    isLoaded: false,
    verseCount: 41,
    verses: [{ id: "kha5-1", arabic: "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ" }],
  },
  {
    id: "munajat-khams-ashar-6",
    title: "مناجات شاکرین",
    subtitle: "مناجات خمس‌عشر — متن عربی، بدون ترجمه فارسی",
    category: 'monajat',
    isLazy: true,
    isLoaded: false,
    verseCount: 36,
    verses: [{ id: "kha6-1", arabic: "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ" }],
  },
  {
    id: "munajat-khams-ashar-7",
    title: "مناجات مطیعین",
    subtitle: "مناجات خمس‌عشر — متن عربی، بدون ترجمه فارسی",
    category: 'monajat',
    isLazy: true,
    isLoaded: false,
    verseCount: 28,
    verses: [{ id: "kha7-1", arabic: "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ" }],
  },
  {
    id: "munajat-khams-ashar-8",
    title: "مناجات مریدین",
    subtitle: "مناجات خمس‌عشر — متن عربی، بدون ترجمه فارسی",
    category: 'monajat',
    isLazy: true,
    isLoaded: false,
    verseCount: 61,
    verses: [{ id: "kha8-1", arabic: "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ" }],
  },
  {
    id: "munajat-khams-ashar-9",
    title: "مناجات محبین",
    subtitle: "مناجات خمس‌عشر — متن عربی، بدون ترجمه فارسی",
    category: 'monajat',
    isLazy: true,
    isLoaded: false,
    verseCount: 48,
    verses: [{ id: "kha9-1", arabic: "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ" }],
  },
  {
    id: "munajat-khams-ashar-10",
    title: "مناجات متوسلین",
    subtitle: "مناجات خمس‌عشر — متن عربی، بدون ترجمه فارسی",
    category: 'monajat',
    isLazy: true,
    isLoaded: false,
    verseCount: 26,
    verses: [{ id: "kha10-1", arabic: "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ" }],
  },
  {
    id: "munajat-khams-ashar-11",
    title: "مناجات مفتقرین",
    subtitle: "مناجات خمس‌عشر — متن عربی، بدون ترجمه فارسی",
    category: 'monajat',
    isLazy: true,
    isLoaded: false,
    verseCount: 50,
    verses: [{ id: "kha11-1", arabic: "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ" }],
  },
  {
    id: "munajat-khams-ashar-12",
    title: "مناجات عارفین",
    subtitle: "مناجات خمس‌عشر — متن عربی، بدون ترجمه فارسی",
    category: 'monajat',
    isLazy: true,
    isLoaded: false,
    verseCount: 40,
    verses: [{ id: "kha12-1", arabic: "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ" }],
  },
  {
    id: "munajat-khams-ashar-13",
    title: "مناجات ذاکرین",
    subtitle: "مناجات خمس‌عشر — متن عربی، بدون ترجمه فارسی",
    category: 'monajat',
    isLazy: true,
    isLoaded: false,
    verseCount: 39,
    verses: [{ id: "kha13-1", arabic: "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ" }],
  },
  {
    id: "munajat-khams-ashar-14",
    title: "مناجات معتصمین",
    subtitle: "مناجات خمس‌عشر — متن عربی، بدون ترجمه فارسی",
    category: 'monajat',
    isLazy: true,
    isLoaded: false,
    verseCount: 36,
    verses: [{ id: "kha14-1", arabic: "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ" }],
  },
  {
    id: "munajat-khams-ashar-15",
    title: "مناجات زاهدین",
    subtitle: "مناجات خمس‌عشر — متن عربی، بدون ترجمه فارسی",
    category: 'monajat',
    isLazy: true,
    isLoaded: false,
    verseCount: 24,
    verses: [{ id: "kha15-1", arabic: "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ" }],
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
    case 'ziyarat-al-yasin': {
      const mod = await import('./catalog/alYasin')
      return mod.AL_YASIN_VERSES
    }
    case 'dua-mujir': {
      const mod = await import('./catalog/mujir')
      return mod.MUJIR_VERSES
    }
    case 'dua-arafa': {
      const mod = await import('./catalog/arafa')
      return mod.ARAFA_VERSES
    }
    case 'munajat-khams-ashar-1': {
      const mod = await import('./catalog/khamsAshar1')
      return mod.KHAMS_ASHAR_1_VERSES
    }
    case 'munajat-khams-ashar-2': {
      const mod = await import('./catalog/khamsAshar2')
      return mod.KHAMS_ASHAR_2_VERSES
    }
    case 'munajat-khams-ashar-3': {
      const mod = await import('./catalog/khamsAshar3')
      return mod.KHAMS_ASHAR_3_VERSES
    }
    case 'munajat-khams-ashar-4': {
      const mod = await import('./catalog/khamsAshar4')
      return mod.KHAMS_ASHAR_4_VERSES
    }
    case 'munajat-khams-ashar-5': {
      const mod = await import('./catalog/khamsAshar5')
      return mod.KHAMS_ASHAR_5_VERSES
    }
    case 'munajat-khams-ashar-6': {
      const mod = await import('./catalog/khamsAshar6')
      return mod.KHAMS_ASHAR_6_VERSES
    }
    case 'munajat-khams-ashar-7': {
      const mod = await import('./catalog/khamsAshar7')
      return mod.KHAMS_ASHAR_7_VERSES
    }
    case 'munajat-khams-ashar-8': {
      const mod = await import('./catalog/khamsAshar8')
      return mod.KHAMS_ASHAR_8_VERSES
    }
    case 'munajat-khams-ashar-9': {
      const mod = await import('./catalog/khamsAshar9')
      return mod.KHAMS_ASHAR_9_VERSES
    }
    case 'munajat-khams-ashar-10': {
      const mod = await import('./catalog/khamsAshar10')
      return mod.KHAMS_ASHAR_10_VERSES
    }
    case 'munajat-khams-ashar-11': {
      const mod = await import('./catalog/khamsAshar11')
      return mod.KHAMS_ASHAR_11_VERSES
    }
    case 'munajat-khams-ashar-12': {
      const mod = await import('./catalog/khamsAshar12')
      return mod.KHAMS_ASHAR_12_VERSES
    }
    case 'munajat-khams-ashar-13': {
      const mod = await import('./catalog/khamsAshar13')
      return mod.KHAMS_ASHAR_13_VERSES
    }
    case 'munajat-khams-ashar-14': {
      const mod = await import('./catalog/khamsAshar14')
      return mod.KHAMS_ASHAR_14_VERSES
    }
    case 'munajat-khams-ashar-15': {
      const mod = await import('./catalog/khamsAshar15')
      return mod.KHAMS_ASHAR_15_VERSES
    }
    case 'dua-iftitah': {
      const mod = await import('./catalog/iftitah')
      return mod.IFTITAH_VERSES
    }
    case 'munajat-amir-kufa': {
      const mod = await import('./catalog/munajatAmir')
      return mod.MUNAJAT_AMIR_VERSES
    }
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

export interface QuizQuestion {
  question: string
  options: [string, string, string, string]
  answer: number
  explanation: string
  source: string
}

const biography = 'https://www.britannica.com/biography/Ali-Muslim-caliph'

// Historical reports are presented as traditions where appropriate.
export const ALAVI_QUIZ: QuizQuestion[] = [
  { question: 'بر اساس روایات مشهور، امام علی (ع) در کدام مکان متولد شدند؟', options: ['مسجدالنبی', 'خانه کعبه', 'مسجد کوفه', 'مسجدالاقصی'], answer: 1, explanation: 'بسیاری از منابع، به‌ویژه منابع شیعه، تولد ایشان را در کعبه نقل کرده‌اند.', source: biography },
  { question: 'ولادت امام علی (ع) بنا بر قول مشهور در کدام روز ماه قمری است؟', options: ['۱۳ رجب', '۱۵ شعبان', '۱۷ ربیع‌الاول', '۲۷ رجب'], answer: 0, explanation: '۱۳ رجب تاریخ مشهور ولادت ایشان است.', source: biography },
  { question: 'پدر امام علی (ع) چه نام داشت؟', options: ['عباس', 'ابوطالب', 'حمزه', 'عبدالله'], answer: 1, explanation: 'پدر ایشان ابوطالب، عموی پیامبر اسلام بود.', source: biography },
  { question: 'مادر امام علی (ع) چه نام داشت؟', options: ['فاطمه بنت اسد', 'آمنه بنت وهب', 'خدیجه بنت خویلد', 'حلیمه سعدیه'], answer: 0, explanation: 'مادر ایشان فاطمه بنت اسد بود.', source: biography },
  { question: 'امام علی (ع) چه نسبتی با پیامبر اسلام داشتند؟', options: ['پسرعمو و داماد', 'برادر تنی', 'پدربزرگ', 'دایی'], answer: 0, explanation: 'ایشان پسرعموی پیامبر و همسر حضرت فاطمه (س) بودند.', source: biography },
  { question: 'همسر امام علی (ع)، دختر پیامبر اسلام، چه نام داشت؟', options: ['حضرت مریم (س)', 'حضرت خدیجه (س)', 'حضرت فاطمه (س)', 'حضرت آمنه (س)'], answer: 2, explanation: 'حضرت فاطمه (س)، دختر پیامبر، همسر امام علی (ع) بودند.', source: biography },
  { question: 'کدام دو تن از فرزندان امام علی (ع) و حضرت فاطمه (س) هستند؟', options: ['حسن و حسین', 'موسی و هارون', 'یوسف و بنیامین', 'ابراهیم و اسماعیل'], answer: 0, explanation: 'امام حسن (ع) و امام حسین (ع) فرزندان ایشان بودند.', source: biography },
  { question: 'امام علی (ع) در نگاه شیعه چندمین امام هستند؟', options: ['امام اول', 'امام دوم', 'امام سوم', 'امام چهارم'], answer: 0, explanation: 'ایشان نخستین امام در همه شاخه‌های تشیع شناخته می‌شوند.', source: biography },
  { question: 'بر اساس منابع تاریخی، زادگاه امام علی (ع) کدام شهر است؟', options: ['مدینه', 'مکه', 'کوفه', 'بیت‌المقدس'], answer: 1, explanation: 'ایشان در مکه متولد شدند.', source: biography },
  { question: 'کدام مجموعه شامل خطبه‌ها، نامه‌ها و سخنان منسوب به امام علی (ع) است؟', options: ['نهج‌البلاغه', 'صحیفه سجادیه', 'گلستان', 'مثنوی معنوی'], answer: 0, explanation: 'نهج‌البلاغه مجموعه‌ای از سخنان منسوب به امام علی (ع) است.', source: 'https://en.wikipedia.org/wiki/Nahj_al-balagha' },
]

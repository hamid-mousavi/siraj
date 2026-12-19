import { ArrowLeft, BookOpen, Cable, Monitor, MonitorPlay, Smartphone, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

const topics = [
  ['start', 'شروع سریع'],
  ['projector', 'اتصال پروژکتور'],
  ['navigation', 'بخش‌های برنامه'],
  ['prayers', 'دعا و فراز'],
  ['queue', 'صف مراسم'],
  ['quiz', 'مسابقه'],
  ['design', 'طراحی نمایش'],
  ['standby', 'صفحه انتظار'],
  ['media', 'صوت و ویدئو'],
  ['backup', 'پشتیبان و آفلاین'],
  ['shortcuts', 'میانبرها'],
  ['troubleshooting', 'رفع مشکل'],
] as const

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={`help-${id}`} aria-labelledby={`help-heading-${id}`} className="scroll-mt-4 space-y-3 border-t border-slate-800 pt-6 first:border-0 first:pt-0">
      <h3 id={`help-heading-${id}`} className="text-lg font-extrabold text-white">{title}</h3>
      <div className="space-y-3 text-sm leading-7 text-slate-300">{children}</div>
    </section>
  )
}

function Note({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-amber-100">{children}</p>
}

export function HelpGuide({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (dialog && !dialog.open) dialog.showModal()
    closeRef.current?.focus()
    return () => {
      if (dialog?.open) dialog.close()
      previousFocus?.focus()
    }
  }, [])

  const goTo = (id: string) => {
    dialogRef.current?.querySelector(`#help-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="help-title"
      onCancel={(event) => { event.preventDefault(); onClose() }}
      className="m-auto h-[100dvh] max-h-none w-full max-w-none overflow-hidden bg-slate-950 p-0 text-slate-100 shadow-2xl backdrop:bg-black/80 sm:h-[min(90dvh,850px)] sm:w-[min(96vw,1100px)] sm:rounded-2xl sm:border sm:border-slate-700"
      dir="rtl"
    >
      <div className="flex h-full min-h-0 flex-col">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400"><BookOpen className="h-5 w-5" /></span>
            <div><h2 id="help-title" className="text-base font-extrabold text-white">راهنمای سراج</h2><p className="text-xs text-slate-400">از اتصال پروژکتور تا اجرای مراسم</p></div>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="بستن راهنما" className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-amber-400"><X className="h-5 w-5" /></button>
        </header>
        <nav aria-label="فهرست راهنما" className="flex shrink-0 gap-2 overflow-x-auto border-b border-slate-800 bg-slate-900/70 px-4 py-2 sm:px-6">
          {topics.map(([id, label]) => <button key={id} type="button" onClick={() => goTo(id)} className="shrink-0 rounded-full border border-slate-700 px-3 py-1.5 text-xs font-bold text-slate-300 hover:border-amber-500 hover:text-amber-300 focus-visible:outline-2 focus-visible:outline-amber-400">{label}</button>)}
        </nav>
        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6 sm:px-8">
          <div className="mx-auto max-w-3xl space-y-8 pb-12">
            <Section id="start" title="شروع سریع">
              <p>سراج دو بخش دارد: <strong className="text-white">اپراتور</strong> برای انتخاب و کنترل محتوا، و <strong className="text-white">خروجی پروژکتور</strong> برای نمایش به مخاطبان.</p>
              <div role="img" aria-label="نمای شماتیک: اپراتور در دستگاه، از طریق خروجی تصویر به پروژکتور و پرده متصل می‌شود" className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-center text-xs font-bold text-slate-200 sm:gap-5">
                <div className="flex w-24 flex-col items-center gap-2"><Smartphone className="h-8 w-8 text-sky-400" /><span>دستگاه اپراتور</span></div><ArrowLeft aria-hidden="true" className="h-5 w-5 text-slate-500" />
                <div className="flex w-24 flex-col items-center gap-2"><Cable className="h-8 w-8 text-amber-400" /><span>خروجی تصویر</span></div><ArrowLeft aria-hidden="true" className="h-5 w-5 text-slate-500" />
                <div className="flex w-24 flex-col items-center gap-2"><MonitorPlay className="h-8 w-8 text-emerald-400" /><span>پروژکتور و پرده</span></div>
              </div>
              <ol className="list-decimal space-y-1.5 pr-5"><li>ابتدا تصویر دستگاه را به پروژکتور متصل و آزمایش کنید.</li><li>در سراج دکمه <strong>خروجی پروژکتور</strong> را بزنید و پنجره خروجی را روی پرده قرار دهید.</li><li>از کتابخانه یک دعا انتخاب کنید و در بخش پخش زنده، فرازها را جلو و عقب ببرید.</li></ol>
            </Section>
            <Section id="projector" title="اتصال و نمایش روی پروژکتور">
              <ol className="list-decimal space-y-2 pr-5">
                <li>پروژکتور را روشن کنید، با کابل مناسب مانند HDMI یا روش بی‌سیم سازگار به دستگاه وصل کنید و ورودی درست پروژکتور را انتخاب کنید.</li>
                <li>برای کنترل جداگانه و نمایش بدون پنل اپراتور، در تنظیمات نمایش رایانه حالت <strong>Extend / گسترش نمایشگر</strong> را انتخاب کنید. حالت Duplicate / آینه‌ای همان صفحه اپراتور را تکرار می‌کند. در ویندوز معمولاً <kbd dir="ltr">Win + P</kbd> گزینه‌های نمایش را باز می‌کند؛ در مک از تنظیمات Displays استفاده کنید.</li>
                <li>در هدر سراج روی <Monitor className="inline h-4 w-4" aria-hidden="true" /> <strong>خروجی پروژکتور</strong> بزنید. پنجره بازشده را به نمایشگر پروژکتور بکشید و با کنترل تمام‌صفحه آن را بزرگ کنید. پنجره اپراتور را باز نگه دارید.</li>
                <li>اگر مرورگر پنجره را مسدود کرد، اجازه پنجره بازشو بدهید یا از گزینه بازکردن در تب جدید استفاده کنید. وضعیت «پروژکتور متصل» در هدر نشانه ارتباط نرم‌افزاری است، نه تضمین اتصال کابل یا تصویر روی پرده.</li>
              </ol>
              <Note>همگام‌سازی اپراتور و خروجی برای پنجره‌ها یا تب‌های همان مرورگر و همان دستگاه طراحی شده است؛ باز کردن لینک روی گوشی یا رایانه دیگر به‌تنهایی کنترل از راه دور ایجاد نمی‌کند. در موبایل، نمایش جداگانه به پشتیبانی گوشی، اتصال و مرورگر بستگی دارد؛ نمایش آینه‌ای ممکن است پنل اپراتور را نیز نشان دهد.</Note>
            </Section>
            <Section id="navigation" title="آشنایی با بخش‌های برنامه">
              <p>در رایانه بخش‌های کتابخانه، فرازها و طراحی کنار هم قرار دارند. در موبایل از نوار پایین میان <strong>پخش زنده، کتابخانه و صف، مدیا، و طراحی و پیش‌نمایش</strong> جابه‌جا شوید.</p>
              <ul className="list-disc space-y-1 pr-5"><li>دکمه‌های بالای صفحه حالت پخش زنده، مدیا، انتظار و صفحه سیاه را تغییر می‌دهند.</li><li>پیش‌نمایش و تصویر خروجی را پیش از مراسم بررسی کنید؛ حالت سیاه برای قطع موقت تصویر است.</li><li>در مرورگرهای پشتیبانی‌شده، آیکن خورشید می‌تواند به روشن ماندن نمایشگر کمک کند؛ وضعیت باتری و تنظیمات دستگاه را نیز بررسی کنید.</li></ul>
            </Section>
            <Section id="prayers" title="انتخاب، ساخت و اجرای دعا">
              <ol className="list-decimal space-y-1.5 pr-5"><li>در «کتابخانه و صف»، عنوان یا متن را جست‌وجو کنید، دسته را انتخاب کنید و روی دعای مورد نظر بزنید.</li><li>در «پخش زنده» روی یک فراز بزنید یا با دکمه‌های قبلی و بعدی حرکت کنید. امکان جست‌وجو و پرش به شماره فراز نیز وجود دارد.</li><li>با «متن جدید» یک دعای سفارشی بسازید؛ عنوان و حداقل یک فراز را وارد کنید. در ورود سریع، هر خط یک فراز است. می‌توانید ترجمه و یادداشت هم اضافه کنید.</li><li>آیکن دو مربع کنار دعای آماده، یک نسخه سفارشی قابل ویرایش می‌سازد؛ مداد نسخه سفارشی را ویرایش و سطل زباله آن را حذف می‌کند. متن اصلی با ویرایش کپی تغییر نمی‌کند.</li></ol>
            </Section>
            <Section id="queue" title="آماده‌سازی صف مراسم">
              <ol className="list-decimal space-y-1.5 pr-5"><li>در کتابخانه، آیکن فهرست و علامت + کنار دعا، کل دعا را از فراز اول به صف اضافه می‌کند. در پخش زنده نیز «کل دعا به صف» و، پس از فراز اول، «از فراز N» در دسترس است.</li><li>در تب «صف»، با دکمه پخش هر مورد را فعال کنید؛ از پیکان‌ها برای تغییر ترتیب و از سطل زباله برای حذف از صف استفاده کنید. فایل مدیا را هم می‌توان از کتابخانه مدیا به صف افزود.</li><li>برای ادامه به مورد بعدی، «اجرای برنامه بعدی در صف» را بزنید. پخش خودکار فرازها به‌تنهایی صف را به مورد بعدی منتقل نمی‌کند.</li></ol>
            </Section>
            <Section id="quiz" title="مسابقه جشن علوی">
              <p>از آیکن علامت سؤال در هدر، کنترل مسابقه را باز کنید. با «شروع مسابقه روی پرده»، سؤال اول و چهار گزینه نمایش داده می‌شود؛ پاسخ درست فقط در پنجره اپراتور مشخص است.</p>
              <p>با «نمایش پاسخ» پاسخ و توضیح روی پرده ظاهر می‌شود. با «سؤال بعد» یا «سؤال قبل» جابه‌جا شوید؛ پاسخ سؤال جدید تا انتخاب نمایش پاسخ پنهان است. بستن پنجره کنترل، نمایش مسابقه را پایان نمی‌دهد. برای خروج از «پایان و بازگشت به دعا» استفاده کنید.</p>
              <p>در «طراحی و پیش‌نمایش ← پروفایل» می‌توانید پروفایل‌های آماده مناسبت‌ها و جشن ولادت را اعمال کنید؛ تم «جشن علوی» نیز جداگانه در فهرست تم‌ها موجود است.</p>
            </Section>
            <Section id="design" title="طراحی، فونت و پخش خودکار">
              <p>در «طراحی و پیش‌نمایش» و تب‌های زیرنویس، فونت، رسانه و پروفایل می‌توانید متن زیرنویس و انتظار، قلم و اندازه متن، رنگ، انیمیشن، تصویر پس‌زمینه، لوگو و حاشیه امن پرده را تنظیم کنید. پیش‌نمایش خروجی و گزینه پیش‌نمایش اسلاید بعدی را بررسی کنید.</p>
              <p>برای ظاهر اختصاصی یک فراز، در فهرست فرازها روی آیکن <strong>طراحی اسلاید</strong> بزنید. تصویر و تنظیمات انتخاب‌شده برای آن فراز به‌کار می‌روند. «بازنشانی ظاهر فراز» تنظیمات ظاهری اختصاصی را حذف می‌کند.</p>
              <p>در تب «پروفایل»، پخش خودکار را روشن و فاصله زمانی را تنظیم کنید. در پایان دعا، بسته به تنظیم تکرار، پخش متوقف یا از اول همان دعا تکرار می‌شود. برای ذخیره و بازیابی مجموعه‌ای از تنظیمات ظاهر می‌توانید پروفایل مراسم بسازید.</p>
            </Section>
            <Section id="standby" title="صفحه انتظار و صفحه سیاه">
              <p>با آیکن انتظار در هدر، صفحه انتظار را فعال یا از آن خارج کنید. در «طراحی و پیش‌نمایش ← زیرنویس» متن، ساعت، شمارش معکوس و چیدمان انتظار و همچنین عکس، ویدئو یا صوت انتظار را تنظیم کنید.</p>
              <p>صوت و ویدئوی انتخاب‌شده با فعال‌شدن انتظار پخش می‌شوند و اپراتور می‌تواند آنها را مکث یا پخش کند. برای شنیدن صدای ویدئو گزینه <strong>«با صدای ویدئو»</strong> را فعال کنید. از آیکن صفحه سیاه برای سیاه‌کردن موقت خروجی استفاده کنید.</p>
            </Section>
            <Section id="media" title="مدیا و پس‌زمینه صوتی و ویدئویی">
              <ol className="list-decimal space-y-1.5 pr-5"><li>در بخش «مدیا» با «افزودن فایل»، عکس، صوت یا ویدئو را در کتابخانه رسانه ذخیره کنید؛ از همان‌جا می‌توانید رسانه را پخش، تنظیم یا به صف اضافه کنید.</li><li>برای پس‌زمینه کل دعا، در بالای بخش پخش زنده «صوت و ویدئوی پس‌زمینه کل دعا» را باز و فایل‌های موجود در مدیا را انتخاب کنید.</li><li>برای رسانه اختصاصی یک فراز، «طراحی اسلاید» همان فراز را باز کنید. انتخاب اختصاصی بر تنظیم همان نوع رسانه در کل دعا اولویت دارد؛ اگر صوت فراز انتخاب شود، صوت کل دعا موقتاً مکث می‌کند. هنگام انتخاب صوت، صدای ویدئو قطع است.</li><li>برای مکث یا ادامه رسانه‌های دعا از دکمه مربوط در تنظیمات رسانه استفاده کنید. تکرار، بلندی صدا و نحوه نمایش رسانه را در تنظیمات فایل مدیا بررسی کنید.</li></ol>
              <Note>اگر چند فراز در یک اسلاید نمایش داده شوند، تنظیم اختصاصی فراز اول آن اسلاید ملاک است. با حذف فایل از کتابخانه مدیا، دیگر نمی‌توان از آن به عنوان پس‌زمینه استفاده کرد.</Note>
            </Section>
            <Section id="backup" title="پشتیبان‌گیری، نصب و استفاده آفلاین">
              <p>در کتابخانه، «بکاپ سفارشی‌ها» فایل JSON دعاهای سفارشی و «خروجی کامل کل کتابخانه» فایل JSON متن دعاها را می‌سازد. برای بازگردانی از «ورود JSON» استفاده کنید.</p>
              <Note>این خروجی‌ها نسخه پشتیبان کامل برنامه نیستند: فایل‌های صوتی، ویدئویی و تصاویر، تنظیمات ظاهر، صف و پروفایل‌ها در آنها ذخیره نمی‌شوند. فایل‌های اصلی رسانه را جداگانه نگه دارید. پاک‌کردن داده مرورگر یا تغییر مرورگر/دستگاه ممکن است داده‌های محلی را از دسترس خارج کند.</Note>
              <p>برای نصب، در صورت نمایش دکمه نصب از آن استفاده کنید؛ در Safari آیفون می‌توانید از Share و سپس Add to Home Screen استفاده کنید. پیش از مراسم یک‌بار برنامه را آنلاین باز کنید، اجازه دهید بارگذاری و به‌روزرسانی کامل شود و سپس حالت آفلاین، دعاهای مورد نیاز و فایل‌های ذخیره‌شده را روی همان دستگاه آزمایش کنید.</p>
            </Section>
            <Section id="ceremony-tools" title="ابزار مراسم">
              <p>از دکمه «ابزار مراسم» در بالای صفحه می‌توانید در متن دعاها جست‌وجو کنید و فرازها را در همین مرورگر نشان بگذارید. برای جست‌وجوی همه متن‌ها، دکمه بارگذاری را بزنید؛ دکمه «نمایش روی خروجی زنده» خروجی را تغییر می‌دهد.</p>
              <p>در تب تمرین، متن موارد صف جدا از خروجی زنده مرور می‌شود؛ این بخش شبیه‌سازی طراحی یا پخش رسانه نیست و پخش خودکار زنده را متوقف نمی‌کند. بررسی پیش از مراسم جای آزمودن تصویر و صدای سالن را نمی‌گیرد. قالب‌ها به انتهای صف موجود اضافه می‌شوند.</p>
            </Section>
            <Section id="shortcuts" title="میانبرهای صفحه‌کلید">
              <div className="overflow-x-auto rounded-xl border border-slate-800"><table className="w-full min-w-72 text-right text-xs"><caption className="sr-only">میانبرهای صفحه‌کلید اپراتور</caption><thead className="bg-slate-800 text-slate-100"><tr><th className="p-3">کلید</th><th className="p-3">عملکرد</th></tr></thead><tbody className="divide-y divide-slate-800">{[
                ['→ / ↓ / Page Down / Space', 'فراز بعدی'], ['← / ↑ / Page Up', 'فراز قبلی'], ['B', 'صفحه سیاه'], ['L', 'صفحه انتظار'], ['T', 'نمایش یا پنهان‌کردن ترجمه'], ['M', 'مدیای سریع'], ['+ / −', 'تغییر اندازه فونت'], ['1 / 2 / 3', 'تعداد فراز در هر اسلاید'], ['/', 'جست‌وجوی فراز'],
              ].map(([key, action]) => <tr key={key}><td className="p-3 font-mono text-amber-300" dir="ltr">{key}</td><td className="p-3">{action}</td></tr>)}</tbody></table></div>
            </Section>
            <Section id="troubleshooting" title="رفع مشکلات رایج">
              <ul className="list-disc space-y-2 pr-5"><li><strong>تصویری روی پرده نیست:</strong> ورودی پروژکتور، کابل یا اتصال بی‌سیم، تنظیمات نمایشگر و محل پنجره خروجی را بررسی کنید؛ اجازه پنجره بازشو را بدهید.</li><li><strong>تصویر به‌روز نمی‌شود:</strong> اپراتور و خروجی را در همان مرورگر و دستگاه باز کنید و وضعیت اتصال را ببینید؛ در صورت نیاز خروجی را دوباره باز کنید.</li><li><strong>صدا شنیده نمی‌شود:</strong> صدای دستگاه و بلندگو، تنظیم بی‌صدا و بلندی فایل را بررسی کنید. در موبایل، اگر پیام اجازه پخش در صفحه پروژکتور ظاهر شد، روی آن بزنید. صدای صوت انتخابی بر صدای ویدئو اولویت دارد.</li><li><strong>خطای ذخیره‌سازی:</strong> فضای مرورگر و دستگاه و دسترسی ذخیره‌سازی را بررسی کنید؛ فایل را ابتدا روی دستگاه ذخیره و دوباره انتخاب کنید. پیش از حذف داده‌ها، از دعاها پشتیبان بگیرید.</li><li><strong>نمایش بریده است:</strong> در تنظیمات رسانه، حاشیه امن را افزایش دهید و نحوه پوشش تصویر را تغییر دهید.</li></ul>
            </Section>
          </div>
        </main>
      </div>
    </dialog>
  )
}

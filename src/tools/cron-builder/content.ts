import type { ToolDetails } from '../types.ts'

// Arabic copy adapted from the original site; have a native speaker review before launch.
export const details: ToolDetails = {
  en: {
    steps: [
      'Pick a common schedule, or type or paste your own cron expression.',
      'Fine-tune it with the five field editors: minute, hour, day of month, month and day of week.',
      'Read the plain-language description (in English and Arabic) and fix any error it reports.',
      'Check the list of next run times, in your own time zone or in UTC, then copy the expression.',
    ],
    limits: [
      'Supports standard five-field cron (Vixie cron, crontab, most CI and cloud schedulers): numbers, *, ranges (1-5), lists (1,15), steps (*/10, 0-30/5), month and weekday names (JAN, MON), and 7 as Sunday.',
      'Shortcuts @yearly, @annually, @monthly, @weekly, @daily, @midnight and @hourly are expanded. @reboot is not a schedule and is rejected.',
      'Six-field expressions with seconds (Quartz, Spring) and the Quartz symbols L, W, # and ? are not supported and are rejected with an explanation.',
      'Shows up to 20 upcoming runs, looking at most four years ahead. Expressions are limited to 200 characters.',
      'Time zones are only your browser’s local zone or UTC; daylight-saving changes in your zone are applied as your browser reports them.',
    ],
    examples: [
      '*/15 9-17 * * 1-5 runs every 15 minutes during hours 9 to 17, Monday to Friday.',
      '0 3 * * * runs every day at 03:00, a common time for backups.',
      '0 0 1 * 1 runs on the 1st of every month AND on every Monday, because cron joins the two day fields with OR.',
    ],
    faq: [
      {
        q: 'What do the five fields mean?',
        a: 'In order: minute (0–59), hour (0–23), day of month (1–31), month (1–12) and day of week (0–6, Sunday is 0 or 7). For example, 30 8 * * 1 means 08:30 every Monday.',
      },
      {
        q: 'Why does my job run on unexpected days?',
        a: 'When both the day-of-month and day-of-week fields are restricted, cron runs when either one matches, not only when both do. The tool points this out and the run list makes it visible.',
      },
      {
        q: 'Does cron use UTC or local time?',
        a: 'A cron daemon on a server uses that machine’s time zone; many cloud schedulers use UTC by default. Switch between your time and UTC here to see the difference.',
      },
      {
        q: 'Why was my six-field expression rejected?',
        a: 'A sixth field is a seconds field used by Quartz and Spring, which standard cron does not have. Remove the first field, or use your scheduler’s own documentation for that syntax.',
      },
    ],
  },
  ar: {
    steps: [
      'اختر جدولًا شائعًا، أو اكتب تعبير cron خاصًا بك أو الصقه.',
      'عدّله عبر محرّرات الحقول الخمسة: الدقيقة، الساعة، يوم الشهر، الشهر، يوم الأسبوع.',
      'اقرأ الشرح بلغة واضحة (بالعربية والإنجليزية) وصحّح أي خطأ يظهر.',
      'راجع قائمة مواعيد التشغيل القادمة بتوقيتك أو بتوقيت UTC، ثم انسخ التعبير.',
    ],
    limits: [
      'يدعم cron القياسي بخمسة حقول (Vixie cron وcrontab ومعظم أنظمة CI والمجدولات السحابية): الأرقام، و*، والنطاقات (1-5)، والقوائم (1,15)، والخطوات (*/10 و0-30/5)، وأسماء الأشهر والأيام (JAN وMON)، والرقم 7 للأحد.',
      'تُوسَّع الاختصارات ‎@yearly‎ و‎@annually‎ و‎@monthly‎ و‎@weekly‎ و‎@daily‎ و‎@midnight‎ و‎@hourly‎. أما ‎@reboot‎ فليس جدولة زمنية ويُرفض.',
      'لا تُدعم التعبيرات ذات الحقول الستة التي تتضمن الثواني (Quartz وSpring) ولا رموز Quartz مثل L وW و# و?، وتُرفض مع شرح السبب.',
      'تُعرض حتى 20 مرة تشغيل قادمة، والبحث يمتد أربع سنوات كحد أقصى. أقصى طول للتعبير 200 حرف.',
      'المناطق الزمنية المتاحة هي منطقة متصفحك المحلية أو UTC فقط، ويُطبَّق التوقيت الصيفي كما يحدده متصفحك.',
    ],
    examples: [
      'التعبير ‎*/15 9-17 * * 1-5‎ يعمل كل 15 دقيقة خلال الساعات من 9 إلى 17، من الاثنين إلى الجمعة.',
      'التعبير ‎0 3 * * *‎ يعمل يوميًا الساعة 03:00، وهو وقت شائع للنسخ الاحتياطي.',
      'التعبير ‎0 0 1 * 1‎ يعمل في أول كل شهر وفي كل يوم اثنين أيضًا، لأن cron يربط حقلي اليوم بـ«أو».',
    ],
    faq: [
      {
        q: 'ماذا تعني الحقول الخمسة؟',
        a: 'بالترتيب: الدقيقة (0–59)، الساعة (0–23)، يوم الشهر (1–31)، الشهر (1–12)، يوم الأسبوع (0–6، والأحد هو 0 أو 7). مثلًا ‎30 8 * * 1‎ تعني الساعة 08:30 كل يوم اثنين.',
      },
      {
        q: 'لماذا تعمل مهمتي في أيام غير متوقعة؟',
        a: 'حين يكون حقلا يوم الشهر ويوم الأسبوع مقيّدين معًا، يعمل cron إذا تطابق أحدهما لا كلاهما. تنبّهك الأداة إلى ذلك، وتُظهره قائمة المواعيد بوضوح.',
      },
      {
        q: 'هل يستخدم cron توقيت UTC أم التوقيت المحلي؟',
        a: 'خدمة cron على الخادم تستخدم المنطقة الزمنية للجهاز، وكثير من المجدولات السحابية تستخدم UTC افتراضيًا. بدّل هنا بين توقيتك وUTC لترى الفرق.',
      },
      {
        q: 'لماذا رُفض تعبيري المكوّن من ستة حقول؟',
        a: 'الحقل السادس حقل ثوانٍ تستخدمه Quartz وSpring، ولا يوجد في cron القياسي. احذف الحقل الأول، أو راجع توثيق المجدول الذي تستخدمه لهذه الصيغة.',
      },
    ],
  },
}

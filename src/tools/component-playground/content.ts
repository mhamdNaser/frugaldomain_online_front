import type { ToolDetails } from '../types.ts'

// Arabic copy written for this project; have a native speaker review before launch.
export const details: ToolDetails = {
  en: {
    steps: [
      'Edit the sample, paste your own HTML, or open an .html file from your device.',
      'Watch the preview update a moment after you stop typing.',
      'Switch the width to mobile, tablet or desktop, the direction to LTR or RTL, and the theme to light or dark.',
      'Copy the result or download it as a .html file.',
      'To start from a ready-made template, open one in the component library and choose “Open in playground”.',
    ],
    limits: [
      'One HTML document of up to 500 KB is previewed; files you open can be up to 500 KB.',
      'The preview has no network access: external stylesheets, fonts, images and scripts do not load. Inline CSS, inline scripts and data: images work.',
      'The theme switch sets data-theme="light" or "dark" on the html element and the frame’s colour scheme; your CSS decides what changes.',
      'Forms, pop-ups and navigation inside the preview are blocked by the sandbox.',
    ],
    examples: [
      'Check that a card layout mirrors correctly in Arabic before adding it to your app.',
      'Tweak a dashboard template from the component library and download your version.',
      'Test a responsive navigation bar at phone and tablet width without resizing the browser.',
    ],
    faq: [
      {
        q: 'Is it safe to paste HTML from somewhere else?',
        a: 'The preview runs in a sandboxed frame with its own opaque origin and no network access. Its scripts run, but they cannot read this page, its storage or your cookies, and cannot send data anywhere.',
      },
      {
        q: 'Is my code uploaded or saved?',
        a: 'No. Everything stays in this browser tab. Nothing is stored, so download or copy your work before you close the page.',
      },
      {
        q: 'Why does my external CSS framework or font not load?',
        a: 'The sandbox blocks every network request, so links to CDNs are ignored. Paste the CSS into a style element instead, which is also how the library templates are built.',
      },
    ],
  },
  ar: {
    steps: [
      'عدّل المثال، أو الصق كود HTML الخاص بك، أو افتح ملف HTML من جهازك.',
      'تتحدّث المعاينة بعد لحظة من توقفك عن الكتابة.',
      'بدّل العرض بين الهاتف والجهاز اللوحي وسطح المكتب، والاتجاه بين LTR وRTL، والسمة بين الفاتح والداكن.',
      'انسخ النتيجة أو نزّلها ملفًا بصيغة HTML.',
      'لتبدأ من قالب جاهز، افتح واحدًا في مكتبة المكوّنات واضغط «افتحه في الملعب».',
    ],
    limits: [
      'تُعرض وثيقة HTML واحدة حتى 500 كيلوبايت، والملفات التي تفتحها حتى 500 كيلوبايت.',
      'لا تصل المعاينة إلى الشبكة: لا تُحمّل ملفات الأنماط والخطوط والصور والسكربتات الخارجية. أما CSS والسكربتات المضمّنة وصور data: فتعمل.',
      'يضبط مبدّل السمة data-theme="light" أو "dark" على عنصر html ونظام ألوان الإطار؛ وأنماطك هي التي تقرّر ما يتغيّر.',
      'يمنع الصندوق المعزول النماذج والنوافذ المنبثقة والتنقّل داخل المعاينة.',
    ],
    examples: [
      'تحقّق من أن تخطيط البطاقات ينعكس صحيحًا بالعربية قبل إضافته إلى تطبيقك.',
      'عدّل قالب لوحة من مكتبة المكوّنات ونزّل نسختك.',
      'اختبر شريط تنقّل متجاوبًا بعرض الهاتف والجهاز اللوحي دون تغيير حجم المتصفح.',
    ],
    faq: [
      {
        q: 'هل من الآمن لصق HTML من مصدر آخر؟',
        a: 'تعمل المعاينة في إطار معزول له أصل مستقل وبلا وصول إلى الشبكة. تعمل سكربتاته، لكنها لا تستطيع قراءة هذه الصفحة ولا تخزينها ولا ملفات تعريف الارتباط لديك، ولا إرسال أي بيانات.',
      },
      {
        q: 'هل يُرفع الكود أو يُحفظ؟',
        a: 'لا. يبقى كل شيء في تبويب المتصفح هذا ولا يُحفظ، فانسخ عملك أو نزّله قبل إغلاق الصفحة.',
      },
      {
        q: 'لماذا لا يُحمّل إطار CSS أو الخط الخارجي؟',
        a: 'يحظر الصندوق المعزول كل طلبات الشبكة، فتُتجاهل الروابط إلى شبكات CDN. الصق CSS داخل عنصر style بدلًا من ذلك، وهكذا بُنيت قوالب المكتبة أيضًا.',
      },
    ],
  },
}

import type { ToolDetails } from '../types.ts'

// Arabic copy written for this project; have a native speaker review before launch.
export const details: ToolDetails = {
  en: {
    steps: [
      'Search by name or keyword, or pick a category: tables, forms, dashboards or UI elements.',
      'Select a component to open its live preview.',
      'Switch the width to mobile, tablet or desktop, and the direction to LTR or RTL, to see how it adapts.',
      'Open “View code” to read and copy the HTML, or download it as a .html file.',
      'Choose “Open in playground” to edit the template and watch your changes live.',
    ],
    limits: [
      '216 templates in four categories, each a single HTML file of about 6 to 28 KB with inline CSS and JavaScript.',
      'Templates load no fonts, images or scripts from other sites; icons and charts are inline SVG.',
      'Every template mirrors for right-to-left text. Most follow the light or dark theme; 12 are designed for a dark background only.',
      'Previews run in a sandbox without network access, so template scripts cannot reach this page or your data.',
    ],
    examples: [
      'Drop a ready-made users table with live search into an admin panel prototype.',
      'Check how a pricing or checkout form looks in Arabic before you build it in your framework.',
      'Start a KPI dashboard from a template and restyle it by changing the colour variables at the top of the file.',
    ],
    faq: [
      {
        q: 'Can I use these templates in commercial projects?',
        a: 'Yes. Copy, change and ship them in personal or commercial work. No attribution or account is needed.',
      },
      {
        q: 'Do the templates need a framework or a build step?',
        a: 'No. Each one is plain HTML, CSS and a little vanilla JavaScript in one file. Open it in a browser or paste the parts you need into React, Vue, Laravel or any other stack.',
      },
      {
        q: 'How do I switch a template to Arabic or right-to-left?',
        a: 'Set dir="rtl" on the html element, or open the file with ?dir=rtl in the address. The styles use logical properties, so the layout mirrors on its own.',
      },
    ],
  },
  ar: {
    steps: [
      'ابحث بالاسم أو بكلمة مفتاحية، أو اختر فئة: جداول أو نماذج أو لوحات أو عناصر واجهة.',
      'اختر مكوّنًا لتفتح معاينته الحيّة.',
      'بدّل العرض بين الهاتف والجهاز اللوحي وسطح المكتب، والاتجاه بين LTR وRTL، لترى كيف يتكيّف.',
      'افتح «اعرض الكود» لقراءة كود HTML ونسخه، أو نزّله ملفًا بصيغة HTML.',
      'اختر «افتحه في الملعب» لتعديل القالب ومشاهدة تغييراتك مباشرة.',
    ],
    limits: [
      '216 قالبًا في أربع فئات، كل منها ملف HTML واحد بحجم 6 إلى 28 كيلوبايت تقريبًا مع CSS وJavaScript مضمّنين.',
      'لا تحمّل القوالب أي خطوط أو صور أو سكربتات من مواقع أخرى؛ الأيقونات والرسوم البيانية بصيغة SVG مضمّنة.',
      'كل قالب ينعكس تلقائيًا للنصوص من اليمين إلى اليسار. ومعظمها يتبع السمة الفاتحة أو الداكنة، و12 منها مصمّمة لخلفية داكنة فقط.',
      'تعمل المعاينات في صندوق معزول بلا وصول إلى الشبكة، فلا تستطيع سكربتات القوالب الوصول إلى هذه الصفحة أو بياناتك.',
    ],
    examples: [
      'أضف جدول مستخدمين جاهزًا مع بحث فوري إلى نموذج أولي للوحة إدارة.',
      'تحقّق من شكل نموذج الأسعار أو الدفع بالعربية قبل أن تبنيه في إطار العمل الذي تستخدمه.',
      'ابدأ لوحة مؤشرات أداء من قالب، وغيّر مظهرها بتعديل متغيرات الألوان في أعلى الملف.',
    ],
    faq: [
      {
        q: 'هل يمكنني استخدام هذه القوالب في مشاريع تجارية؟',
        a: 'نعم. انسخها وعدّلها وانشرها في أعمالك الشخصية أو التجارية، دون نسب أو حساب.',
      },
      {
        q: 'هل تحتاج القوالب إلى إطار عمل أو خطوة بناء؟',
        a: 'لا. كل قالب HTML وCSS وقليل من JavaScript العادي في ملف واحد. افتحه في المتصفح أو الصق الأجزاء التي تحتاجها في React أو Vue أو Laravel أو أي بيئة أخرى.',
      },
      {
        q: 'كيف أحوّل القالب إلى العربية أو إلى اتجاه من اليمين إلى اليسار؟',
        a: 'ضع dir="rtl" على عنصر html، أو افتح الملف مع ?dir=rtl في العنوان. الأنماط مكتوبة بخصائص منطقية، فينعكس التخطيط تلقائيًا.',
      },
    ],
  },
}

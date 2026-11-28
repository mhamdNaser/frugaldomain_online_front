import type { ToolDetails } from '../types.ts'

// Arabic copy adapted from the previous site; have a native speaker review before launch.
export const details: ToolDetails = {
  en: {
    steps: [
      'Paste SVG markup into the box, or open an .svg file from your device.',
      'Choose how many decimal places to keep and any extra cleanup, such as removing unused ids or the fixed width and height.',
      'Check the preview against a transparent, light or dark background, and compare the original and optimised sizes.',
      'Pick an output format, such as optimised SVG, React, Vue, Flutter, Android XML, data URI or CSS, then copy or download it.',
      'To get a bitmap, enter a width and download the drawing as a PNG.',
    ],
    limits: [
      'Input up to 5 MB of SVG markup. Files that declare XML entities (<!ENTITY>) are refused.',
      'Scripts, event handler attributes (onload, onclick…), <foreignObject>, link-rewriting animations and javascript: links are always removed from every output.',
      'The optimiser does not merge paths, flatten transforms or remove ids that something references, because those can change how the drawing looks.',
      'PNG export: 16 to 4096 pixels wide; the height follows the drawing’s proportions. External images referenced by the SVG are not loaded.',
      'Android VectorDrawable cannot hold text, images, masks, filters or gradients without extra markup. These are skipped and listed as warnings.',
    ],
    examples: [
      'An icon exported from Inkscape or Illustrator with comments, metadata and editor attributes usually shrinks by 30 to 60 percent.',
      'Paste a logo, choose “React (TSX)”, and get a typed component that accepts size and colour props.',
      'Turn a small icon into a CSS background data URI to inline it in a stylesheet without an extra request.',
    ],
    faq: [
      {
        q: 'Is my SVG uploaded anywhere?',
        a: 'No. The file is parsed and converted inside your browser and is never sent to a server.',
      },
      {
        q: 'Is it safe to open an SVG from someone else?',
        a: 'The tool never inserts your SVG into the page. The preview is drawn as an image, where scripts do not run, and scripts, event handlers and javascript: links are removed from everything you copy or download.',
      },
      {
        q: 'Why does it not merge paths or flatten transforms?',
        a: 'Those changes save bytes but can alter how the drawing renders or break a reference. The optimiser stops before anything that risks changing the result.',
      },
      {
        q: 'How do I convert an SVG into a React component?',
        a: 'Choose “React (JSX)” or “React (TSX)”. Attributes are renamed to their JSX form, class becomes className, and {...props} is passed to the root so you can set size and colour where you use it.',
      },
    ],
  },
  ar: {
    steps: [
      'الصق كود SVG في المربّع، أو افتح ملف ‎.svg من جهازك.',
      'اختر عدد المنازل العشرية التي تريد إبقاءها وأي تنظيف إضافي، مثل إزالة المعرّفات غير المستخدمة أو العرض والارتفاع الثابتين.',
      'راجع المعاينة على خلفية شفافة أو فاتحة أو داكنة، وقارن الحجم الأصلي بالحجم بعد التحسين.',
      'اختر صيغة المخرجات، مثل SVG محسَّن أو React أو Vue أو Flutter أو Android XML أو data URI أو CSS، ثم انسخها أو نزّلها.',
      'للحصول على صورة نقطية، أدخل العرض ونزّل الرسمة بصيغة PNG.',
    ],
    limits: [
      'حجم الإدخال حتى 5 ميغابايت من كود SVG. تُرفض الملفات التي تعرّف كيانات XML ‏(<!ENTITY>).',
      'تُزال دائمًا من كل المخرجات السكربتات وسمات معالجات الأحداث (onload وonclick…) والعنصر <foreignObject> والحركات التي تغيّر الروابط وروابط javascript:‎.',
      'لا يدمج المحسِّن المسارات، ولا يسطّح التحويلات، ولا يحذف معرّفات يُشار إليها، لأن ذلك قد يغيّر شكل الرسمة.',
      'تصدير PNG: بعرض من 16 إلى 4096 بكسل، ويتبع الارتفاع نسب الرسمة. لا تُحمَّل الصور الخارجية التي يشير إليها ملف SVG.',
      'لا يستطيع VectorDrawable في Android حمل النصوص والصور والأقنعة والمرشّحات والتدرّجات دون كود إضافي، لذلك تُتخطّى وتظهر كتحذيرات.',
    ],
    examples: [
      'أيقونة مصدَّرة من Inkscape أو Illustrator فيها تعليقات وبيانات وصفية وسمات محرّر تصغر عادةً بنسبة 30 إلى 60 بالمئة.',
      'الصق شعارًا واختر «React (TSX)» لتحصل على مكوّن بأنواع TypeScript يقبل خصائص الحجم واللون.',
      'حوّل أيقونة صغيرة إلى data URI لخلفية CSS لتضمينها في ملف الأنماط دون طلب إضافي.',
    ],
    faq: [
      {
        q: 'هل يُرفع ملف SVG إلى أي مكان؟',
        a: 'لا. يُحلَّل الملف ويُحوَّل داخل متصفحك، ولا يُرسل إلى أي خادم.',
      },
      {
        q: 'هل فتح ملف SVG من شخص آخر آمن؟',
        a: 'لا تُدرج الأداة ملفك في الصفحة أبدًا. تُعرض المعاينة كصورة لا تعمل فيها السكربتات، وتُزال السكربتات ومعالجات الأحداث وروابط javascript:‎ من كل ما تنسخه أو تنزّله.',
      },
      {
        q: 'لماذا لا تدمج الأداة المسارات أو تسطّح التحويلات؟',
        a: 'هذه التغييرات توفّر بعض البايتات لكنها قد تغيّر طريقة عرض الرسمة أو تكسر مرجعًا قائمًا، لذا يتوقف المحسِّن قبل كل ما قد يغيّر النتيجة.',
      },
      {
        q: 'كيف أحوّل ملف SVG إلى مكوّن React؟',
        a: 'اختر «React (JSX)» أو «React (TSX)». تُعاد تسمية السمات إلى صيغتها في JSX، وتصبح class هي className، وتُمرَّر {...props} إلى العنصر الجذر لتضبط الحجم واللون حيث تستخدمه.',
      },
    ],
  },
}

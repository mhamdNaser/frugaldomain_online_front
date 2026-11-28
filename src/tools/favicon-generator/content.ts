import type { ToolDetails } from '../types.ts'

// Arabic copy adapted from the previous site; have a native speaker review before launch.
export const details: ToolDetails = {
  en: {
    steps: [
      'Choose a logo (PNG, JPEG, WebP or SVG), or switch to “Text or emoji” and type a letter or an emoji.',
      'Pick a background, then adjust the padding and corner rounding while the previews update.',
      'Optionally open the manifest settings to set your app name, short name and theme colour.',
      'Select “Download all as .zip”, or download any single icon on its own.',
      'Unzip the files into the root of your site and paste the link tags into the <head> of your pages.',
    ],
    limits: [
      'Raster images up to 25 MB and 40 megapixels; the file content is checked, not only its name. SVG files up to 5 MB.',
      'SVG files are decoded as images, so scripts inside them never run and external images they reference are not loaded. An SVG needs a width and height or a viewBox.',
      'favicon.ico contains 16, 32 and 48 pixel PNG images. The .zip is not compressed, because PNG data is already compressed.',
      'The apple-touch-icon and the maskable icon always get a solid background, and the maskable icon keeps at least 20% padding.',
      'Text icons use your device’s system fonts, so emoji look slightly different on Windows, macOS and Android.',
    ],
    examples: [
      'A square SVG logo produces eight icons, a web manifest, the HTML snippet and a README in one favicons.zip.',
      'Type 🚀 on a dark background with 15% padding to get a quick favicon for a side project.',
    ],
    faq: [
      {
        q: 'Is my logo uploaded?',
        a: 'No. Every icon is drawn on a canvas in your browser and the .zip is built on your device.',
      },
      {
        q: 'Why is the iOS icon filled when I chose transparent?',
        a: 'iOS shows a transparent home-screen icon on black, so dark artwork disappears. The apple-touch-icon is therefore always filled, with white when you chose a transparent background.',
      },
      {
        q: 'What is a maskable icon?',
        a: 'Android crops app icons to the shape the launcher uses, such as a circle or a rounded square. A maskable icon keeps the artwork inside a safe zone so nothing important is cut off.',
      },
      {
        q: 'Do I still need favicon.ico?',
        a: 'Yes. Some browsers, bookmark tools and feed readers request /favicon.ico directly and ignore the link tags.',
      },
    ],
  },
  ar: {
    steps: [
      'اختر شعارًا (PNG أو JPEG أو WebP أو SVG)، أو انتقل إلى «نص أو رمز تعبيري» واكتب حرفًا أو رمزًا.',
      'اختر خلفية، ثم اضبط الحشو وتدوير الزوايا بينما تتحدّث المعاينات.',
      'يمكنك فتح إعدادات manifest لتحديد اسم التطبيق والاسم المختصر ولون السمة.',
      'اضغط «نزّل الكل بملف ‎.zip»، أو نزّل أي أيقونة وحدها.',
      'فكّ ضغط الملفات في جذر موقعك، والصق وسوم link في <head> صفحاتك.',
    ],
    limits: [
      'الصور النقطية حتى 25 ميغابايت و40 ميغابكسل، ويُفحص محتوى الملف لا اسمه فقط. ملفات SVG حتى 5 ميغابايت.',
      'تُفك ملفات SVG كصور، فلا تعمل السكربتات بداخلها ولا تُحمَّل الصور الخارجية التي تشير إليها. يحتاج ملف SVG إلى عرض وارتفاع أو إلى viewBox.',
      'يحتوي favicon.ico على صور PNG بمقاس 16 و32 و48 بكسل. ملف ‎.zip غير مضغوط لأن بيانات PNG مضغوطة أصلًا.',
      'تحصل أيقونة apple-touch-icon والأيقونة القابلة للقص دائمًا على خلفية مصمتة، وتحتفظ الأيقونة القابلة للقص بحشو لا يقل عن 20%.',
      'أيقونات النص تستخدم خطوط نظام جهازك، لذا تبدو الرموز التعبيرية مختلفة قليلًا بين Windows وmacOS وAndroid.',
    ],
    examples: [
      'شعار SVG مربّع ينتج ثماني أيقونات وملف manifest ومقتطف HTML وملف README داخل favicons.zip واحد.',
      'اكتب 🚀 على خلفية داكنة مع حشو 15% لتحصل بسرعة على أيقونة لمشروع جانبي.',
    ],
    faq: [
      {
        q: 'هل يُرفع شعاري؟',
        a: 'لا. تُرسم كل أيقونة على لوحة canvas داخل متصفحك، ويُنشأ ملف ‎.zip على جهازك.',
      },
      {
        q: 'لماذا أيقونة iOS مملوءة رغم أنني اخترت الشفافية؟',
        a: 'يعرض iOS أيقونة الشاشة الرئيسية الشفافة فوق خلفية سوداء، فيختفي الشعار الداكن. لذلك تُملأ apple-touch-icon دائمًا، باللون الأبيض إذا اخترت خلفية شفافة.',
      },
      {
        q: 'ما الأيقونة القابلة للقص؟',
        a: 'يقصّ Android أيقونات التطبيقات إلى الشكل الذي تستخدمه واجهة التشغيل، كالدائرة أو المربّع المستدير. الأيقونة القابلة للقص تُبقي الرسمة داخل منطقة آمنة حتى لا يُقطع منها شيء مهم.',
      },
      {
        q: 'هل ما زلت أحتاج إلى favicon.ico؟',
        a: 'نعم. بعض المتصفحات وأدوات الإشارات المرجعية وقارئات الخلاصات تطلب ‎/favicon.ico مباشرة وتتجاهل وسوم link.',
      },
    ],
  },
}

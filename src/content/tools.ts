import type { Locale } from '../i18n.ts'

export const toolSlugs = ['image-compressor', 'qr-code-generator'] as const
export type ToolSlug = (typeof toolSlugs)[number]

export const isToolSlug = (value: string): value is ToolSlug =>
  (toolSlugs as readonly string[]).includes(value)

export interface ToolContent {
  /** Short name used in links and breadcrumbs. */
  name: string
  /** <title>, ≤ 60 characters. */
  title: string
  /** Meta description, 50–160 characters. */
  description: string
  h1: string
  intro: string
  steps: string[]
  limits: string[]
  examples: string[]
  faq: { q: string; a: string }[]
}

export const related: Record<ToolSlug, ToolSlug[]> = {
  'image-compressor': ['qr-code-generator'],
  'qr-code-generator': ['image-compressor'],
}

// Arabic copy written for this project; have a native speaker review before launch.
export const toolContent: Record<Locale, Record<ToolSlug, ToolContent>> = {
  en: {
    'image-compressor': {
      name: 'Image compressor',
      title: 'Compress JPEG, PNG & WebP Images Online — Free',
      description:
        'Reduce image file size in your browser. Compress JPEG, PNG and WebP photos with adjustable quality and resizing. No upload, no sign-up.',
      h1: 'Image compressor',
      intro:
        'Make photos and screenshots smaller so they load faster on websites and fit within email or form upload limits. The image is processed on your own device and never leaves it.',
      steps: [
        'Choose a JPEG, PNG or WebP image from your device.',
        'Pick the output format: WebP usually gives the smallest file; JPEG works everywhere.',
        'Adjust the quality. Around 75% is a good balance between size and visual quality.',
        'Optionally set a maximum width to shrink large photos, for example 1600 pixels for a web page.',
        'Select “Compress image”, compare the sizes, then download the result.',
      ],
      limits: [
        'Input: JPEG, PNG and WebP. The file content is checked, not only its name.',
        'Output: JPEG or WebP.',
        'Maximum file size: 25 MB. Maximum dimensions: 40 megapixels.',
        'Transparent areas become white when saving as JPEG, because JPEG has no transparency.',
        'Photo metadata (such as camera details and location) is not kept in the output.',
      ],
      examples: [
        'A 4.2 MB phone photo saved as WebP at 75% quality and 1600 px wide typically ends up a few hundred kilobytes.',
        'A large PNG screenshot converted to WebP is often several times smaller with no visible difference.',
      ],
      faq: [
        {
          q: 'Are my images uploaded anywhere?',
          a: 'No. Compression happens inside your browser using your device’s processor. The file is not sent to our server.',
        },
        {
          q: 'Why did my compressed image get bigger?',
          a: 'Images that are already heavily compressed can grow when re-encoded at high quality. Lower the quality or switch to WebP.',
        },
        {
          q: 'Which format should I choose?',
          a: 'WebP is supported by all current browsers and is usually smallest. Choose JPEG if the image must open in older software.',
        },
      ],
    },
    'qr-code-generator': {
      name: 'QR code generator',
      title: 'Free QR Code Generator — Text & Links, SVG or PNG',
      description:
        'Create a QR code for any link or text in your browser. Download it as a sharp SVG or a PNG image. Free, no sign-up, no tracking links.',
      h1: 'QR code generator',
      intro:
        'Turn a link, a Wi-Fi note, a phone number or any short text into a QR code that phones can scan. The code points straight to your content; there is no redirect through our servers.',
      steps: [
        'Type or paste the text or link you want to share.',
        'The QR code preview updates as you type.',
        'Download it as SVG for print and design work, or PNG for documents and chat apps.',
        'Scan it with your phone camera to check it before you print it.',
      ],
      limits: [
        'Up to 1,000 characters. Shorter text makes a simpler code that is easier to scan.',
        'Any language is supported, including Arabic and emoji.',
        'Codes are static: what you type is stored inside the code itself and cannot be changed later.',
        'Error correction level M (about 15% of the code can be damaged and still scan).',
      ],
      examples: [
        'A restaurant menu link printed on table cards.',
        'A link to an event registration page on a poster.',
        'A short message or contact number on a product label.',
      ],
      faq: [
        {
          q: 'Do these QR codes expire?',
          a: 'No. The content is encoded directly into the image, so the code works for as long as the link or text it contains is valid.',
        },
        {
          q: 'SVG or PNG — which should I download?',
          a: 'SVG scales to any size without blurring, which is best for printing. PNG is easier to paste into documents and messages.',
        },
        {
          q: 'Is my text sent to a server?',
          a: 'No. The code is generated in your browser.',
        },
      ],
    },
  },
  ar: {
    'image-compressor': {
      name: 'ضاغط الصور',
      title: 'ضغط الصور JPEG وPNG وWebP أونلاين مجانًا',
      description:
        'صغّر حجم الصور داخل متصفحك. اضغط صور JPEG وPNG وWebP مع التحكم في الجودة وتغيير المقاس، دون رفع الملفات ودون تسجيل.',
      h1: 'ضاغط الصور',
      intro:
        'صغّر حجم الصور ولقطات الشاشة لتُحمَّل أسرع في المواقع وتناسب حدود البريد الإلكتروني والنماذج. تتم المعالجة على جهازك، ولا تغادر الصورة جهازك أبدًا.',
      steps: [
        'اختر صورة بصيغة JPEG أو PNG أو WebP من جهازك.',
        'اختر صيغة الإخراج: WebP يعطي غالبًا أصغر حجم، وJPEG يعمل في كل مكان.',
        'اضبط الجودة. نسبة 75% تقريبًا توازن جيدًا بين الحجم والوضوح.',
        'يمكنك تحديد أقصى عرض لتصغير الصور الكبيرة، مثل 1600 بكسل لصفحات الويب.',
        'اضغط «اضغط الصورة»، وقارن الحجمين، ثم نزّل النتيجة.',
      ],
      limits: [
        'الإدخال: JPEG وPNG وWebP. يُفحص محتوى الملف نفسه وليس اسمه فقط.',
        'الإخراج: JPEG أو WebP.',
        'أقصى حجم للملف 25 ميغابايت، وأقصى أبعاد 40 ميغابكسل.',
        'المناطق الشفافة تصبح بيضاء عند الحفظ بصيغة JPEG لأنها لا تدعم الشفافية.',
        'لا تُحفظ بيانات الصورة الوصفية (مثل نوع الكاميرا والموقع) في الملف الناتج.',
      ],
      examples: [
        'صورة هاتف بحجم 4.2 ميغابايت تُحفظ بصيغة WebP بجودة 75% وعرض 1600 بكسل تصبح عادةً بضع مئات من الكيلوبايت.',
        'لقطة شاشة كبيرة بصيغة PNG تتحول إلى WebP فتصغر عدة مرات دون فرق ملحوظ.',
      ],
      faq: [
        {
          q: 'هل تُرفع صوري إلى أي مكان؟',
          a: 'لا. يتم الضغط داخل متصفحك باستخدام معالج جهازك، ولا يُرسل الملف إلى خادمنا.',
        },
        {
          q: 'لماذا أصبحت الصورة المضغوطة أكبر؟',
          a: 'الصور المضغوطة مسبقًا قد يكبر حجمها عند إعادة ترميزها بجودة عالية. خفّض الجودة أو استخدم صيغة WebP.',
        },
        {
          q: 'أي صيغة أختار؟',
          a: 'كل المتصفحات الحديثة تدعم WebP وهو الأصغر عادةً. اختر JPEG إذا كانت الصورة ستُفتح في برامج قديمة.',
        },
      ],
    },
    'qr-code-generator': {
      name: 'مولّد رموز QR',
      title: 'مولّد رموز QR مجاني — للنصوص والروابط بصيغة SVG أو PNG',
      description:
        'أنشئ رمز QR لأي رابط أو نص داخل متصفحك، ونزّله بصيغة SVG عالية الدقة أو صورة PNG. مجاني، دون تسجيل، ودون روابط تتبّع.',
      h1: 'مولّد رموز QR',
      intro:
        'حوّل رابطًا أو رقم هاتف أو أي نص قصير إلى رمز QR تقرؤه كاميرا الهاتف. يشير الرمز مباشرة إلى محتواك دون المرور بخوادمنا.',
      steps: [
        'اكتب أو الصق النص أو الرابط الذي تريد مشاركته.',
        'تتحدث معاينة الرمز أثناء الكتابة.',
        'نزّله بصيغة SVG للطباعة والتصميم، أو PNG للمستندات وتطبيقات المحادثة.',
        'امسحه بكاميرا هاتفك للتأكد منه قبل الطباعة.',
      ],
      limits: [
        'حتى 1000 حرف. النص الأقصر يعطي رمزًا أبسط وأسهل في المسح.',
        'تُدعم كل اللغات، ومنها العربية والرموز التعبيرية.',
        'الرموز ثابتة: ما تكتبه يُخزَّن داخل الرمز نفسه ولا يمكن تعديله لاحقًا.',
        'مستوى تصحيح الأخطاء M (يبقى الرمز مقروءًا حتى مع تلف نحو 15% منه).',
      ],
      examples: [
        'رابط قائمة مطعم مطبوع على بطاقات الطاولات.',
        'رابط صفحة التسجيل في فعالية على ملصق.',
        'رسالة قصيرة أو رقم تواصل على ملصق منتج.',
      ],
      faq: [
        {
          q: 'هل تنتهي صلاحية رموز QR هذه؟',
          a: 'لا. المحتوى مُرمّز داخل الصورة مباشرة، فيعمل الرمز ما دام الرابط أو النص الذي يحتويه صالحًا.',
        },
        {
          q: 'SVG أم PNG، أيهما أنزّل؟',
          a: 'SVG يُكبَّر لأي مقاس دون تشويش، وهو الأفضل للطباعة. PNG أسهل في اللصق داخل المستندات والرسائل.',
        },
        {
          q: 'هل يُرسل النص إلى خادم؟',
          a: 'لا. يُنشأ الرمز داخل متصفحك.',
        },
      ],
    },
  },
}

import type { ToolDetails } from '../types.ts'

// Arabic copy adapted from the original site; have a native speaker review before launch.
export const details: ToolDetails = {
  en: {
    steps: [
      'Choose one or more PNG files, or drop them onto the box.',
      'Set the quality: lower values make smaller files, 80–90% is a good balance.',
      'Select “Convert”; each image is encoded to WebP on your device.',
      'Compare the size before and after, then download each WebP file.',
    ],
    limits: [
      'Input: PNG only, checked by the file’s content rather than its name. JPG, WebP or other files are rejected with a message.',
      'Up to 20 files at a time, each up to 20 MB and 40 megapixels.',
      'Output: lossy WebP at the original pixel size, quality 10–100%. Transparency is kept. An animated PNG becomes a still image, and metadata is not copied.',
      'Uses your browser’s own WebP encoder through OffscreenCanvas (current Chrome, Edge and Firefox). Browsers that cannot encode WebP, such as Safari, show a clear message instead of a wrong file.',
    ],
    examples: [
      'A large PNG screenshot converted at 85% quality is often several times smaller as WebP.',
      'Convert a set of PNG icons with transparent backgrounds to WebP for a faster web page.',
    ],
    faq: [
      {
        q: 'Does WebP keep transparency like PNG?',
        a: 'Yes. WebP supports an alpha channel, so transparent backgrounds stay transparent after conversion.',
      },
      {
        q: 'How much smaller will the WebP be?',
        a: 'It depends on the image and the quality. Screenshots and photos saved as PNG usually shrink a lot; tiny or already optimised PNGs may shrink little or even grow, which the size comparison shows you.',
      },
      {
        q: 'Is the conversion lossless?',
        a: 'No. This tool creates lossy WebP, controlled by the quality slider. At 90–100% the difference is very hard to see, but keep your original PNG if you need an exact copy.',
      },
      {
        q: 'Do all browsers display WebP?',
        a: 'Yes, all current browsers display WebP, including Safari 14 and later. Creating WebP files here needs Chrome, Edge or Firefox.',
      },
    ],
  },
  ar: {
    steps: [
      'اختر ملف PNG واحدًا أو أكثر، أو أفلتها داخل المربع.',
      'اضبط الجودة: القيم الأقل تعطي ملفات أصغر، ونسبة 80–90% توازن جيد.',
      'اضغط «تحويل»؛ تُرمَّز كل صورة بصيغة WebP على جهازك.',
      'قارن الحجم قبل التحويل وبعده، ثم نزّل كل ملف WebP.',
    ],
    limits: [
      'الإدخال: PNG فقط، ويُفحص محتوى الملف لا اسمه. تُرفض ملفات JPG وWebP وغيرها مع رسالة توضيحية.',
      'حتى 20 ملفًا في المرة الواحدة، بحد أقصى 20 ميغابايت و40 ميغابكسل لكل ملف.',
      'الإخراج: WebP بضغط فاقد وبأبعاد الصورة الأصلية، بجودة من 10 إلى 100%. تُحفظ الشفافية. صورة PNG المتحركة تصبح صورة ثابتة، ولا تُنسخ البيانات الوصفية.',
      'يستخدم مُرمِّز WebP المدمج في متصفحك عبر OffscreenCanvas (إصدارات حديثة من Chrome وEdge وFirefox). المتصفحات التي لا تستطيع إنشاء WebP، مثل Safari، تعرض رسالة واضحة بدل ملف خاطئ.',
    ],
    examples: [
      'لقطة شاشة كبيرة بصيغة PNG تُحوَّل بجودة 85% فتصبح غالبًا أصغر عدة مرات بصيغة WebP.',
      'حوّل مجموعة أيقونات PNG بخلفيات شفافة إلى WebP لصفحة ويب أسرع.',
    ],
    faq: [
      {
        q: 'هل تحافظ WebP على الشفافية مثل PNG؟',
        a: 'نعم. تدعم WebP قناة ألفا، فتبقى الخلفيات الشفافة شفافة بعد التحويل.',
      },
      {
        q: 'كم سيصغر ملف WebP؟',
        a: 'يعتمد ذلك على الصورة والجودة. لقطات الشاشة والصور المحفوظة بصيغة PNG تصغر عادةً كثيرًا، أما ملفات PNG الصغيرة جدًا أو المحسّنة مسبقًا فقد تصغر قليلًا أو تكبر، وتُظهر لك مقارنة الحجمين ذلك.',
      },
      {
        q: 'هل التحويل بلا فقدان؟',
        a: 'لا. تُنشئ هذه الأداة WebP بضغط فاقد يتحكم فيه شريط الجودة. عند 90–100% يصعب جدًا رؤية الفرق، لكن احتفظ بملف PNG الأصلي إن احتجت نسخة مطابقة تمامًا.',
      },
      {
        q: 'هل تعرض كل المتصفحات صيغة WebP؟',
        a: 'نعم، كل المتصفحات الحديثة تعرض WebP، ومنها Safari 14 وما بعده. أما إنشاء ملفات WebP هنا فيحتاج Chrome أو Edge أو Firefox.',
      },
    ],
  },
}

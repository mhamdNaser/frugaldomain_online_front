import type { ToolDetails } from '../types.ts'

// Arabic copy adapted from the original site; have a native speaker review before launch.
export const details: ToolDetails = {
  en: {
    steps: [
      'Choose one or more JPG files, or drop them onto the box.',
      'Files that are not really JPG images are flagged with the reason and skipped.',
      'Select “Convert” and wait a moment; each image is converted on your device.',
      'Compare the size before and after, then download each PNG.',
    ],
    limits: [
      'Input: JPG/JPEG only, checked by the file’s content rather than its name. PNG, WebP or other files are rejected with a message.',
      'Up to 20 files at a time, each up to 20 MB and 40 megapixels.',
      'Output: PNG at the original pixel size. Photo metadata (camera details, location, colour profile) is not copied into the PNG.',
      'Needs a browser with OffscreenCanvas support (current Chrome, Edge, Firefox and Safari 16.4 or later).',
    ],
    examples: [
      'Convert a logo saved as JPG to PNG before erasing its white background in an editor.',
      'Turn a batch of product photos into PNG masters before repeated editing, so each save stops losing quality.',
    ],
    faq: [
      {
        q: 'Does converting JPG to PNG improve quality?',
        a: 'No. PNG is lossless, so it stops any further loss, but it cannot restore detail that JPG compression already removed. The PNG looks exactly like the JPG you started with.',
      },
      {
        q: 'Why is the PNG bigger than the JPG?',
        a: 'PNG keeps every pixel exactly, so photos usually grow several times larger. Flat graphics and screenshots grow less. Use PNG when you need lossless editing, not a small file.',
      },
      {
        q: 'Will I get a transparent background?',
        a: 'Not automatically. A JPG has no transparency, so the PNG has the same solid background. After converting, you can erase the background in an editor and PNG will keep the transparency.',
      },
      {
        q: 'Are my photos uploaded?',
        a: 'No. Conversion happens inside your browser and the files never leave your device.',
      },
    ],
  },
  ar: {
    steps: [
      'اختر ملف JPG واحدًا أو أكثر، أو أفلتها داخل المربع.',
      'الملفات التي ليست صور JPG فعلًا تظهر مع سبب الرفض ولا تُحوَّل.',
      'اضغط «تحويل» وانتظر لحظة؛ تُحوَّل كل صورة على جهازك.',
      'قارن الحجم قبل التحويل وبعده، ثم نزّل كل ملف PNG.',
    ],
    limits: [
      'الإدخال: JPG/JPEG فقط، ويُفحص محتوى الملف لا اسمه. تُرفض ملفات PNG وWebP وغيرها مع رسالة توضيحية.',
      'حتى 20 ملفًا في المرة الواحدة، بحد أقصى 20 ميغابايت و40 ميغابكسل لكل ملف.',
      'الإخراج: PNG بأبعاد الصورة الأصلية نفسها. لا تُنسخ البيانات الوصفية (معلومات الكاميرا والموقع وملف الألوان) إلى ملف PNG.',
      'يتطلب متصفحًا يدعم OffscreenCanvas (إصدارات حديثة من Chrome وEdge وFirefox، وSafari 16.4 أو أحدث).',
    ],
    examples: [
      'حوّل شعارًا محفوظًا بصيغة JPG إلى PNG قبل إزالة خلفيته البيضاء في برنامج تحرير.',
      'حوّل مجموعة من صور المنتجات إلى نسخ PNG أصلية قبل تعديلها مرارًا، فلا تفقد الجودة مع كل حفظ.',
    ],
    faq: [
      {
        q: 'هل يحسّن التحويل من JPG إلى PNG جودة الصورة؟',
        a: 'لا. صيغة PNG بلا فقدان، فهي توقف أي فقدان إضافي، لكنها لا تستعيد التفاصيل التي أزالها ضغط JPG من قبل. ستبدو صورة PNG مطابقة تمامًا لملف JPG الأصلي.',
      },
      {
        q: 'لماذا ملف PNG أكبر من JPG؟',
        a: 'تحفظ PNG كل بكسل كما هو، لذا تكبر الصور الفوتوغرافية عادةً عدة أضعاف، بينما تكبر الرسوم المسطّحة ولقطات الشاشة أقل. استخدم PNG حين تحتاج تعديلًا بلا فقدان لا ملفًا صغيرًا.',
      },
      {
        q: 'هل سأحصل على خلفية شفافة؟',
        a: 'ليس تلقائيًا. ملف JPG لا يدعم الشفافية، لذا يحمل ملف PNG الخلفية نفسها. بعد التحويل يمكنك محو الخلفية في برنامج تحرير، وستحتفظ PNG بالشفافية.',
      },
      {
        q: 'هل تُرفع صوري إلى أي مكان؟',
        a: 'لا. يتم التحويل داخل متصفحك، ولا تغادر الملفات جهازك.',
      },
    ],
  },
}

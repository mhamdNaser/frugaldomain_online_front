import type { ToolDetails } from '../types.ts'

// Arabic copy written for this project; have a native speaker review before launch.
export const details: ToolDetails = {
  en: {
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
  ar: {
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
}

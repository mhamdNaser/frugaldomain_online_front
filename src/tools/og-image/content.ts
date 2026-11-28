import type { ToolDetails } from '../types.ts'

// Arabic copy adapted from the previous site; have a native speaker review before launch.
export const details: ToolDetails = {
  en: {
    steps: [
      'Type the title and subtitle you want on the card. The preview updates as you type.',
      'Choose a theme and a size: 1200×630 for most sites, square for chat apps and Instagram, or wide 1600×900.',
      'Optionally add a short eyebrow label above the title and a logo in the footer.',
      'Download the PNG and upload it to your site as og-image.png.',
      'Copy the meta tags into the <head> of the page.',
    ],
    limits: [
      'Title up to 200 characters, subtitle up to 300, eyebrow up to 60 and site up to 80. The title shrinks to fit four lines; the subtitle shows at most three lines.',
      'The card is laid out right to left when its first strong character is Arabic or Hebrew; the site name is always drawn left to right.',
      'Text uses your device’s system fonts, so the image can look slightly different on another computer.',
      'Logos: PNG, JPEG or WebP up to 25 MB, or SVG up to 5 MB, shown in the footer.',
    ],
    examples: [
      'A blog post titled “How we cut our page weight in half” on the Ink theme at 1200×630.',
      'An Arabic announcement such as «إطلاق الإصدار الجديد» set from the right edge on the Sand theme.',
    ],
    faq: [
      {
        q: 'What size should an Open Graph image be?',
        a: '1200×630 pixels is the size Facebook, LinkedIn and X crop least. Use a square image for apps that show small thumbnails.',
      },
      {
        q: 'Why does my old image still show after I changed it?',
        a: 'Platforms cache preview cards for days. Use Facebook’s Sharing Debugger or LinkedIn’s Post Inspector to refresh, or change the file name.',
      },
      {
        q: 'Is anything uploaded?',
        a: 'No. The image is drawn on a canvas in your browser and downloaded directly to your device.',
      },
    ],
  },
  ar: {
    steps: [
      'اكتب العنوان والعنوان الفرعي اللذين تريدهما على البطاقة. تتحدّث المعاينة أثناء الكتابة.',
      'اختر سمة ومقاسًا: ‏1200×630 لأغلب المواقع، أو المربّع لتطبيقات المحادثة وInstagram، أو العريض 1600×900.',
      'يمكنك إضافة تسمية تمهيدية قصيرة فوق العنوان وشعار في أسفل البطاقة.',
      'نزّل صورة PNG وارفعها إلى موقعك باسم og-image.png.',
      'انسخ وسوم meta إلى <head> الصفحة.',
    ],
    limits: [
      'العنوان حتى 200 حرف، والعنوان الفرعي حتى 300، والتمهيدي حتى 60، والموقع حتى 80. يصغر العنوان ليتّسع في أربعة أسطر، ويظهر العنوان الفرعي في ثلاثة أسطر على الأكثر.',
      'تُرتَّب البطاقة من اليمين إلى اليسار عندما يكون أول حرف قوي فيها عربيًا أو عبريًا، أما اسم الموقع فيُكتب دائمًا من اليسار إلى اليمين.',
      'يستخدم النص خطوط نظام جهازك، لذا قد تبدو الصورة مختلفة قليلًا على جهاز آخر.',
      'الشعار: PNG أو JPEG أو WebP حتى 25 ميغابايت، أو SVG حتى 5 ميغابايت، ويظهر أسفل البطاقة.',
    ],
    examples: [
      'تدوينة بعنوان «كيف خفّضنا حجم صفحاتنا إلى النصف» بسمة الحبر ومقاس 1200×630.',
      'إعلان عربي مثل «إطلاق الإصدار الجديد» يبدأ من الحافة اليمنى بسمة الرمل.',
    ],
    faq: [
      {
        q: 'ما المقاس المناسب لصورة Open Graph؟',
        a: 'مقاس 1200×630 بكسل هو الأقل تعرضًا للقص في Facebook وLinkedIn وX. استخدم صورة مربّعة للتطبيقات التي تعرض صورًا مصغّرة.',
      },
      {
        q: 'لماذا ما زالت الصورة القديمة تظهر بعد تغييرها؟',
        a: 'تحتفظ المنصّات ببطاقات المعاينة أيامًا. استخدم أداة تصحيح المشاركة في Facebook أو مفتّش المنشورات في LinkedIn للتحديث، أو غيّر اسم الملف.',
      },
      {
        q: 'هل يُرفع أي شيء؟',
        a: 'لا. تُرسم الصورة على لوحة canvas داخل متصفحك وتُنزَّل مباشرة إلى جهازك.',
      },
    ],
  },
}

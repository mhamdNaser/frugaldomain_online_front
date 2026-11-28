import type { ToolDetails } from '../types.ts'

// Arabic copy written for this project; have a native speaker review before launch.
export const details: ToolDetails = {
  en: {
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
  ar: {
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
}

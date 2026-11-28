import type { Locale } from '../../i18n.ts'

const en = {
  title: 'Title',
  titleHint:
    'Keep it under about ten words; feeds crop long titles. It shrinks to fit up to four lines.',
  subtitle: 'Subtitle',
  subtitleHint: 'Up to three lines are shown; the rest is cut.',
  site: 'Site or handle',
  siteHint:
    'Shown in the card footer and used in the image URL of the meta tags.',
  theme: 'Theme',
  ink: 'Ink',
  sky: 'Sky',
  paper: 'Paper',
  sand: 'Sand',
  size: 'Size',
  og: 'Open Graph 1200×630',
  square: 'Square 1080×1080',
  wide: 'Wide 1600×900',
  extras: 'Optional: eyebrow and logo',
  eyebrow: 'Eyebrow',
  eyebrowHint: 'A short label above the title.',
  logo: 'Add a logo',
  logoHint: 'PNG, JPEG, WebP or SVG. A transparent background works best.',
  removeLogo: 'Remove logo',
  preview: 'Preview',
  previewLabel: 'Social preview image: {title}',
  dimensions: '{width} × {height} pixels',
  rtlNote: 'Right-to-left text detected: the card is laid out from the right.',
  download: 'Download PNG',
  tags: 'Meta tags to paste into the page head',
  tagsHint:
    'Upload the PNG to your site as og-image.png, then paste these tags.',
  copyTags: 'Copy meta tags',
  errLogo: 'This logo could not be used: {reason}',
  errUnsupported: 'it is not a PNG, JPEG, WebP or SVG image.',
  errTooLarge: 'the file is too large.',
  errOther: 'the image could not be read.',
  errDownload: 'The image could not be saved in this browser.',
}

export type OgKey = keyof typeof en

const ar: Record<OgKey, string> = {
  title: 'العنوان',
  titleHint:
    'اجعله في حدود عشر كلمات، فالمواجز تقصّ العناوين الطويلة. يصغر ليتّسع في أربعة أسطر كحد أقصى.',
  subtitle: 'العنوان الفرعي',
  subtitleHint: 'تظهر ثلاثة أسطر على الأكثر، وما زاد يُقصّ.',
  site: 'الموقع أو المعرّف',
  siteHint: 'يظهر أسفل البطاقة، ويُستخدم في رابط الصورة داخل وسوم meta.',
  theme: 'السمة',
  ink: 'حبر',
  sky: 'سماء',
  paper: 'ورق',
  sand: 'رمل',
  size: 'المقاس',
  og: 'Open Graph ‏⁦1200×630⁩',
  square: 'مربّع ⁦1080×1080⁩',
  wide: 'عريض ⁦1600×900⁩',
  extras: 'اختياري: العنوان التمهيدي والشعار',
  eyebrow: 'العنوان التمهيدي',
  eyebrowHint: 'تسمية قصيرة فوق العنوان.',
  logo: 'أضف شعارًا',
  logoHint: 'PNG أو JPEG أو WebP أو SVG. الأفضل بخلفية شفافة.',
  removeLogo: 'أزل الشعار',
  preview: 'المعاينة',
  previewLabel: 'صورة معاينة المشاركة: {title}',
  dimensions: '⁦{width} × {height}⁩ بكسل',
  rtlNote: 'رُصد نص من اليمين إلى اليسار، فتُرتَّب البطاقة من اليمين.',
  download: 'نزّل PNG',
  tags: 'وسوم meta للصقها في head الصفحة',
  tagsHint: 'ارفع ملف PNG إلى موقعك باسم og-image.png، ثم الصق هذه الوسوم.',
  copyTags: 'انسخ وسوم meta',
  errLogo: 'تعذّر استخدام هذا الشعار: {reason}',
  errUnsupported: 'ليس صورة PNG أو JPEG أو WebP أو SVG.',
  errTooLarge: 'الملف كبير جدًا.',
  errOther: 'تعذّرت قراءة الصورة.',
  errDownload: 'تعذّر حفظ الصورة في هذا المتصفح.',
}

const dictionaries: Record<Locale, Record<OgKey, string>> = { en, ar }

export function o(
  locale: Locale,
  key: OgKey,
  vars: Record<string, string | number> = {},
): string {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (m, name: string) =>
    name in vars ? String(vars[name]) : m,
  )
}

export const SAMPLE: Record<
  Locale,
  { title: string; subtitle: string; eyebrow: string }
> = {
  en: {
    title: 'Ship faster with tools that run in your browser',
    subtitle:
      'Free developer utilities that never upload your files: formatters, converters and generators.',
    eyebrow: 'Developer tools',
  },
  ar: {
    title: 'أنجز أسرع بأدوات تعمل داخل متصفحك',
    subtitle:
      'أدوات مجانية للمطورين لا ترفع ملفاتك أبدًا: منسّقات ومحوّلات ومولّدات.',
    eyebrow: 'أدوات المطورين',
  },
}

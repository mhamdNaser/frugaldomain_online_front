import type { Locale } from '../../i18n.ts'

const en = {
  choose: 'Choose {from} files',
  dropHint: 'or drop them here',
  limitHint:
    'Up to {maxFiles} files, {maxMb} MB and {maxMp} megapixels each. Files are checked by their content, not their name.',
  quality: 'Quality: {q}%',
  qualityHint: 'Lower values give smaller files; 80–90% is a good balance.',
  convert: 'Convert {count} to {to}',
  converting: 'Converting {done} of {count}…',
  clear: 'Clear list',
  remove: 'Remove {name}',
  download: 'Download',
  downloadName: 'Download {name}',
  empty: 'No files yet. Add {from} images to convert them to {to}.',
  waiting: 'Ready to convert',
  working: 'Converting…',
  sizes: '{before} → {after} ({change})',
  dimensions: '{width} × {height} px',
  summary: '{done} of {count} files converted.',
  dropped:
    '{count} more files were not added: the limit is {max} files at a time.',
  errTooLarge: 'Larger than {maxMb} MB.',
  errTooManyPixels: 'The image is larger than {maxMp} megapixels.',
  errUnsupported:
    'Not a {from} image (the content is not a JPG, PNG or WebP file).',
  errWrongType: 'This is a {detected} image, not {from}.',
  errNoSupport:
    'Your browser cannot encode {to} images. Try a current version of Chrome, Edge or Firefox.',
  errFailed: 'This image could not be decoded. It may be damaged.',
  previewAlt: 'Preview of {name}',
}

export type ConvertKey = keyof typeof en

const ar: Record<ConvertKey, string> = {
  choose: 'اختر ملفات {from}',
  dropHint: 'أو أفلتها هنا',
  limitHint:
    'حتى {maxFiles} ملفًا، بحد أقصى {maxMb} ميغابايت و{maxMp} ميغابكسل لكل ملف. يُفحص محتوى الملف نفسه لا اسمه.',
  quality: 'الجودة: {q}%',
  qualityHint: 'القيم الأقل تعطي ملفات أصغر؛ ونسبة 80–90% توازن جيد.',
  convert: 'تحويل {count} إلى {to}',
  converting: 'جارٍ تحويل {done} من {count}…',
  clear: 'مسح القائمة',
  remove: 'إزالة {name}',
  download: 'تنزيل',
  downloadName: 'تنزيل {name}',
  empty: 'لا توجد ملفات بعد. أضف صور {from} لتحويلها إلى {to}.',
  waiting: 'جاهز للتحويل',
  working: 'جارٍ التحويل…',
  sizes: '{before} ← {after} ({change})',
  dimensions: '{width} × {height} بكسل',
  summary: 'تم تحويل {done} من {count} ملفات.',
  dropped:
    'لم يُضَف {count} ملفات أخرى: الحد الأقصى {max} ملفًا في المرة الواحدة.',
  errTooLarge: 'أكبر من {maxMb} ميغابايت.',
  errTooManyPixels: 'أبعاد الصورة أكبر من {maxMp} ميغابكسل.',
  errUnsupported: 'ليست صورة {from} (محتوى الملف ليس JPG أو PNG أو WebP).',
  errWrongType: 'هذه صورة {detected} وليست {from}.',
  errNoSupport:
    'متصفحك لا يستطيع إنشاء صور {to}. جرّب إصدارًا حديثًا من Chrome أو Edge أو Firefox.',
  errFailed: 'تعذّرت قراءة هذه الصورة، وقد تكون تالفة.',
  previewAlt: 'معاينة {name}',
}

const dictionaries: Record<Locale, Record<ConvertKey, string>> = { en, ar }

export function s(
  locale: Locale,
  key: ConvertKey,
  vars: Record<string, string | number> = {},
): string {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (m, name) =>
    name in vars ? String(vars[name]) : m,
  )
}

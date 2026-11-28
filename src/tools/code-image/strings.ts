import type { Locale } from '../../i18n.ts'

const en = {
  code: 'Code to render',
  codeHint:
    'Up to {chars} characters and {lines} lines. Tabs become two spaces.',
  sample: 'Load sample',
  clear: 'Clear',
  language: 'Language',
  languageHint: 'Picks the syntax colours; the code itself is unchanged.',
  plain: 'Plain text',
  windowTitle: 'Window title',
  windowTitleHint: 'Usually the file name. Leave empty to hide it.',
  theme: 'Theme',
  midnight: 'Midnight',
  paper: 'Paper',
  sky: 'Sky',
  style: 'Spacing and text',
  padding: 'Padding: {value} px',
  fontSize: 'Text size: {value} px',
  lineNumbers: 'Show line numbers',
  chrome: 'Show window frame (three dots and title)',
  preview: 'Preview',
  previewLabel: 'Code image preview',
  size: '{width} × {height} px, exported at {scale}× ({pw} × {ph} pixels).',
  download: 'Download PNG',
  copyImage: 'Copy image',
  copied: 'Image copied to the clipboard.',
  copyFailed:
    'This browser did not allow copying the image. Use Download instead.',
  noCopy: 'This browser cannot copy images to the clipboard; use Download PNG.',
  tooLong:
    'The code is longer than {chars} characters or {lines} lines. Shorten it to render an image.',
  tooBig:
    'This image would be too large to draw. Use a smaller text size or shorter lines.',
  empty: 'Paste some code to render.',
  saveFailed: 'The image could not be saved in this browser.',
}

export type CodeKey = keyof typeof en

const ar: Record<CodeKey, string> = {
  code: 'الكود المراد رسمه',
  codeHint: 'حتى {chars} حرف و{lines} سطر. تتحول علامات الجدولة إلى مسافتين.',
  sample: 'حمّل مثالًا',
  clear: 'مسح',
  language: 'اللغة',
  languageHint: 'تحدّد ألوان الصياغة، ولا تغيّر الكود نفسه.',
  plain: 'نص عادي',
  windowTitle: 'عنوان النافذة',
  windowTitleHint: 'عادةً اسم الملف. اتركه فارغًا لإخفائه.',
  theme: 'السمة',
  midnight: 'منتصف الليل',
  paper: 'ورق',
  sky: 'سماء',
  style: 'المسافات والنص',
  padding: 'الحشو: ⁦{value} px⁩',
  fontSize: 'حجم النص: ⁦{value} px⁩',
  lineNumbers: 'إظهار أرقام الأسطر',
  chrome: 'إظهار إطار النافذة (النقاط الثلاث والعنوان)',
  preview: 'المعاينة',
  previewLabel: 'معاينة صورة الكود',
  size: '⁦{width} × {height}⁩ px، وتُصدَّر بمقياس ⁦{scale}×⁩ ‏(⁦{pw} × {ph}⁩ بكسل).',
  download: 'نزّل PNG',
  copyImage: 'انسخ الصورة',
  copied: 'نُسخت الصورة إلى الحافظة.',
  copyFailed: 'لم يسمح هذا المتصفح بنسخ الصورة. استخدم التنزيل بدلًا من ذلك.',
  noCopy: 'لا يستطيع هذا المتصفح نسخ الصور إلى الحافظة، فاستخدم «نزّل PNG».',
  tooLong: 'الكود أطول من {chars} حرف أو {lines} سطر. اختصره لرسم الصورة.',
  tooBig: 'ستكون هذه الصورة أكبر من أن تُرسم. صغّر حجم النص أو اختصر الأسطر.',
  empty: 'الصق بعض الكود لرسمه.',
  saveFailed: 'تعذّر حفظ الصورة في هذا المتصفح.',
}

const dictionaries: Record<Locale, Record<CodeKey, string>> = { en, ar }

export function c(
  locale: Locale,
  key: CodeKey,
  vars: Record<string, string | number> = {},
): string {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (m, name: string) =>
    name in vars ? String(vars[name]) : m,
  )
}

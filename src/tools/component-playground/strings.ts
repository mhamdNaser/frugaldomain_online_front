import type { Locale } from '../../i18n.ts'

const en = {
  source: 'Component source (one HTML file)',
  openFile: 'Open an .html file',
  sample: 'Load the sample',
  download: 'Download .html',
  copySource: 'Copy HTML source',
  stats: 'Lines: {lines} · {size}',
  loading: 'Loading the component from the library…',
  loaded: 'Loaded “{slug}” from the component library.',
  loadFailed:
    'Could not load “{slug}” from the library. You can still paste markup below.',
  fileTooBig: 'That file is {size}. Open a file of up to 500 KB.',
  fileType: 'Choose an .html or .htm file.',
  fileRead: 'Could not read that file.',
  tooBig:
    'The document is larger than 500 KB, so the preview is paused. Shorten it to update the preview.',
  preview: 'Preview',
  width: 'Width',
  mobile: 'Mobile',
  tablet: 'Tablet',
  desktop: 'Desktop',
  direction: 'Direction',
  ltr: 'LTR',
  rtl: 'RTL',
  theme: 'Theme',
  light: 'Light',
  dark: 'Dark',
  themeHint:
    'Sets data-theme and the colour scheme. Library templates follow the colour scheme.',
  frameTitle: 'Live preview of your component',
  sandboxNote:
    'The preview runs in an isolated sandbox with no network access: its scripts work, but they cannot reach this page, its storage, your cookies or other sites. External fonts, images and scripts do not load.',
  libraryHint: 'Start from a real template: pick one in the',
  libraryLink: 'component library',
  libraryHintEnd: 'and choose “Open in playground”.',
}

export type PlaygroundKey = keyof typeof en

const ar: Record<PlaygroundKey, string> = {
  source: 'كود المكوّن (ملف HTML واحد)',
  openFile: 'افتح ملف HTML',
  sample: 'حمّل المثال',
  download: 'نزّل ملف HTML',
  copySource: 'انسخ كود HTML',
  stats: 'الأسطر: {lines} · {size}',
  loading: 'جارٍ تحميل المكوّن من المكتبة…',
  loaded: 'حُمّل «{slug}» من مكتبة المكوّنات.',
  loadFailed:
    'تعذّر تحميل «{slug}» من المكتبة. لا يزال بإمكانك لصق الكود في الأسفل.',
  fileTooBig: 'حجم هذا الملف {size}. افتح ملفًا لا يتجاوز 500 كيلوبايت.',
  fileType: 'اختر ملفًا بصيغة html أو htm.',
  fileRead: 'تعذّرت قراءة هذا الملف.',
  tooBig:
    'المستند أكبر من 500 كيلوبايت، لذا توقفت المعاينة مؤقتًا. اختصره لتتحدّث المعاينة.',
  preview: 'المعاينة',
  width: 'العرض',
  mobile: 'هاتف',
  tablet: 'جهاز لوحي',
  desktop: 'سطح المكتب',
  direction: 'الاتجاه',
  ltr: 'LTR',
  rtl: 'RTL',
  theme: 'السمة',
  light: 'فاتح',
  dark: 'داكن',
  themeHint: 'يضبط data-theme ونظام الألوان. قوالب المكتبة تتبع نظام الألوان.',
  frameTitle: 'معاينة حيّة لمكوّنك',
  sandboxNote:
    'تعمل المعاينة في صندوق معزول بلا وصول إلى الشبكة: تعمل سكربتاتها، لكنها لا تستطيع الوصول إلى هذه الصفحة ولا تخزينها ولا ملفات تعريف الارتباط لديك ولا إلى مواقع أخرى. الخطوط والصور والسكربتات الخارجية لا تُحمّل.',
  libraryHint: 'ابدأ من قالب حقيقي: اختر واحدًا من',
  libraryLink: 'مكتبة المكوّنات',
  libraryHintEnd: 'ثم اضغط «افتحه في الملعب».',
}

const dictionaries: Record<Locale, Record<PlaygroundKey, string>> = { en, ar }

export function p(
  locale: Locale,
  key: PlaygroundKey,
  vars: Record<string, string | number> = {},
) {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (m, name) =>
    name in vars ? String(vars[name]) : m,
  )
}

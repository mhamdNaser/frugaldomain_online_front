import type { Locale } from '../../i18n.ts'
import type { Category } from './catalog.ts'

const en = {
  search: 'Search components',
  searchPlaceholder: 'e.g. pricing, login, kanban…',
  categories: 'Category',
  all: 'All',
  sort: 'Sort',
  sortCatalogue: 'Library order',
  sortName: 'Name (A–Z)',
  results: '{shown} of {total} components',
  noResults: 'No component matches this search.',
  clearFilters: 'Clear filters',
  showMore: 'Show more ({count} left)',
  preview: 'Preview',
  previewOf: 'Preview {name}',
  close: 'Close preview',
  tabsLabel: 'Component views',
  tabPreview: 'Preview',
  tabCode: 'View code',
  width: 'Width',
  mobile: 'Mobile',
  tablet: 'Tablet',
  desktop: 'Desktop',
  direction: 'Direction',
  ltr: 'LTR',
  rtl: 'RTL',
  theme: 'Theme',
  themeAuto: 'Site',
  themeLight: 'Light',
  themeDark: 'Dark',
  pinnedDark: 'This template is designed for a dark background only.',
  frameTitle: '{name} — live preview',
  download: 'Download .html',
  openPlayground: 'Open in playground',
  copyCode: 'Copy HTML code',
  loading: 'Loading the code…',
  loadFailed:
    'Could not load this template. Check your connection and try again.',
  size: '{size}, one self-contained HTML file',
  sandboxNote:
    'Previews run in an isolated sandbox: the template’s scripts cannot reach this page, your cookies or the network.',
}

export type LibraryKey = keyof typeof en

const ar: Record<LibraryKey, string> = {
  search: 'ابحث في المكوّنات',
  searchPlaceholder: 'مثلًا: أسعار، تسجيل دخول، كانبان…',
  categories: 'الفئة',
  all: 'الكل',
  sort: 'الترتيب',
  sortCatalogue: 'ترتيب المكتبة',
  sortName: 'الاسم (أ–ي)',
  results: '{shown} من {total} مكوّن',
  noResults: 'لا يوجد مكوّن يطابق هذا البحث.',
  clearFilters: 'امسح عوامل التصفية',
  showMore: 'اعرض المزيد (متبقٍّ {count})',
  preview: 'معاينة',
  previewOf: 'عاين {name}',
  close: 'أغلق المعاينة',
  tabsLabel: 'طرق عرض المكوّن',
  tabPreview: 'المعاينة',
  tabCode: 'اعرض الكود',
  width: 'العرض',
  mobile: 'هاتف',
  tablet: 'جهاز لوحي',
  desktop: 'سطح المكتب',
  direction: 'الاتجاه',
  ltr: 'LTR',
  rtl: 'RTL',
  theme: 'السمة',
  themeAuto: 'سمة الموقع',
  themeLight: 'فاتح',
  themeDark: 'داكن',
  pinnedDark: 'صُمّم هذا القالب لخلفية داكنة فقط.',
  frameTitle: '{name} — معاينة حيّة',
  download: 'نزّل ملف HTML',
  openPlayground: 'افتحه في الملعب',
  copyCode: 'انسخ كود HTML',
  loading: 'جارٍ تحميل الكود…',
  loadFailed: 'تعذّر تحميل هذا القالب. تحقّق من اتصالك وحاول مجددًا.',
  size: '{size}، ملف HTML واحد مكتفٍ بذاته',
  sandboxNote:
    'تعمل المعاينات في صندوق معزول: لا تستطيع سكربتات القالب الوصول إلى هذه الصفحة ولا إلى ملفات تعريف الارتباط ولا إلى الشبكة.',
}

const dictionaries: Record<Locale, Record<LibraryKey, string>> = { en, ar }

export function l(
  locale: Locale,
  key: LibraryKey,
  vars: Record<string, string | number> = {},
) {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (m, name) =>
    name in vars ? String(vars[name]) : m,
  )
}

export const categoryLabels: Record<Locale, Record<Category, string>> = {
  en: {
    tables: 'Tables',
    forms: 'Forms',
    dashboards: 'Dashboards',
    'ui-elements': 'UI elements',
  },
  ar: {
    tables: 'جداول',
    forms: 'نماذج',
    dashboards: 'لوحات',
    'ui-elements': 'عناصر واجهة',
  },
}

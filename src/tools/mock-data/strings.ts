import type { Locale } from '../../i18n.ts'
import type { FieldGroup } from './fakeData.ts'

const en = {
  settings: 'Settings',
  rows: 'Rows',
  rowsHint: 'From 1 to {max}.',
  rowsError: 'Enter a whole number of rows from 1 to {max}.',
  country: 'Country',
  countryHint: 'Sets the cities, currency and phone format.',
  script: 'Script',
  scriptAr: 'Arabic letters',
  scriptEn: 'Latin letters',
  table: 'Table / type name',
  tableHint:
    'Used in the SQL and TypeScript output. Letters, digits and _ only.',
  seed: 'Seed',
  seedHint: 'The same seed and settings always give the same rows.',
  newSeed: 'New random seed',
  columns: 'Columns',
  columnsHint:
    '{count} selected. Click to add or remove; columns keep the order you pick them in.',
  noColumns: 'No columns selected. Pick at least one.',
  removeColumn: 'Remove {column}',
  preview: 'Preview',
  previewCaption: 'First {shown} of {total} rows',
  output: 'Output',
  format: 'Format',
  outputNote:
    'Showing the first {shown} of {total} rows. Copy and download include all rows.',
  outputAll: '{total} rows.',
  outputLabel: '{format} output (preview)',
  copyLabel: 'Copy all {format} output',
  download: 'Download .{ext}',
  csvNote:
    'The CSV file starts with a UTF-8 marker (BOM) so Excel shows Arabic correctly.',
  g_identity: 'Identity',
  g_contact: 'Contact',
  g_address: 'Address',
  g_work: 'Work',
  g_commerce: 'Commerce',
  g_time: 'Time',
  g_other: 'Other',
  f_id: 'ID',
  f_uuid: 'UUID',
  f_firstName: 'First name',
  f_lastName: 'Last name',
  f_fullName: 'Full name',
  f_email: 'Email',
  f_phone: 'Phone',
  f_city: 'City',
  f_district: 'District',
  f_address: 'Street address',
  f_country: 'Country',
  f_company: 'Company',
  f_jobTitle: 'Job title',
  f_department: 'Department',
  f_product: 'Product',
  f_price: 'Price',
  f_currency: 'Currency',
  f_quantity: 'Quantity',
  f_date: 'Date',
  f_createdAt: 'Created at (ISO)',
  f_isActive: 'Active (true/false)',
  f_rating: 'Rating 1–5',
  f_sentence: 'Sentence',
  f_paragraph: 'Paragraph',
}

export type MockKey = keyof typeof en

const ar: Record<MockKey, string> = {
  settings: 'الإعدادات',
  rows: 'عدد الصفوف',
  rowsHint: 'من 1 إلى {max}.',
  rowsError: 'أدخل عددًا صحيحًا من الصفوف بين 1 و{max}.',
  country: 'الدولة',
  countryHint: 'تحدّد المدن والعملة وصيغة رقم الهاتف.',
  script: 'الكتابة',
  scriptAr: 'حروف عربية',
  scriptEn: 'حروف لاتينية',
  table: 'اسم الجدول / النوع',
  tableHint: 'يُستخدم في مخرجات SQL وTypeScript. حروف لاتينية وأرقام و_ فقط.',
  seed: 'البذرة',
  seedHint: 'البذرة نفسها مع الإعدادات نفسها تعطي الصفوف نفسها دائمًا.',
  newSeed: 'بذرة عشوائية جديدة',
  columns: 'الأعمدة',
  columnsHint:
    'المحدَّد: {count}. انقر للإضافة أو الإزالة؛ تبقى الأعمدة بالترتيب الذي تختاره.',
  noColumns: 'لم يُحدَّد أي عمود. اختر عمودًا واحدًا على الأقل.',
  removeColumn: 'إزالة {column}',
  preview: 'معاينة',
  previewCaption: 'أول {shown} من أصل {total} صفًا',
  output: 'المخرجات',
  format: 'الصيغة',
  outputNote:
    'يُعرض أول {shown} من أصل {total} صفًا. النسخ والتنزيل يشملان كل الصفوف.',
  outputAll: 'عدد الصفوف: {total}.',
  outputLabel: 'مخرجات {format} (معاينة)',
  copyLabel: 'نسخ كل مخرجات {format}',
  download: 'تنزيل ‎.{ext}‎',
  csvNote:
    'يبدأ ملف CSV بعلامة UTF-8 ‏(BOM) ليعرض Excel النص العربي بشكل صحيح.',
  g_identity: 'الهوية',
  g_contact: 'الاتصال',
  g_address: 'العنوان',
  g_work: 'العمل',
  g_commerce: 'التجارة',
  g_time: 'الوقت',
  g_other: 'أخرى',
  f_id: 'المعرّف',
  f_uuid: 'UUID',
  f_firstName: 'الاسم الأول',
  f_lastName: 'اسم العائلة',
  f_fullName: 'الاسم الكامل',
  f_email: 'البريد الإلكتروني',
  f_phone: 'الهاتف',
  f_city: 'المدينة',
  f_district: 'الحي',
  f_address: 'عنوان الشارع',
  f_country: 'الدولة',
  f_company: 'الشركة',
  f_jobTitle: 'المسمّى الوظيفي',
  f_department: 'القسم',
  f_product: 'المنتج',
  f_price: 'السعر',
  f_currency: 'العملة',
  f_quantity: 'الكمية',
  f_date: 'التاريخ',
  f_createdAt: 'تاريخ الإنشاء (ISO)',
  f_isActive: 'نشط (true/false)',
  f_rating: 'التقييم 1–5',
  f_sentence: 'جملة',
  f_paragraph: 'فقرة',
}

const dictionaries: Record<Locale, Record<MockKey, string>> = { en, ar }

export function m(
  locale: Locale,
  key: MockKey,
  vars: Record<string, string | number> = {},
): string {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (s, name) =>
    name in vars ? String(vars[name]) : s,
  )
}

export const fieldLabel = (locale: Locale, id: string) =>
  `f_${id}` in en ? m(locale, `f_${id}` as MockKey) : id

export const groupLabel = (locale: Locale, group: FieldGroup) =>
  m(locale, `g_${group}`)

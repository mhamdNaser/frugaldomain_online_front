import type { ToolMeta } from '../types.ts'

export const meta: ToolMeta = {
  category: 'data',
  icon: 'M6 3v12M6 15a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM18 9a3 3 0 1 0 0-6a3 3 0 1 0 0 6zM18 9v1a5 5 0 0 1-5 5H6',
  text: {
    en: {
      name: 'Text and JSON diff',
      title: 'Text & JSON Diff — Compare Two Texts Online, Free',
      description:
        'Compare two texts or JSON files line by line with changed words highlighted. Ignore case or whitespace and copy a unified patch. Runs in your browser.',
      h1: 'Text and JSON diff',
      intro:
        'Paste two versions of a config file, a translation or a contract and see exactly which lines and words changed. Compare JSON with sorted keys, export a unified patch, and keep everything in this tab.',
    },
    ar: {
      name: 'مقارنة النصوص وJSON',
      title: 'مقارنة نصّين أو ملفَّي JSON مجانًا داخل المتصفح',
      description:
        'قارن نصّين أو ملفَّي JSON سطرًا بسطر مع تمييز الكلمات المتغيّرة. تجاهل حالة الأحرف أو المسافات وانسخ رقعة unified. يعمل داخل متصفحك.',
      h1: 'مقارنة النصوص وملفات JSON',
      intro:
        'الصق نسختين من ملف إعدادات أو ترجمة أو عقد وشاهد بالضبط الأسطر والكلمات التي تغيّرت. قارن JSON بمفاتيح مرتّبة، وصدّر رقعة موحَّدة، وكل شيء يبقى في هذا التبويب.',
    },
  },
}

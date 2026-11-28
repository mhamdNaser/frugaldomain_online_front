import type { ToolMeta } from '../types.ts'

export const meta: ToolMeta = {
  category: 'data',
  icon: 'M8 4H7a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h1M16 4h1a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-1',
  text: {
    en: {
      name: 'JSON toolkit',
      title: 'JSON Formatter, Validator & Converter — Free, In-Browser',
      description:
        'Format, minify and validate JSON with the exact error line and column, sort keys, compare two files and convert to TypeScript, CSV or YAML. Nothing uploaded.',
      h1: 'JSON formatter, validator and converter',
      intro:
        'Paste a payload to see why it will not parse, pretty-print or minify it, compare it with another version by path, and turn it into TypeScript types, CSV or YAML. Your JSON never leaves this tab.',
    },
    ar: {
      name: 'أدوات JSON',
      title: 'تنسيق JSON والتحقق منه وتحويله — مجانًا داخل المتصفح',
      description:
        'نسّق JSON واضغطه وتحقّق منه مع رقم السطر والعمود للخطأ، ورتّب المفاتيح، وقارن مستندين، وحوّله إلى TypeScript أو CSV أو YAML. لا يُرفع شيء.',
      h1: 'تنسيق JSON والتحقق منه وتحويله',
      intro:
        'الصق الحمولة لتعرف لماذا يتعذّر تحليلها، ونسّقها أو اضغطها، وقارنها بنسخة أخرى حسب المسار، وحوّلها إلى أنواع TypeScript أو CSV أو YAML. لا يغادر JSON هذا التبويب.',
    },
  },
}

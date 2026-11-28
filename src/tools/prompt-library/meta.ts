import type { ToolMeta } from '../types.ts'

export const meta: ToolMeta = {
  category: 'ai',
  icon: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M19 19v2H6M9 8h6M9 12h4',
  text: {
    en: {
      name: 'Prompt library',
      title: 'Prompt Library — Save, Fill and Version AI Prompts',
      description:
        'Keep your AI prompts in one place, turn {{variables}} into fields, fill them in and copy. Versioned and exportable. Free, stored in your browser only.',
      h1: 'Prompt library',
      intro:
        'One home for the prompts you actually use. Variables in double braces become fields you fill in, the previous version is kept when an edit makes things worse, and everything stays in this browser.',
    },
    ar: {
      name: 'مكتبة البرومبتات',
      title: 'مكتبة البرومبتات — احفظ برومبتاتك واملأها بنسخ',
      description:
        'احفظ برومبتات الذكاء الاصطناعي في مكان واحد، وحوّل المتغيّرات إلى حقول تملؤها ثم انسخ الناتج. مع نسخ سابقة وتصدير. مجانية وتُحفظ في متصفحك فقط.',
      h1: 'مكتبة البرومبتات',
      intro:
        'مكان واحد للبرومبتات التي تستخدمها فعلًا. المتغيّرات بين قوسين معقوفين مزدوجين تصبح حقولًا تملؤها، وتُحفظ النسخة السابقة حين يُفسد تعديلٌ ما، وكل شيء يبقى في هذا المتصفح.',
    },
  },
}

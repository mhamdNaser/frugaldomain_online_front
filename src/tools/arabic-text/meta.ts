import type { ToolMeta } from '../types.ts'

export const meta: ToolMeta = {
  category: 'ai',
  icon: 'M4 6h16M4 12h10M4 18h7M17 14v7M14 17.5h6M19 3l-2 2',
  text: {
    en: {
      name: 'Arabic text toolkit',
      title: 'Arabic Text Toolkit — Remove Tashkeel, Normalise',
      description:
        'Remove diacritics and tatweel, unify alef, ya and hamza, convert Arabic-Indic digits and find invisible characters. Free, in your browser, nothing uploaded.',
      h1: 'Arabic text toolkit',
      intro:
        'Prepare Arabic text for a search index or a training set: strip what carries no meaning, unify spellings a model would otherwise learn twice, and find the invisible characters that corrupt a dataset without showing on screen.',
    },
    ar: {
      name: 'أدوات النص العربي',
      title: 'أدوات النص العربي — حذف التشكيل وتوحيد الإملاء',
      description:
        'احذف التشكيل والتطويل، ووحّد الألف والياء والهمزة، وحوّل الأرقام الهندية، واكشف الأحرف الخفية. مجاني، داخل متصفحك، ولا يُرفع شيء.',
      h1: 'أدوات النص العربي',
      intro:
        'جهّز النص العربي لفهرس بحث أو لمجموعة تدريب: احذف ما لا يحمل معنى، ووحّد الإملاءات التي سيتعلّمها النموذج مرّتين، واكشف الأحرف الخفية التي تُفسد البيانات دون أن تظهر على الشاشة.',
    },
  },
}

import type { ToolMeta } from '../types.ts'

export const meta: ToolMeta = {
  category: 'ai',
  icon: 'M6 3h9l4 4v14H6zM15 3v4h4M9 11h1M9 15h1M12 11h4M12 15h4M9 19h1M12 19h4',
  text: {
    en: {
      name: 'Fine-tuning JSONL validator',
      title: 'Fine-Tuning JSONL Validator — Check Before Upload',
      description:
        'Validate a fine-tuning JSONL file line by line: JSON errors, roles, empty content, duplicates and tokens per example. Free, in your browser, nothing uploaded.',
      h1: 'Fine-tuning JSONL validator',
      intro:
        'Check a training file before you upload it, not after the job fails: broken lines, roles no trainer accepts, examples with nothing to learn from, duplicates, and roughly how many tokens each example costs.',
    },
    ar: {
      name: 'مدقّق JSONL للضبط الدقيق',
      title: 'مدقّق JSONL للضبط الدقيق — افحص قبل الرفع',
      description:
        'دقّق ملف JSONL للضبط الدقيق سطرًا سطرًا: أخطاء JSON والأدوار والمحتوى الفارغ والتكرار وعدد التوكنات لكل مثال. مجاني، داخل متصفحك، ولا يُرفع شيء.',
      h1: 'مدقّق JSONL للضبط الدقيق',
      intro:
        'افحص ملف التدريب قبل رفعه لا بعد فشل المهمة: الأسطر المعطوبة، والأدوار التي لا يقبلها المدرّب، والأمثلة التي لا شيء فيها ليتعلّمه النموذج، والمكرّرات، وكم يكلّف كل مثال من التوكنات تقريبًا.',
    },
  },
}

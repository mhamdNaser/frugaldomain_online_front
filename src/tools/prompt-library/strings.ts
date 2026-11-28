import type { Locale } from '../../i18n.ts'

const en = {
  prompts: 'Prompts',
  stored: '{count} in this browser',
  newPrompt: 'New prompt',
  newTitle: 'New prompt',
  newBody: 'You are {{role}}.\n\n{{task}}',
  search: 'Search prompts',
  searchHint: 'Matches the title, the text and the tags.',
  filterTag: 'Filter by tag',
  allTags: 'All',
  noTags: 'no tags',
  nothingMatches: 'Nothing matches that.',
  importLabel: 'Import JSON',
  exportLabel: 'Export JSON',
  imported: 'Imported: {added} added, {updated} updated.',
  'importError.notJson': 'That file is not valid JSON.',
  'importError.noPrompts': 'No prompts found in that file.',
  'importError.tooMany': 'The library can hold up to {max} prompts.',
  'importError.tooLarge': 'That file is larger than {max}.',
  'importError.binary': 'That file is not a JSON text file.',
  'importError.unreadable': 'The file could not be read.',
  full: 'The library is full ({max} prompts). Delete one first.',
  saveFailed:
    'This browser would not save the library (private mode or storage full). Export it to keep your changes.',
  storageNote:
    'Prompts are saved in this browser only. Export a JSON file to back them up or move them to another device.',
  edit: 'Edit prompt',
  title: 'Title',
  tags: 'Tags',
  tagsHint: 'Comma separated, e.g. review, backend',
  body: 'Prompt',
  bodyHint:
    'Write {{ variable }} anywhere and it becomes a field below. Leaving this box saves the previous text as a version.',
  delete: 'Delete prompt',
  confirmDelete: 'Delete “{title}”? This cannot be undone.',
  confirmYes: 'Yes, delete',
  cancel: 'Cancel',
  deleted: 'Prompt deleted.',
  versions: 'Earlier versions',
  restore: 'Restore',
  restoreLabel: 'Restore the version from {date}',
  restored: 'Version restored. The text it replaced is now a version too.',
  fill: 'Fill and copy',
  varsNone: 'This prompt has no variables.',
  varsOne: '1 variable in this prompt. Type a value to build the final prompt.',
  varsMany:
    '{count} variables in this prompt. Type a value for each to build the final prompt.',
  filled: 'Final prompt',
  meta: '≈ {tokens} tokens',
  unfilled: '{count} still unfilled: {names}',
  allFilled: 'All variables filled.',
  copyFilled: 'Copy filled prompt',
  nothingSelected: 'Pick a prompt from the list, or create one.',
  estimateNote: 'Token count is an estimate (about ±20%).',
}

export type PromptKey = keyof typeof en

const ar: Record<PromptKey, string> = {
  prompts: 'البرومبتات',
  stored: '{count} في هذا المتصفح',
  newPrompt: 'برومبت جديد',
  newTitle: 'برومبت جديد',
  newBody: 'أنت {{role}}.\n\n{{task}}',
  search: 'ابحث في البرومبتات',
  searchHint: 'يبحث في العنوان والنص والوسوم.',
  filterTag: 'التصفية حسب الوسم',
  allTags: 'الكل',
  noTags: 'بلا وسوم',
  nothingMatches: 'لا شيء يطابق بحثك.',
  importLabel: 'استيراد JSON',
  exportLabel: 'تصدير JSON',
  imported: 'تم الاستيراد: أُضيف {added} وحُدِّث {updated}.',
  'importError.notJson': 'هذا الملف ليس JSON صالحًا.',
  'importError.noPrompts': 'لم نجد برومبتات في هذا الملف.',
  'importError.tooMany': 'تتسع المكتبة لـ {max} برومبت على الأكثر.',
  'importError.tooLarge': 'حجم الملف أكبر من {max}.',
  'importError.binary': 'هذا الملف ليس ملف JSON نصيًا.',
  'importError.unreadable': 'تعذّرت قراءة الملف.',
  full: 'المكتبة ممتلئة ({max} برومبت). احذف واحدًا أولًا.',
  saveFailed:
    'رفض هذا المتصفح حفظ المكتبة (وضع التصفح الخاص أو امتلاء التخزين). صدّرها لتحتفظ بتعديلاتك.',
  storageNote:
    'تُحفظ البرومبتات في هذا المتصفح فقط. صدّرها ملف JSON لنسخها احتياطيًا أو نقلها إلى جهاز آخر.',
  edit: 'تحرير البرومبت',
  title: 'العنوان',
  tags: 'الوسوم',
  tagsHint: 'مفصولة بفواصل، مثل: مراجعة، backend',
  body: 'البرومبت',
  bodyHint:
    'اكتب {{ variable }} في أي مكان ليصبح حقلًا في الأسفل. عند مغادرة هذا المربع يُحفظ النص السابق كنسخة.',
  delete: 'احذف البرومبت',
  confirmDelete: 'حذف «{title}»؟ لا يمكن التراجع عن ذلك.',
  confirmYes: 'نعم، احذف',
  cancel: 'إلغاء',
  deleted: 'حُذف البرومبت.',
  versions: 'النسخ السابقة',
  restore: 'استعادة',
  restoreLabel: 'استعد النسخة المحفوظة في {date}',
  restored: 'استُعيدت النسخة، وصار النص الذي حلّت محلّه نسخة أيضًا.',
  fill: 'املأ وانسخ',
  varsNone: 'لا متغيّرات في هذا البرومبت.',
  varsOne: 'متغيّر واحد في هذا البرومبت. اكتب قيمته ليكتمل البرومبت النهائي.',
  varsMany:
    '{count} متغيّرات في هذا البرومبت. اكتب قيمة لكل منها ليكتمل البرومبت النهائي.',
  filled: 'البرومبت النهائي',
  meta: '≈ {tokens} توكن',
  unfilled: '{count} لم تُملأ بعد: {names}',
  allFilled: 'مُلئت كل المتغيّرات.',
  copyFilled: 'انسخ البرومبت المكتمل',
  nothingSelected: 'اختر برومبت من القائمة، أو أنشئ واحدًا.',
  estimateNote: 'عدد التوكنات تقديري (بهامش ±20% تقريبًا).',
}

const dictionaries: Record<Locale, Record<PromptKey, string>> = { en, ar }

export function p(
  locale: Locale,
  key: PromptKey,
  params: Record<string, string | number> = {},
): string {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (m, name: string) =>
    name in params ? String(params[name]) : m,
  )
}

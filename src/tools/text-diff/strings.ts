import type { Locale } from '../../i18n.ts'

const en = {
  before: 'Before (original)',
  after: 'After (changed)',
  openBefore: 'Open a file for Before',
  openAfter: 'Open a file for After',
  sample: 'Sample',
  clear: 'Clear',
  swap: 'Swap sides',
  mode: 'Compare as',
  modeText: 'Text',
  modeJson: 'JSON (sorted keys)',
  jsonHint:
    'Both sides are parsed, keys are sorted and the JSON is re-indented before comparing, so key order and formatting do not count as changes.',
  jsonInvalidBefore: 'Before is not valid JSON.',
  jsonInvalidAfter: 'After is not valid JSON.',
  options: 'Options',
  ignoreCase: 'Ignore case',
  ignoreWhitespace: 'Ignore whitespace and indentation',
  ignoreBlankLines: 'Ignore blank lines',
  onlyChanges: 'Show only changed lines',
  view: 'View',
  viewInline: 'Inline',
  viewUnified: 'Unified patch',
  changesLabel: 'Differences',
  patchLabel: 'Unified patch',
  identical: 'The two texts are identical with these options.',
  summary: '{changed} changed, {added} added, {removed} removed.',
  changed: 'Changed',
  added: 'Added',
  removed: 'Removed',
  unchanged: 'Unchanged',
  copyPatch: 'Copy patch',
  download: 'Download .diff',
  rowsCut:
    'Showing the first {shown} of {total} lines. Copy or download the patch to get everything.',
  noChangesToShow: 'No differences to show.',
  tooManyLines:
    'Each side can have at most 20,000 lines. Split the text, or use git diff.',
  tooManyChars:
    'Each side can be at most 2 million characters. Split the text, or use git diff.',
  tooManyEdits:
    'More than 2,000 lines were added or removed, which is too many to compare here. Split them, or use git diff.',
  fileTooLarge: 'That file is {size}. Open files up to 2 MB.',
  fileUnreadable: 'Could not read that file as text.',
  lineCount: '{count} lines',
  wordDel: 'removed text',
  wordAdd: 'added text',
}

export type DiffKey = keyof typeof en

const ar: Record<DiffKey, string> = {
  before: 'قبل (الأصل)',
  after: 'بعد (المعدَّل)',
  openBefore: 'افتح ملفًا لنسخة «قبل»',
  openAfter: 'افتح ملفًا لنسخة «بعد»',
  sample: 'مثال',
  clear: 'مسح',
  swap: 'بدّل الجهتين',
  mode: 'قارن بوصفه',
  modeText: 'نصًا',
  modeJson: 'JSON (مفاتيح مرتّبة)',
  jsonHint:
    'يُحلَّل الطرفان وتُرتَّب المفاتيح ويُعاد تنسيق JSON قبل المقارنة، فلا يُعدّ ترتيب المفاتيح أو التنسيق تغييرًا.',
  jsonInvalidBefore: 'نسخة «قبل» ليست JSON صالحًا.',
  jsonInvalidAfter: 'نسخة «بعد» ليست JSON صالحًا.',
  options: 'الخيارات',
  ignoreCase: 'تجاهل حالة الأحرف',
  ignoreWhitespace: 'تجاهل المسافات والإزاحة',
  ignoreBlankLines: 'تجاهل الأسطر الفارغة',
  onlyChanges: 'اعرض الأسطر المتغيّرة فقط',
  view: 'طريقة العرض',
  viewInline: 'مضمَّن',
  viewUnified: 'رقعة موحَّدة (unified)',
  changesLabel: 'الفروق',
  patchLabel: 'الرقعة الموحَّدة',
  identical: 'النصّان متطابقان وفق هذه الخيارات.',
  summary: 'تغيّر {changed}، وأُضيف {added}، وحُذف {removed}.',
  changed: 'تغيّر',
  added: 'أُضيف',
  removed: 'حُذف',
  unchanged: 'دون تغيير',
  copyPatch: 'انسخ الرقعة',
  download: 'نزّل ملف ‎.diff',
  rowsCut:
    'يُعرض أول {shown} سطر من أصل {total}. انسخ الرقعة أو نزّلها للحصول على كل شيء.',
  noChangesToShow: 'لا فروق لعرضها.',
  tooManyLines: 'الحد الأقصى لكل جهة 20000 سطر. قسّم النص، أو استخدم git diff.',
  tooManyChars: 'الحد الأقصى لكل جهة مليونا حرف. قسّم النص، أو استخدم git diff.',
  tooManyEdits:
    'أُضيف أو حُذف أكثر من 2000 سطر، وهذا أكثر مما يمكن مقارنته هنا. قسّمهما، أو استخدم git diff.',
  fileTooLarge: 'حجم هذا الملف {size}. افتح ملفات حتى 2 ميغابايت.',
  fileUnreadable: 'تعذّرت قراءة هذا الملف نصًا.',
  lineCount: '{count} سطر',
  wordDel: 'نص محذوف',
  wordAdd: 'نص مضاف',
}

const dictionaries: Record<Locale, Record<DiffKey, string>> = { en, ar }

export function d(
  locale: Locale,
  key: DiffKey,
  vars: Record<string, string | number> = {},
) {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (m, name: string) =>
    name in vars ? String(vars[name]) : m,
  )
}

export const SAMPLE_LEFT = `{
  "name": "checkout-service",
  "version": "2.4.0",
  "retries": 3,
  "timeoutMs": 5000,
  "regions": ["eu-west", "me-south"],
  "notes": "Falls back to the queue when the gateway is down."
}`

export const SAMPLE_RIGHT = `{
  "name": "checkout-service",
  "version": "2.5.1",
  "retries": 5,
  "timeoutMs": 5000,
  "regions": ["eu-west", "me-south", "us-east"],
  "featureFlags": { "instantRefund": true },
  "notes": "Falls back to the queue when the gateway is unavailable."
}`

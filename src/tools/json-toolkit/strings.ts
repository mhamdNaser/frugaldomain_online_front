import type { Locale } from '../../i18n.ts'
import type { ParseErrorCode } from './jsonTools.ts'

const en = {
  input: 'Your JSON',
  inputA: 'Document A (before)',
  inputB: 'Document B (after)',
  inputHint: 'Paste JSON, or open a .json file. It stays in this tab.',
  openFile: 'Open a .json file',
  openFileB: 'Open a file for document B',
  sample: 'Sample',
  clear: 'Clear',
  valid: 'Valid JSON',
  validDetail: '{nodes} values, {depth} levels deep',
  errorAt: 'Line {line}, column {column}',
  errorExcerpt: 'Where the error is',
  docB: 'Document B: {message}',
  tooLarge:
    'This is {size}. The limit is 5 MB, so larger documents are not parsed here.',
  fileTooLarge: 'That file is {size}. Open files up to 5 MB.',
  fileUnreadable: 'Could not read that file as text.',
  size: 'Size',
  keys: 'Distinct keys',
  objects: 'Objects',
  arrays: 'Arrays',
  depth: 'Depth',
  view: 'Output',
  vFormatted: 'Formatted',
  vMinified: 'Minified',
  vSorted: 'Sorted keys',
  vTypes: 'TypeScript',
  vCsv: 'CSV',
  vYaml: 'YAML',
  vEscaped: 'Escaped string',
  vCompare: 'Compare',
  indent: 'Indentation',
  indent2: '2 spaces',
  indent4: '4 spaces',
  indentTab: 'Tab',
  rootName: 'Root type name',
  delimiter: 'Delimiter',
  dComma: 'Comma',
  dSemicolon: 'Semicolon',
  dTab: 'Tab',
  outputLabel: 'Output',
  copyOutput: 'Copy output',
  download: 'Download',
  fixFirst: 'Fix the document to see the output.',
  truncated:
    'Showing the first {shown} characters of {total}. Copy or download to get all of it.',
  csvSingle:
    'This is a single object, so the CSV has one row. A table needs an array of objects.',
  identical: 'The two documents are identical.',
  differences: '{count} differences',
  oneDifference: '1 difference',
  changesShown: 'Showing the first {shown} of {total} differences.',
  root: '(root)',
  changes: 'Differences by path',
  err_empty: 'Nothing to parse yet.',
  err_unexpectedEnd:
    'The document ends too early. A bracket, brace or quote is probably not closed.',
  err_unexpectedChar: 'Unexpected character here.',
  err_trailingComma:
    'Trailing comma: JSON does not allow a comma before a closing bracket or brace.',
  err_singleQuote:
    'Single quotes are not allowed. JSON strings and keys use double quotes.',
  err_badEscape: 'Invalid escape sequence inside a string.',
  err_controlChar:
    'A raw line break or control character inside a string. Escape it as \\n.',
  err_expectedKey: 'Expected a key in double quotes.',
  err_expectedColon: 'Expected a colon after the key.',
  err_expectedCommaOrEnd:
    'Expected a comma or a closing bracket or brace. A comma may be missing.',
  err_extraContent: 'Extra content after the end of the JSON value.',
  err_tooDeep:
    'Nested more than 1,000 levels deep, which this tool does not process.',
  err_invalid: 'This is not valid JSON.',
}

export type JsonKey = keyof typeof en

const ar: Record<JsonKey, string> = {
  input: 'ملف JSON',
  inputA: 'المستند A (قبل)',
  inputB: 'المستند B (بعد)',
  inputHint: 'الصق JSON أو افتح ملف ‎.json. يبقى في هذا التبويب.',
  openFile: 'افتح ملف ‎.json',
  openFileB: 'افتح ملفًا للمستند B',
  sample: 'مثال',
  clear: 'مسح',
  valid: 'JSON صالح',
  validDetail: '{nodes} قيمة، بعمق {depth} مستويات',
  errorAt: 'السطر {line}، العمود {column}',
  errorExcerpt: 'موضع الخطأ',
  docB: 'المستند B: {message}',
  tooLarge: 'حجم المستند {size}، والحد الأقصى 5 ميغابايت، لذلك لا يُحلَّل هنا.',
  fileTooLarge: 'حجم هذا الملف {size}. افتح ملفات حتى 5 ميغابايت.',
  fileUnreadable: 'تعذّرت قراءة هذا الملف نصًا.',
  size: 'الحجم',
  keys: 'مفاتيح مميّزة',
  objects: 'الكائنات',
  arrays: 'المصفوفات',
  depth: 'العمق',
  view: 'المخرجات',
  vFormatted: 'منسّق',
  vMinified: 'مضغوط',
  vSorted: 'مفاتيح مرتّبة',
  vTypes: 'TypeScript',
  vCsv: 'CSV',
  vYaml: 'YAML',
  vEscaped: 'نص مُهرَّب',
  vCompare: 'مقارنة',
  indent: 'المسافة البادئة',
  indent2: 'مسافتان',
  indent4: '4 مسافات',
  indentTab: 'جدولة (Tab)',
  rootName: 'اسم النوع الجذري',
  delimiter: 'الفاصل',
  dComma: 'فاصلة',
  dSemicolon: 'فاصلة منقوطة',
  dTab: 'جدولة (Tab)',
  outputLabel: 'المخرجات',
  copyOutput: 'انسخ المخرجات',
  download: 'تنزيل',
  fixFirst: 'صحّح المستند لترى المخرجات.',
  truncated:
    'يُعرض أول {shown} حرف من أصل {total}. انسخ المخرجات أو نزّلها للحصول عليها كاملة.',
  csvSingle:
    'هذا كائن واحد، لذا سيحتوي ملف CSV على صف واحد. الجدول يحتاج مصفوفة من الكائنات.',
  identical: 'المستندان متطابقان.',
  differences: 'الفروق: {count}',
  oneDifference: 'فرق واحد',
  changesShown: 'يُعرض أول {shown} فرق من أصل {total}.',
  root: '(الجذر)',
  changes: 'الفروق حسب المسار',
  err_empty: 'لا شيء لتحليله بعد.',
  err_unexpectedEnd:
    'ينتهي المستند قبل أوانه. غالبًا هناك قوس أو علامة اقتباس لم تُغلق.',
  err_unexpectedChar: 'محرف غير متوقع في هذا الموضع.',
  err_trailingComma: 'فاصلة زائدة: لا يسمح JSON بفاصلة قبل القوس الختامي.',
  err_singleQuote:
    'علامات الاقتباس المفردة غير مسموحة. النصوص والمفاتيح في JSON تستخدم علامات اقتباس مزدوجة.',
  err_badEscape: 'تسلسل هروب غير صالح داخل نص.',
  err_controlChar: 'سطر جديد أو محرف تحكّم داخل نص. اكتبه بصيغة ‎\\n.',
  err_expectedKey: 'كان متوقعًا مفتاح بين علامتي اقتباس مزدوجتين.',
  err_expectedColon: 'كان متوقعًا نقطتان (:) بعد المفتاح.',
  err_expectedCommaOrEnd: 'كان متوقعًا فاصلة أو قوس ختامي. ربما تنقص فاصلة.',
  err_extraContent: 'محتوى زائد بعد نهاية قيمة JSON.',
  err_tooDeep: 'التداخل أعمق من 1000 مستوى، وهذه الأداة لا تعالجه.',
  err_invalid: 'هذا ليس JSON صالحًا.',
}

const dictionaries: Record<Locale, Record<JsonKey, string>> = { en, ar }

export function j(
  locale: Locale,
  key: JsonKey,
  vars: Record<string, string | number> = {},
) {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (m, name: string) =>
    name in vars ? String(vars[name]) : m,
  )
}

export const errorKey = (code: ParseErrorCode): JsonKey => `err_${code}`

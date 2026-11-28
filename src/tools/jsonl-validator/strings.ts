import type { Locale } from '../../i18n.ts'
import type { IssueCode, LineFormat } from './jsonl.ts'

const en = {
  examples: 'Examples',
  valid: 'Valid',
  withErrors: '{count} with errors',
  warnings: 'Warnings',
  worthALook: 'worth a look',
  duplicates: 'Duplicates',
  sameContent: 'same content',
  tokens: 'Tokens',
  onePass: 'one pass over the set',
  perExample: 'Per example (median)',
  range: '{min} to {max}',
  roles: 'Roles used',
  rolesNone: 'No chat roles found.',
  input: 'JSONL dataset',
  inputHint: 'Paste your training file: one JSON object per line.',
  chooseFile: 'Open a JSONL file',
  sample: 'Load sample',
  clear: 'Clear',
  fileLoaded:
    'Checking {name} ({size}). The file is too large to edit here, so the box is hidden.',
  fileTooLarge:
    'That file is larger than {max}. Split it and check it in parts.',
  fileBinary: 'That file does not look like UTF-8 text. Choose a .jsonl file.',
  fileUnreadable: 'The file could not be read.',
  pasteTooLarge:
    'The pasted text is over {max} characters. Open it as a file instead (up to {fileMax}).',
  checking: 'Checking…',
  contextLimit: 'Context limit per example (tokens)',
  contextHint:
    'Longer examples are errors; above three quarters of the limit is a warning.',
  dropLegend: 'The cleaned file drops',
  dropInvalid: 'lines with errors',
  dropDuplicates: 'duplicate examples',
  kept: '{kept} of {total} lines would be kept, one compact JSON object per line.',
  copyCleaned: 'Copy cleaned JSONL',
  downloadCleaned: 'Download cleaned file',
  lineByLine: 'Line by line',
  failOne: '1 line would fail the upload.',
  failMany: '{count} lines would fail the upload.',
  noErrors: 'No structural errors found.',
  empty: 'Paste or open a JSONL file to check it.',
  show: 'Show',
  filterAll: 'All lines ({count})',
  filterErrors: 'Errors ({count})',
  filterWarnings: 'Warnings ({count})',
  filterDuplicates: 'Duplicates ({count})',
  nothingHere: 'Nothing in this group.',
  line: 'Line {number}',
  lineMeta: '{format} · ≈ {tokens} tokens',
  errorPrefix: 'Error:',
  warningPrefix: 'Warning:',
  okLine: 'OK',
  shownFirst: 'Showing the first {shown} of {total} lines in this group.',
  estimateNote:
    'Token counts are an estimate (about ±20%). For a training bill, multiply the total by your provider’s training rate and by the number of epochs.',
  'format.chat': 'messages (chat)',
  'format.prompt-completion': 'prompt / completion',
  'format.conversations': 'conversations',
  'format.text': 'plain text',
  'format.unknown': 'unrecognised',
  'issue.invalidJson': 'invalid JSON: {message}',
  'issue.notObject': 'each line must be a JSON object',
  'issue.messagesEmpty': 'messages is empty',
  'issue.messageNotObject': 'message {position} is not an object',
  'issue.noRole': 'message {position} has no role',
  'issue.unknownRole': 'message {position} has an unknown role "{role}"',
  'issue.limitedRole':
    'message {position} uses role "{role}", which only some providers support',
  'issue.noContent': 'message {position} has no content',
  'issue.emptyContent': 'message {position} has empty content',
  'issue.nonTextContent':
    'message {position} has non-text content; check your provider supports it',
  'issue.repeatedRole':
    'message {position} repeats the "{role}" role; most trainers expect turns to alternate',
  'issue.noAssistant':
    'no assistant message, so the example has nothing to learn from',
  'issue.badFirstRole':
    'starts with a "{role}" turn; usually a system or user turn comes first',
  'issue.notEndAssistant':
    'does not end on an assistant turn; the last turn is what gets learned',
  'issue.promptEmpty': 'prompt is empty',
  'issue.completionEmpty': 'completion is empty',
  'issue.legacyFormat':
    'prompt/completion is the legacy format; most providers now want messages',
  'issue.unknownFormat': 'no messages array, and not a prompt/completion pair',
  'issue.overLimit': 'about {tokens} tokens, over the limit you set',
  'issue.nearLimit': 'close to the context limit you set',
  'issue.veryShort': 'very short; a handful of tokens teaches very little',
  'issue.duplicate': 'duplicate of line {line}',
}

export type JsonlKey = keyof typeof en

const ar: Record<JsonlKey, string> = {
  examples: 'الأمثلة',
  valid: 'صالحة',
  withErrors: '{count} فيها أخطاء',
  warnings: 'تحذيرات',
  worthALook: 'تستحق نظرة',
  duplicates: 'مكرّرات',
  sameContent: 'المحتوى نفسه',
  tokens: 'التوكنات',
  onePass: 'مرور واحد على المجموعة',
  perExample: 'لكل مثال (الوسيط)',
  range: 'من {min} إلى {max}',
  roles: 'الأدوار المستخدمة',
  rolesNone: 'لا أدوار محادثة.',
  input: 'مجموعة بيانات JSONL',
  inputHint: 'الصق ملف التدريب: كائن JSON واحد في كل سطر.',
  chooseFile: 'افتح ملف JSONL',
  sample: 'حمّل مثالًا',
  clear: 'مسح',
  fileLoaded:
    'يجري فحص {name} ({size}). الملف أكبر من أن يُحرَّر هنا، لذلك أُخفي مربع النص.',
  fileTooLarge: 'حجم الملف أكبر من {max}. قسّمه وافحصه على أجزاء.',
  fileBinary: 'لا يبدو هذا الملف نصًا بترميز UTF-8. اختر ملف JSONL.',
  fileUnreadable: 'تعذّرت قراءة الملف.',
  pasteTooLarge:
    'النص الملصوق يتجاوز {max} حرف. افتحه كملف بدلًا من ذلك (حتى {fileMax}).',
  checking: 'جارٍ الفحص…',
  contextLimit: 'حدّ السياق لكل مثال (بالتوكنات)',
  contextHint: 'المثال الأطول من الحدّ خطأ، وما تجاوز ثلاثة أرباعه تحذير.',
  dropLegend: 'الملف المنظَّف يحذف',
  dropInvalid: 'الأسطر التي فيها أخطاء',
  dropDuplicates: 'الأمثلة المكرّرة',
  kept: 'سيُحتفظ بـ {kept} من أصل {total} سطر، كل مثال كائن JSON مضغوط في سطر واحد.',
  copyCleaned: 'انسخ JSONL المنظَّف',
  downloadCleaned: 'نزّل الملف المنظَّف',
  lineByLine: 'سطرًا سطرًا',
  failOne: 'سطر واحد سيُفشل الرفع.',
  failMany: 'عدد الأسطر التي ستُفشل الرفع: {count}.',
  noErrors: 'لا أخطاء بنيوية.',
  empty: 'الصق ملف JSONL أو افتحه لفحصه.',
  show: 'اعرض',
  filterAll: 'كل الأسطر ({count})',
  filterErrors: 'الأخطاء ({count})',
  filterWarnings: 'التحذيرات ({count})',
  filterDuplicates: 'المكرّرات ({count})',
  nothingHere: 'لا شيء في هذه المجموعة.',
  line: 'السطر {number}',
  lineMeta: '{format} · ≈ {tokens} توكن',
  errorPrefix: 'خطأ:',
  warningPrefix: 'تحذير:',
  okLine: 'سليم',
  shownFirst: 'تُعرض أول {shown} من أصل {total} سطر في هذه المجموعة.',
  estimateNote:
    'عدد التوكنات تقديري (بهامش ±20% تقريبًا). لتقدير فاتورة التدريب اضرب المجموع في سعر التدريب لدى مزوّدك ثم في عدد الحقب (epochs).',
  'format.chat': 'messages (محادثة)',
  'format.prompt-completion': 'prompt / completion',
  'format.conversations': 'conversations',
  'format.text': 'نص عادي',
  'format.unknown': 'غير معروفة',
  'issue.invalidJson': 'JSON غير صالح: {message}',
  'issue.notObject': 'يجب أن يكون كل سطر كائن JSON',
  'issue.messagesEmpty': 'مصفوفة messages فارغة',
  'issue.messageNotObject': 'الرسالة {position} ليست كائنًا',
  'issue.noRole': 'الرسالة {position} بلا دور (role)',
  'issue.unknownRole': 'الرسالة {position} فيها دور غير معروف "{role}"',
  'issue.limitedRole':
    'الرسالة {position} تستخدم الدور "{role}"، ولا يدعمه إلا بعض المزوّدين',
  'issue.noContent': 'الرسالة {position} بلا محتوى (content)',
  'issue.emptyContent': 'محتوى الرسالة {position} فارغ',
  'issue.nonTextContent':
    'الرسالة {position} فيها محتوى غير نصّي، تأكّد أن مزوّدك يدعمه',
  'issue.repeatedRole':
    'الرسالة {position} تكرّر الدور "{role}"، ومعظم المدرّبين يتوقّعون تناوب الأدوار',
  'issue.noAssistant': 'لا رسالة من assistant، فلا شيء في المثال ليُتعلَّم',
  'issue.badFirstRole':
    'يبدأ بدور "{role}"، والمعتاد أن يأتي دور system أو user أولًا',
  'issue.notEndAssistant': 'لا ينتهي بدور assistant، والدور الأخير هو ما يُتعلَّم',
  'issue.promptEmpty': 'حقل prompt فارغ',
  'issue.completionEmpty': 'حقل completion فارغ',
  'issue.legacyFormat':
    'صيغة prompt/completion قديمة، ومعظم المزوّدين يطلبون الآن messages',
  'issue.unknownFormat': 'لا مصفوفة messages، وليس زوج prompt/completion',
  'issue.overLimit': 'نحو {tokens} توكن، أكثر من الحدّ الذي حدّدته',
  'issue.nearLimit': 'قريب من حدّ السياق الذي حدّدته',
  'issue.veryShort': 'قصير جدًا، فبضعة توكنات لا تعلّم إلا القليل',
  'issue.duplicate': 'مكرّر للسطر {line}',
}

const dictionaries: Record<Locale, Record<JsonlKey, string>> = { en, ar }

export function j(
  locale: Locale,
  key: JsonlKey,
  params: Record<string, string | number> = {},
): string {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (m, name: string) =>
    name in params ? String(params[name]) : m,
  )
}

export const issueKey = (code: IssueCode): JsonlKey => `issue.${code}`
export const formatKey = (format: LineFormat): JsonlKey => `format.${format}`

import type { Locale } from '../../i18n.ts'
import type { FormatId, LintCode, ParamType } from './schema.ts'

const en = {
  toolTitle: 'The tool',
  toolHint: 'What the model reads before deciding to call it.',
  sample: 'Load sample',
  clearAll: 'Start empty',
  name: 'Name',
  nameHint:
    'The function name the model calls. snake_case, up to 64 characters.',
  description: 'Description',
  descriptionHint: 'What it does, when to use it, and when not to.',
  parameters: 'Parameters',
  addParameter: 'Add parameter',
  paramGroup: 'Parameter {n}',
  paramName: 'Parameter name',
  paramType: 'Type',
  required: 'Required',
  remove: 'Remove {name}',
  removeUnnamed: 'Remove parameter {n}',
  paramDescription: 'Parameter description',
  choices: 'Allowed values (optional)',
  choicesHint: 'Comma separated. Turns the parameter into an enum.',
  noParameters:
    'No parameters yet. A tool can take none, but most take at least one.',
  maxParameters: 'Up to {max} parameters.',
  reviewTitle: 'Review',
  reviewErrors: '{count} problem(s) would get the tool rejected or misused.',
  reviewOk:
    'Nothing blocking. The warnings below are habits that keep tool calls accurate.',
  reviewClean: 'This definition reads well.',
  error: 'Error',
  warning: 'Warning',
  definitionTitle: 'The definition',
  format: 'Provider format',
  copyJson: 'Copy JSON',
  download: 'Download {name}',
}

export type SchemaKey = keyof typeof en

const ar: Record<SchemaKey, string> = {
  toolTitle: 'الأداة',
  toolHint: 'ما يقرؤه النموذج قبل أن يقرّر استدعاءها.',
  sample: 'تحميل المثال',
  clearAll: 'البدء من فراغ',
  name: 'الاسم',
  nameHint: 'اسم الدالة التي يستدعيها النموذج، بصيغة snake_case وحتى 64 حرفًا.',
  description: 'الوصف',
  descriptionHint: 'ما الذي تفعله، ومتى تُستخدم، ومتى لا تُستخدم.',
  parameters: 'الوسائط',
  addParameter: 'إضافة وسيط',
  paramGroup: 'الوسيط {n}',
  paramName: 'اسم الوسيط',
  paramType: 'النوع',
  required: 'إلزامي',
  remove: 'إزالة {name}',
  removeUnnamed: 'إزالة الوسيط {n}',
  paramDescription: 'وصف الوسيط',
  choices: 'القيم المسموح بها (اختياري)',
  choicesHint: 'مفصولة بفواصل، وتحوّل الوسيط إلى enum.',
  noParameters:
    'لا وسائط بعد. يمكن ألّا تأخذ الأداة أي وسيط، لكن معظم الأدوات تأخذ واحدًا على الأقل.',
  maxParameters: 'حتى {max} وسيطًا.',
  reviewTitle: 'المراجعة',
  reviewErrors:
    'عدد المشكلات التي ستؤدّي إلى رفض الأداة أو استخدامها خطأً: {count}.',
  reviewOk:
    'لا شيء يمنع الاستخدام. التحذيرات أدناه عادات تُبقي استدعاءات الأدوات دقيقة.',
  reviewClean: 'هذا التعريف واضح ومقروء.',
  error: 'خطأ',
  warning: 'تحذير',
  definitionTitle: 'التعريف',
  format: 'صيغة المزوّد',
  copyJson: 'نسخ JSON',
  download: 'تنزيل {name}',
}

const dictionaries: Record<Locale, Record<SchemaKey, string>> = { en, ar }

const fill = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (m, name) =>
    name in vars ? String(vars[name]) : m,
  )

export const ts = (
  locale: Locale,
  key: SchemaKey,
  vars: Record<string, string | number> = {},
) => fill(dictionaries[locale][key], vars)

export const typeLabel: Record<ParamType, Record<Locale, string>> = {
  string: { en: 'string', ar: 'string (نص)' },
  number: { en: 'number', ar: 'number (رقم)' },
  integer: { en: 'integer', ar: 'integer (عدد صحيح)' },
  boolean: { en: 'boolean', ar: 'boolean (منطقي)' },
  'string[]': { en: 'array of strings', ar: 'مصفوفة نصوص' },
  'number[]': { en: 'array of numbers', ar: 'مصفوفة أرقام' },
  object: { en: 'object (free-form)', ar: 'كائن (بلا بنية محدّدة)' },
}

export const formatNote: Record<FormatId, Record<Locale, string>> = {
  anthropic: {
    en: 'Goes in the tools array of a Messages API request.',
    ar: 'يوضع في مصفوفة tools ضمن طلب Messages API.',
  },
  openai: {
    en: 'The Responses API shape. Chat Completions nests the same object under a function key.',
    ar: 'بشكل Responses API. أما Chat Completions فتضع الكائن نفسه تحت المفتاح function.',
  },
  gemini: {
    en: 'Goes in tools[].functionDeclarations for generateContent.',
    ar: 'يوضع في tools[].functionDeclarations عند استدعاء generateContent.',
  },
  mcp: {
    en: 'One entry of the tools array an MCP server returns from tools/list.',
    ar: 'عنصر واحد من مصفوفة tools التي يعيدها خادم MCP من tools/list.',
  },
  schema: {
    en: 'The parameters object on its own, for validation or for a provider not listed here.',
    ar: 'كائن الوسائط وحده، للتحقّق أو لمزوّد غير مدرج هنا.',
  },
}

const lintText: Record<LintCode, Record<Locale, string>> = {
  noName: { en: 'The tool has no name.', ar: 'الأداة بلا اسم.' },
  badName: {
    en: 'Names may use letters, digits, underscores and hyphens only, up to 64 characters. Spaces and dots are rejected.',
    ar: 'الأسماء تقبل الأحرف اللاتينية والأرقام والشرطة السفلية والشرطة فقط، حتى 64 حرفًا. المسافات والنقاط مرفوضة.',
  },
  notSnake: {
    en: 'snake_case reads best here: get_weather rather than GetWeather or get-weather.',
    ar: 'صيغة snake_case هي الأوضح هنا: get_weather بدل GetWeather أو get-weather.',
  },
  noDescription: {
    en: 'No description. The model picks a tool by reading this; without it the choice is a coin toss.',
    ar: 'لا وصف. النموذج يختار الأداة بقراءة وصفها، ومن دونه يصبح الاختيار رمية عملة.',
  },
  shortDescription: {
    en: 'The description is very short. Say what the tool does, when to use it, and when not to; that last part prevents most wrong calls.',
    ar: 'الوصف قصير جدًا. اذكر ما تفعله الأداة، ومتى تُستخدم، ومتى لا تُستخدم، فهذا الجزء الأخير يمنع معظم الاستدعاءات الخاطئة.',
  },
  paramNoName: { en: 'Parameter {n} has no name.', ar: 'الوسيط {n} بلا اسم.' },
  paramDuplicate: {
    en: 'Two parameters are called {label}.',
    ar: 'يوجد وسيطان باسم {label}.',
  },
  paramNoDescription: {
    en: '{label} has no description, so the model has only the name to go on.',
    ar: '{label} بلا وصف، فلا يملك النموذج سوى الاسم ليعتمد عليه.',
  },
  paramFreeObject: {
    en: '{label} is a free-form object. Models fill loose objects badly; list the fields you need instead.',
    ar: '{label} كائن بلا بنية محدّدة. النماذج تملأ الكائنات المفتوحة بشكل سيئ، فاذكر الحقول التي تحتاجها بدلًا من ذلك.',
  },
  paramBadNumberChoice: {
    en: '{label} is numeric, but some allowed values are not numbers. They are left out of the enum.',
    ar: '{label} رقمي، لكن بعض القيم المسموح بها ليست أرقامًا، لذا تُستبعد من enum.',
  },
  noParameters: {
    en: 'No parameters. That is valid (a tool can take none), but check that is what you meant.',
    ar: 'لا وسائط. هذا صالح، فالأداة قد لا تأخذ أي وسيط، لكن تأكّد أن هذا ما تقصده.',
  },
  nothingRequired: {
    en: 'Nothing is required, so the model may call the tool with an empty object.',
    ar: 'لا يوجد وسيط إلزامي، لذا قد يستدعي النموذج الأداة بكائن فارغ.',
  },
}

export const lintMessage = (
  locale: Locale,
  code: LintCode,
  vars: { label?: string; position?: number },
) =>
  fill(lintText[code][locale], {
    label: vars.label ? `⁨${vars.label}⁩` : '',
    n: vars.position ?? '',
  })

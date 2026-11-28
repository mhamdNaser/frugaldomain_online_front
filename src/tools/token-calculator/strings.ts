import type { Locale } from '../../i18n.ts'
import type { CounterId } from './pricing.ts'

const en = {
  textLabel: 'Text to measure',
  textHint: 'Paste the prompt you want to price, or open a text file.',
  openFile: 'Open a file',
  sample: 'Sample',
  clear: 'Clear',
  tooLong:
    'This text has {count} characters. The calculator accepts up to {max}; split it into parts.',
  fileTooBig: 'That file is larger than {max}. Open a smaller text file.',
  fileUnreadable: 'Could not read that file as text.',
  tokens: 'Tokens (estimate)',
  characters: 'Characters',
  words: 'Words',
  perToken: 'Characters per token',
  range: 'likely {low}–{high}',
  summary: 'About {tokens} tokens (likely {low}–{high}).',
  detected: 'Detected {script}.',
  detectedCode: 'Detected {script}, and it looks like code.',
  scriptArabic: 'mostly Arabic',
  scriptLatin: 'mostly Latin script',
  scriptCjk: 'mostly Chinese, Japanese or Korean',
  scriptDigits: 'mostly numbers',
  estimateNote:
    'This is an estimate from the character mix, not the vendor’s tokenizer — treat it as roughly ±20%. Arabic is counted at its own, lower density because most tokenizers split it into more pieces. For the exact count, use the snippets under “Getting the exact count”.',
  assumptions: 'Assumptions',
  outputTokens: 'Output tokens per call',
  outputTokensHint: 'How long a typical reply is, in tokens.',
  callsPerDay: 'Calls per day',
  callsPerDayHint:
    'How many requests your app sends each day. A month is 30 days.',
  cacheShare: 'Input served from cache: {share}%',
  cacheShareHint:
    'Share of input billed at the cache-read rate. Models with no published cache rate are unchanged.',
  cheapest: 'Cheapest shown',
  dearest: 'Most expensive shown',
  perMonthAmount: '{amount} a month',
  times: '{n}× the cheapest',
  ownRate: 'Add your own rate',
  ownRateHint:
    'For a model that is not listed, another host’s price for open weights, or a rate you negotiated. Prices per million tokens.',
  modelName: 'Model name',
  inputPrice: 'Input $ per 1M tokens',
  outputPrice: 'Output $ per 1M tokens',
  addRow: 'Add to the table',
  ownRateInvalid: 'Enter a name and two prices of 0 or more.',
  ownRateFull: 'You can add up to {max} of your own rates.',
  remove: 'Remove {name}',
  costTitle: 'Cost by model',
  costCaption:
    '{shown} of {total} models. Prices per million tokens on each provider’s own API, as of {date}.',
  pricesStamp:
    'Prices as of {date}, copied from each provider’s pricing page. They change without notice — verify on the vendor’s pricing page before you budget.',
  sortBy: 'Sort by',
  sortVendor: 'By provider',
  sortCheapest: 'Cheapest first',
  sortDearest: 'Most expensive first',
  providers: 'Providers',
  allProviders: 'All providers',
  colModel: 'Model',
  colRate: 'Rate in / out',
  colCall: 'Per call',
  colDay: 'Per day',
  colMonth: 'Per month',
  yourRate: 'Your own rate',
  context: '{size} context',
  overContext: 'Over the context window',
  factorNote:
    '≈ {tokens} input tokens here: this family’s tokenizer produces about {percent}% more tokens for the same text.',
  cacheRead: 'cache read {price}',
  noCache: 'no published cache rate',
  sources: 'Sources',
  checked: 'checked {date}',
  opensNewTab: '(opens in a new tab)',
  exactTitle: 'Getting the exact count',
  provider: 'Provider',
  snippetLanguage: 'Snippet language',
  copySnippet: 'Copy snippet',
  compatible: 'OpenAI-compatible APIs',
}

export type TokenKey = keyof typeof en

const ar: Record<TokenKey, string> = {
  textLabel: 'النص المراد قياسه',
  textHint: 'الصق البرومبت الذي تريد معرفة تكلفته، أو افتح ملفًا نصيًا.',
  openFile: 'فتح ملف',
  sample: 'مثال',
  clear: 'مسح',
  tooLong:
    'في هذا النص {count} حرف، والحاسبة تقبل حتى {max} حرف. قسّمه إلى أجزاء.',
  fileTooBig: 'هذا الملف أكبر من {max}. افتح ملفًا نصيًا أصغر.',
  fileUnreadable: 'تعذّرت قراءة هذا الملف كنص.',
  tokens: 'التوكنات (تقدير)',
  characters: 'الأحرف',
  words: 'الكلمات',
  perToken: 'أحرف لكل توكن',
  range: 'غالبًا بين {low} و{high}',
  summary: 'نحو {tokens} توكن (غالبًا بين {low} و{high}).',
  detected: 'النص {script}.',
  detectedCode: 'النص {script}، ويبدو أنه شيفرة برمجية.',
  scriptArabic: 'عربي في معظمه',
  scriptLatin: 'بأحرف لاتينية في معظمه',
  scriptCjk: 'بأحرف صينية أو يابانية أو كورية في معظمه',
  scriptDigits: 'أرقام في معظمه',
  estimateNote:
    'هذا تقدير من تركيب الأحرف لا من مرمّز المزوّد نفسه، فاعتبر هامشه نحو ±20%. تُحسب العربية بكثافة خاصة أقل لأن معظم المرمّزات تقسّمها إلى أجزاء أكثر. وللعدد الدقيق استخدم المقتطفات في قسم «الحصول على العدد الدقيق».',
  assumptions: 'الافتراضات',
  outputTokens: 'توكنات المخرجات لكل استدعاء',
  outputTokensHint: 'طول الردّ المعتاد مقدَّرًا بالتوكنات.',
  callsPerDay: 'الاستدعاءات في اليوم',
  callsPerDayHint: 'عدد الطلبات التي يرسلها تطبيقك كل يوم. الشهر 30 يومًا.',
  cacheShare: 'المدخلات المقروءة من الذاكرة المؤقتة: {share}%',
  cacheShareHint:
    'نسبة المدخلات المحتسبة بسعر قراءة الذاكرة المؤقتة. النماذج التي لا سعر منشورًا لها لا تتغيّر.',
  cheapest: 'الأرخص بين المعروض',
  dearest: 'الأغلى بين المعروض',
  perMonthAmount: '{amount} شهريًا',
  times: '{n} أضعاف الأرخص',
  ownRate: 'أضف سعرك الخاص',
  ownRateHint:
    'لنموذج غير مدرج، أو سعر مستضيف آخر لنموذج مفتوح الأوزان، أو سعر تفاوضت عليه. الأسعار لكل مليون توكن.',
  modelName: 'اسم النموذج',
  inputPrice: 'سعر المدخلات $ لكل مليون توكن',
  outputPrice: 'سعر المخرجات $ لكل مليون توكن',
  addRow: 'أضف إلى الجدول',
  ownRateInvalid: 'أدخل اسمًا وسعرين قيمة كل منهما 0 أو أكثر.',
  ownRateFull: 'يمكنك إضافة {max} أسعار خاصة كحد أقصى.',
  remove: 'إزالة {name}',
  costTitle: 'التكلفة حسب النموذج',
  costCaption:
    '{shown} من {total} نموذجًا. الأسعار لكل مليون توكن عبر واجهة كل مزوّد نفسه، بتاريخ {date}.',
  pricesStamp:
    'الأسعار بتاريخ {date}، منقولة من صفحة تسعير كل مزوّد. تتغيّر دون إشعار، فتحقّق منها في صفحة تسعير المزوّد قبل اعتماد ميزانية.',
  sortBy: 'الترتيب حسب',
  sortVendor: 'حسب المزوّد',
  sortCheapest: 'الأرخص أولًا',
  sortDearest: 'الأغلى أولًا',
  providers: 'المزوّدون',
  allProviders: 'كل المزوّدين',
  colModel: 'النموذج',
  colRate: 'السعر دخول / خروج',
  colCall: 'للاستدعاء',
  colDay: 'لليوم',
  colMonth: 'للشهر',
  yourRate: 'سعرك الخاص',
  context: 'سياق {size}',
  overContext: 'يتجاوز نافذة السياق',
  factorNote:
    '≈ {tokens} توكن مدخلات هنا، فمرمّز هذه العائلة ينتج توكنات أكثر بنحو {percent}% للنص نفسه.',
  cacheRead: 'قراءة الذاكرة المؤقتة {price}',
  noCache: 'لا سعر منشور للذاكرة المؤقتة',
  sources: 'المصادر',
  checked: 'تحقّقنا في {date}',
  opensNewTab: '(يفتح في تبويب جديد)',
  exactTitle: 'الحصول على العدد الدقيق',
  provider: 'المزوّد',
  snippetLanguage: 'لغة المقتطف',
  copySnippet: 'نسخ المقتطف',
  compatible: 'واجهات متوافقة مع OpenAI',
}

const dictionaries: Record<Locale, Record<TokenKey, string>> = { en, ar }

export function tc(
  locale: Locale,
  key: TokenKey,
  vars: Record<string, string | number> = {},
): string {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (m, name) =>
    name in vars ? String(vars[name]) : m,
  )
}

export const counterLede: Record<CounterId, Record<Locale, string>> = {
  anthropic: {
    en: 'A free endpoint that runs the model’s own tokenizer and charges nothing for the call.',
    ar: 'نقطة نهاية مجانية تشغّل مرمّز النموذج نفسه ولا تتقاضى شيئًا مقابل الاستدعاء.',
  },
  openai: {
    en: 'Counted offline with tiktoken. A model the installed version has never heard of raises KeyError — upgrade the package rather than guessing an encoding name.',
    ar: 'يُعدّ دون اتصال بمكتبة tiktoken. النموذج الذي لا تعرفه النسخة المثبّتة يرفع KeyError، فحدّث الحزمة بدل تخمين اسم الترميز.',
  },
  google: {
    en: 'The SDK asks the service to count with the tokenizer that model uses. The call is not billed.',
    ar: 'تطلب حزمة SDK من الخدمة أن تعدّ بمرمّز النموذج نفسه، والاستدعاء غير محتسب في الفاتورة.',
  },
  compatible: {
    en: 'xAI, DeepSeek, Mistral, Together and most other hosts speak the OpenAI protocol and report what they counted in usage. Asking for a single output token makes that the cheapest exact count you can get.',
    ar: 'تعتمد xAI وDeepSeek وMistral وTogether ومعظم المستضيفين الآخرين بروتوكول OpenAI، وتذكر ما عدّته في حقل usage. وطلب توكن مخرجات واحد فقط يجعل ذلك أرخص عدّ دقيق يمكنك الحصول عليه.',
  },
}

/** Deterministic sample, the same on server and client: English plus Arabic. */
export const SAMPLE = `You are a senior backend engineer. Review the pull request below and
list every change that would break an existing client, with the file and
line for each one.

أنت مهندس برمجيات. راجع الشيفرة التالية واذكر كل تغيير قد يكسر عميلًا قائمًا.`

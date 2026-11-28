import type { ToolDetails } from '../types.ts'

// Arabic adapted from the previous site's copy; have a native speaker review before launch.
export const details: ToolDetails = {
  en: {
    steps: [
      'Paste your JSON or open a .json file. It is checked as you type.',
      'If it is invalid, read the message: it names the problem (for example a trailing comma or single quotes) and shows the line and column with a caret under the spot.',
      'Pick an output: formatted, minified, sorted keys, TypeScript, CSV, YAML or an escaped string, then copy or download it.',
      'To compare two versions, choose Compare and paste the second document. Differences are listed by path, so reordered keys do not count as changes.',
    ],
    limits: [
      'Documents up to 5 MB (about 5 million characters) and files up to 5 MB. Larger input is not parsed.',
      'Nesting deeper than 1,000 levels is refused.',
      'The output preview shows the first 200,000 characters and the comparison shows the first 1,000 differences; copy and download always give the full result.',
      'Strict JSON only: comments, single quotes, trailing commas and unquoted keys are reported as errors, not fixed silently.',
      'Arrays are compared index by index, so an item inserted at the start shows as changes to every later index.',
      'CSV flattens nested objects into dotted columns; a nested array becomes one cell of JSON.',
    ],
    examples: [
      'Find the stray comma that makes an API response fail to parse.',
      'Generate TypeScript interfaces from a sample response, with optional keys where some items lack them.',
      'Turn an array of orders into a CSV file for a spreadsheet (use the semicolon delimiter for Excel in Arabic or European locales).',
      'Compare a config file before and after a deploy to see exactly which values changed.',
    ],
    faq: [
      {
        q: 'Why does my JSON not parse?',
        a: 'The usual causes are a trailing comma, single quotes instead of double quotes, an unescaped quote inside a string, or a raw line break inside a string. The tool names the problem and shows its line and column.',
      },
      {
        q: 'Is my data uploaded?',
        a: 'No. Parsing, converting and comparing all run in your browser. Nothing you paste or open is sent to a server.',
      },
      {
        q: 'How are TypeScript types generated?',
        a: 'Objects inside the same array are merged into one interface: a key missing from some items becomes optional, and a key whose type varies becomes a union.',
      },
      {
        q: 'Why compare by path instead of by line?',
        a: 'A line diff of formatted JSON counts a reordered key or a re-indented block as many changes. Comparing by path lists one line per value that actually differs, with the path to reach it in code.',
      },
    ],
  },
  ar: {
    steps: [
      'الصق JSON أو افتح ملف ‎.json، ويُفحص أثناء الكتابة.',
      'إن كان غير صالح فاقرأ الرسالة: تسمّي المشكلة (مثل فاصلة زائدة أو علامات اقتباس مفردة) وتعرض السطر والعمود مع علامة تحت الموضع.',
      'اختر المخرجات: منسّق، أو مضغوط، أو مفاتيح مرتّبة، أو TypeScript، أو CSV، أو YAML، أو نص مُهرَّب، ثم انسخها أو نزّلها.',
      'لمقارنة نسختين اختر «مقارنة» والصق المستند الثاني. تُعرض الفروق حسب المسار، فإعادة ترتيب المفاتيح لا تُعدّ تغييرًا.',
    ],
    limits: [
      'مستندات حتى 5 ميغابايت (نحو 5 ملايين حرف) وملفات حتى 5 ميغابايت. لا يُحلَّل ما هو أكبر.',
      'يُرفض التداخل الأعمق من 1000 مستوى.',
      'تعرض المعاينة أول 200000 حرف من المخرجات، وتعرض المقارنة أول 1000 فرق؛ أما النسخ والتنزيل فيعطيان النتيجة كاملة.',
      'JSON صارم فقط: التعليقات وعلامات الاقتباس المفردة والفواصل الزائدة والمفاتيح دون اقتباس تُعرض أخطاءً ولا تُصحَّح بصمت.',
      'تُقارن المصفوفات عنصرًا بعنصر حسب الترتيب، فإضافة عنصر في البداية تظهر تغييرًا في كل العناصر التالية.',
      'يحوّل CSV الكائنات المتداخلة إلى أعمدة بأسماء منقّطة، والمصفوفة المتداخلة تصبح خلية واحدة من JSON.',
    ],
    examples: [
      'اعثر على الفاصلة الزائدة التي تمنع تحليل استجابة واجهة برمجية.',
      'ولّد واجهات TypeScript من استجابة نموذجية، مع مفاتيح اختيارية حين تغيب عن بعض العناصر.',
      'حوّل مصفوفة طلبات إلى ملف CSV لجدول بيانات (استخدم الفاصلة المنقوطة لبرنامج Excel بالإعدادات العربية).',
      'قارن ملف إعدادات قبل النشر وبعده لترى القيم التي تغيّرت بالضبط.',
    ],
    faq: [
      {
        q: 'لماذا لا يُحلَّل ملف JSON عندي؟',
        a: 'الأسباب المعتادة: فاصلة زائدة في النهاية، أو علامات اقتباس مفردة بدل المزدوجة، أو علامة اقتباس غير مهرَّبة داخل نص، أو سطر جديد داخل نص. تسمّي الأداة المشكلة وتعرض سطرها وعمودها.',
      },
      {
        q: 'هل تُرفع بياناتي؟',
        a: 'لا. التحليل والتحويل والمقارنة كلها تجري في متصفحك، ولا يُرسل شيء مما تلصقه أو تفتحه إلى أي خادم.',
      },
      {
        q: 'كيف تُولَّد أنواع TypeScript؟',
        a: 'تُدمج الكائنات داخل المصفوفة الواحدة في واجهة واحدة: المفتاح الغائب عن بعض العناصر يصبح اختياريًا، والمفتاح الذي يتغيّر نوعه يصبح اتحادًا (union).',
      },
      {
        q: 'لماذا المقارنة حسب المسار لا حسب السطر؟',
        a: 'مقارنة الأسطر في JSON منسّق تعدّ المفتاح الذي تغيّر ترتيبه أو الكتلة التي أُعيدت إزاحتها تغييرات كثيرة. أما المقارنة حسب المسار فتعرض سطرًا واحدًا لكل قيمة اختلفت فعلًا، مع المسار الذي تصل به إليها في الكود.',
      },
    ],
  },
}

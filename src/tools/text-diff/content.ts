import type { ToolDetails } from '../types.ts'

// Arabic adapted from the previous site's copy; have a native speaker review before launch.
export const details: ToolDetails = {
  en: {
    steps: [
      'Paste the original text under Before and the changed text under After, or open a file for each side.',
      'Read the result: removed lines are marked with − and added lines with +, and inside a rewritten line the changed words are highlighted.',
      'Use the options to ignore case, whitespace and indentation, or blank lines, and to hide unchanged lines.',
      'For JSON, choose “JSON (sorted keys)” so key order and formatting do not count as changes.',
      'Switch to the unified patch view to copy the changes or download them as a .diff file.',
    ],
    limits: [
      'Each side can have up to 20,000 lines and 2 million characters; files up to 2 MB.',
      'Up to 2,000 added plus removed lines per comparison (a rewritten line counts as two). Beyond that the tool asks you to split the text instead of freezing the tab.',
      'The inline view shows the first 4,000 lines; copy or download the patch for the full result.',
      'Windows (CRLF) and Unix line endings are treated as the same.',
      'With the ignore options on, the patch shows the compared lines and may not apply cleanly with patch or git apply.',
      'A removed line is paired with a similar added line only when they share enough text; otherwise they are shown as a separate removal and addition.',
    ],
    examples: [
      'Check what changed between two versions of a config file before a deploy.',
      'Review a translator’s edits to an Arabic or English document word by word.',
      'Compare two API responses as JSON, ignoring key order.',
    ],
    faq: [
      {
        q: 'Is my text uploaded?',
        a: 'No. The comparison runs entirely in your browser, so config files, contracts and API responses stay on your device.',
      },
      {
        q: 'What is a unified diff?',
        a: 'It is the patch format used by git and patch: a few lines of context around each change, with - for removed lines and + for added ones, under @@ headers that give the line numbers.',
      },
      {
        q: 'Why is a change sometimes shown as a removal and an addition?',
        a: 'When the removed and added lines share too little text, pairing them would mark almost every word. Showing them separately is easier to read.',
      },
      {
        q: 'How does the JSON mode work?',
        a: 'Both sides are parsed, object keys are sorted and the JSON is re-indented with two spaces before the line comparison, so only real value changes show up.',
      },
    ],
  },
  ar: {
    steps: [
      'الصق النص الأصلي في خانة «قبل» والنص المعدَّل في خانة «بعد»، أو افتح ملفًا لكل جهة.',
      'اقرأ النتيجة: الأسطر المحذوفة تحمل العلامة − والمضافة العلامة +، وداخل السطر المعاد كتابته تُميَّز الكلمات المتغيّرة.',
      'استخدم الخيارات لتجاهل حالة الأحرف أو المسافات والإزاحة أو الأسطر الفارغة، ولإخفاء الأسطر التي لم تتغيّر.',
      'لملفات JSON اختر «JSON (مفاتيح مرتّبة)» كي لا يُعدّ ترتيب المفاتيح أو التنسيق تغييرًا.',
      'انتقل إلى عرض الرقعة الموحَّدة لنسخ التغييرات أو تنزيلها ملفًا بصيغة ‎.diff.',
    ],
    limits: [
      'لكل جهة حتى 20000 سطر ومليونا حرف، والملفات حتى 2 ميغابايت.',
      'حتى 2000 سطر محذوف ومضاف معًا في المقارنة الواحدة (السطر المعاد كتابته يُحسب مرتين). بعد ذلك تطلب الأداة تقسيم النص بدل أن يتجمّد التبويب.',
      'يعرض العرض المضمَّن أول 4000 سطر؛ انسخ الرقعة أو نزّلها للحصول على النتيجة كاملة.',
      'نهايات الأسطر في Windows (CRLF) وUnix تُعامَل معاملة واحدة.',
      'مع تفعيل خيارات التجاهل تعرض الرقعة الأسطر التي قورنت، وقد لا تُطبَّق كما هي بأداة patch أو git apply.',
      'يُقرن السطر المحذوف بسطر مضاف مشابه فقط حين يشتركان في قدر كافٍ من النص، وإلا عُرضا حذفًا وإضافة منفصلين.',
    ],
    examples: [
      'تحقّق مما تغيّر بين نسختين من ملف إعدادات قبل النشر.',
      'راجع تعديلات المترجم على مستند عربي أو إنجليزي كلمةً كلمة.',
      'قارن استجابتين من واجهة برمجية بوصفهما JSON مع تجاهل ترتيب المفاتيح.',
    ],
    faq: [
      {
        q: 'هل يُرفع النص الذي ألصقه؟',
        a: 'لا. تجري المقارنة كاملة داخل متصفحك، فتبقى ملفات الإعدادات والعقود واستجابات الواجهات البرمجية على جهازك.',
      },
      {
        q: 'ما صيغة unified diff؟',
        a: 'هي صيغة الرقعة التي يستخدمها git وpatch: بضعة أسطر سياق حول كل تغيير، مع - للأسطر المحذوفة و+ للمضافة، تحت عناوين @@ تذكر أرقام الأسطر.',
      },
      {
        q: 'لماذا يظهر بعض التغيير حذفًا وإضافة منفصلين؟',
        a: 'حين يشترك السطر المحذوف والمضاف في قدر ضئيل من النص، تكون مزاوجتهما صفًا تتلوّن فيه كل الكلمات تقريبًا، وعرضهما منفصلين أوضح.',
      },
      {
        q: 'كيف يعمل وضع JSON؟',
        a: 'يُحلَّل الطرفان وتُرتَّب مفاتيح الكائنات ويُعاد تنسيق JSON بمسافتين قبل مقارنة الأسطر، فلا تظهر إلا تغييرات القيم الفعلية.',
      },
    ],
  },
}

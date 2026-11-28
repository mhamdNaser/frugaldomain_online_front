import type { ToolDetails } from '../types.ts'

export const details: ToolDetails = {
  en: {
    steps: [
      'Paste your Arabic text or open a text file. A sample with typical problems is loaded to start with.',
      'Pick a preset (search index, training set, display cleanup) or tick the operations you want one by one.',
      'Check the result and the list of operations that actually changed something, with the characters each one removed.',
      'Copy the cleaned text or download it as a .txt file.',
    ],
    limits: [
      'Text up to 2,000,000 characters; files up to 5 MB of UTF-8 text (.txt, .md, .csv, .tsv, .json, .jsonl).',
      'Operations are character-level rules: they do not understand grammar, so unifying ta marbuta or hamza can produce misspelled words. Use those for search, not for text people will read.',
      'Diacritic removal covers the standard harakat, superscript alef and Qur’anic annotation marks (U+064B–U+065F, U+0670, U+06D6–U+06ED).',
      'Token counts are an estimate (about ±20%), not a specific model’s tokenizer.',
    ],
    examples: [
      'Stripping tashkeel and tatweel from copied articles before building a search index.',
      'Normalising alef and ya and dropping duplicate lines in an Arabic fine-tuning dataset.',
      'Finding a hidden right-to-left mark that breaks exact-match comparisons.',
      'Converting ١٢٣ to 123 so numbers sort and compare consistently.',
    ],
    faq: [
      {
        q: 'Why normalise Arabic text before indexing or training?',
        a: 'أ, إ, آ and ا are one letter to a reader and four different tokens to a model. A corpus that keeps all four spends capacity on spelling variance, and a search index that keeps them fails to match the same word typed differently.',
      },
      {
        q: 'Should I always remove diacritics?',
        a: 'No. Removing tashkeel cuts the token count and suits ordinary prose, but it is wrong for Qur’anic text, poetry and teaching material, where the marks carry meaning and pronunciation. That is why it is a separate switch.',
      },
      {
        q: 'What are the invisible characters?',
        a: 'Direction marks, zero-width joiners and non-joiners, the byte-order mark and similar format characters. They survive a copy-paste from PDFs and chat apps. This tool lists them by name and count, can show them as codes, and can remove them.',
      },
      {
        q: 'Is my text sent anywhere?',
        a: 'No. Everything runs in your browser; the text never leaves the tab.',
      },
    ],
  },
  ar: {
    steps: [
      'الصق نصّك العربي أو افتح ملفًا نصيًا. يُحمَّل في البداية مثال فيه مشكلات شائعة.',
      'اختر إعدادًا جاهزًا (فهرس بحث، مجموعة تدريب، تنظيف للعرض) أو حدّد العمليات التي تريدها واحدة واحدة.',
      'راجع النتيجة وقائمة العمليات التي غيّرت شيئًا فعلًا، مع عدد الأحرف التي حذفتها كل عملية.',
      'انسخ النص المنظَّف أو نزّله ملفًا بصيغة txt.',
    ],
    limits: [
      'نص حتى 2000000 حرف، وملفات حتى 5 ميغابايت من نص UTF-8 (txt وmd وcsv وtsv وjson وjsonl).',
      'العمليات قواعد على مستوى الحرف ولا تفهم النحو، لذا قد يُنتج توحيد التاء المربوطة أو الهمزة كلمات بإملاء خاطئ. استخدمها للبحث لا لنص سيقرؤه الناس.',
      'يشمل حذف التشكيل الحركات المعتادة والألف الخنجرية وعلامات الضبط القرآنية (U+064B–U+065F وU+0670 وU+06D6–U+06ED).',
      'عدد التوكنات تقديري (بهامش ±20% تقريبًا)، وليس مُرمِّز نموذج بعينه.',
    ],
    examples: [
      'حذف التشكيل والتطويل من مقالات منسوخة قبل بناء فهرس بحث.',
      'توحيد الألف والياء وحذف الأسطر المكرّرة في مجموعة بيانات عربية للضبط الدقيق.',
      'اكتشاف علامة اتجاه خفية تُفسد المقارنات الحرفية.',
      'تحويل ١٢٣ إلى 123 ليتّسق ترتيب الأرقام ومقارنتها.',
    ],
    faq: [
      {
        q: 'لماذا أوحّد النص العربي قبل الفهرسة أو التدريب؟',
        a: 'أ وإ وآ وا حرف واحد لدى القارئ وأربعة توكنات مختلفة لدى النموذج. المدوّنة التي تُبقي الأربعة تنفق سعتها على اختلاف الإملاء، وفهرس البحث الذي يُبقيها يعجز عن مطابقة الكلمة نفسها إذا كُتبت بصورة أخرى.',
      },
      {
        q: 'هل أحذف التشكيل دائمًا؟',
        a: 'لا. حذف التشكيل يخفض عدد التوكنات ويناسب النثر العادي، لكنه خطأ في النص القرآني والشعر والمواد التعليمية حيث تحمل الحركات المعنى والنطق. ولهذا هو خيار مستقل.',
      },
      {
        q: 'ما الأحرف الخفية؟',
        a: 'علامات الاتجاه ومحارف الوصل وعدم الوصل بعرض صفري وعلامة ترتيب البايتات وما شابهها من محارف التنسيق. تنجو من النسخ واللصق من ملفات PDF وتطبيقات المحادثة. تعرضها الأداة باسمها وعددها، ويمكنها إظهارها كرموز أو حذفها.',
      },
      {
        q: 'هل يُرسل نصّي إلى أي مكان؟',
        a: 'لا. كل شيء يعمل داخل متصفحك، والنص لا يغادر التبويب.',
      },
    ],
  },
}

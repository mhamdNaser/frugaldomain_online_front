import type { ToolDetails } from '../types.ts'

export const details: ToolDetails = {
  en: {
    steps: [
      'Pick a prompt from the list, or create a new one. Four starter prompts are included.',
      'Edit the title, tags and text. Write {{ variable }} anywhere in the text to turn it into a field.',
      'Fill in the fields under “Fill and copy” and copy the final prompt.',
      'Use search and tags to find prompts, restore an earlier version if an edit went wrong, and export a JSON file to back up or share the library.',
    ],
    limits: [
      'The library is stored in this browser’s local storage only. Clearing site data or using a private window loses it; export a JSON file to keep a copy.',
      'Up to 500 prompts, 50,000 characters per prompt, 200 characters per title and 20 tags per prompt.',
      'The last 10 versions of each prompt are kept. A version is saved when you leave the text box after changing it, not on every keystroke.',
      'Imports accept JSON files up to 2 MB (an export from this tool, or an array of prompts). Prompts are merged by title, so re-importing does not create duplicates.',
      'Variable names may use letters, digits, _, . and -. Token counts are an estimate (about ±20%).',
    ],
    examples: [
      'A code review prompt with {{language}} and {{diff}} that the whole team reuses.',
      'A support reply prompt that answers in the customer’s language, including Arabic.',
      'Sharing a set of tested prompts with a colleague as one JSON file.',
    ],
    faq: [
      {
        q: 'Where are my prompts stored?',
        a: 'In your browser’s local storage on this device. There is no account and no copy on a server, so they do not follow you to another browser unless you export a JSON file and import it there.',
      },
      {
        q: 'How do variables work?',
        a: 'Write a name between double curly braces, such as {{ topic }}, anywhere in the prompt. It becomes a field. Filled fields are substituted; empty ones stay visible as placeholders so you can see what is missing.',
      },
      {
        q: 'Why keep versions of a prompt?',
        a: 'A small edit can make the output worse in a way you do not notice at once. The previous text is kept and can be restored with one click, and restoring keeps the replaced text as a version too.',
      },
      {
        q: 'Can I share the library with my team?',
        a: 'Yes. Export it as a JSON file and share it like any file. Importing merges by title, so importing the same file twice does not duplicate prompts.',
      },
    ],
  },
  ar: {
    steps: [
      'اختر برومبت من القائمة أو أنشئ واحدًا جديدًا. تتضمّن المكتبة أربعة برومبتات للبدء.',
      'حرّر العنوان والوسوم والنص. اكتب {{ variable }} في أي موضع من النص ليصبح حقلًا.',
      'املأ الحقول في قسم «املأ وانسخ» ثم انسخ البرومبت النهائي.',
      'استخدم البحث والوسوم للعثور على البرومبتات، واستعد نسخة سابقة إن أفسد تعديلٌ ما، وصدّر ملف JSON لنسخ المكتبة احتياطيًا أو مشاركتها.',
    ],
    limits: [
      'تُحفظ المكتبة في التخزين المحلي لهذا المتصفح فقط. مسح بيانات الموقع أو استخدام نافذة خاصة يُفقدها، فصدّر ملف JSON لتحتفظ بنسخة.',
      'حتى 500 برومبت، و50000 حرف لكل برومبت، و200 حرف للعنوان، و20 وسمًا لكل برومبت.',
      'تُحفظ آخر 10 نسخ لكل برومبت. تُحفظ النسخة عند مغادرة مربع النص بعد تعديله، لا مع كل ضغطة مفتاح.',
      'يقبل الاستيراد ملفات JSON حتى 2 ميغابايت (ملف مصدَّر من هذه الأداة أو مصفوفة برومبتات). يُدمج حسب العنوان، فلا تتكرّر البرومبتات عند إعادة الاستيراد.',
      'أسماء المتغيّرات تقبل الحروف اللاتينية والأرقام و_ و. و-. عدد التوكنات تقديري (بهامش ±20% تقريبًا).',
    ],
    examples: [
      'برومبت لمراجعة الشيفرة فيه {{language}} و{{diff}} يعيد الفريق كله استخدامه.',
      'برومبت لردود الدعم يجيب بلغة العميل، ومنها العربية.',
      'مشاركة مجموعة برومبتات مجرّبة مع زميل في ملف JSON واحد.',
    ],
    faq: [
      {
        q: 'أين تُحفظ برومبتاتي؟',
        a: 'في التخزين المحلي لمتصفحك على هذا الجهاز. لا حساب ولا نسخة على خادم، ولهذا لا تنتقل إلى متصفح آخر إلا إذا صدّرت ملف JSON واستوردته هناك.',
      },
      {
        q: 'كيف تعمل المتغيّرات؟',
        a: 'اكتب اسمًا بين قوسين معقوفين مزدوجين، مثل {{ topic }}، في أي موضع من البرومبت فيصبح حقلًا. الحقول المملوءة تُستبدل، والفارغة تبقى ظاهرة كعناصر نائبة لتعرف ما ينقصك.',
      },
      {
        q: 'لماذا أحتفظ بنسخ من البرومبت؟',
        a: 'لأن تعديلًا صغيرًا قد يُفسد المخرجات دون أن تلاحظ فورًا. النص السابق محفوظ ويمكن استعادته بنقرة، والاستعادة نفسها تحفظ النص المستبدَل كنسخة.',
      },
      {
        q: 'هل يمكن مشاركة المكتبة مع الفريق؟',
        a: 'نعم، صدّرها ملف JSON وشاركه كأي ملف. الاستيراد يدمج حسب العنوان، فاستيراد الملف نفسه مرّتين لا يكرّر البرومبتات.',
      },
    ],
  },
}

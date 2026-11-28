import type { ToolDetails } from '../types.ts'

export const details: ToolDetails = {
  en: {
    steps: [
      'Paste your JSONL training data, or open a .jsonl file. A sample with typical mistakes is loaded to start with.',
      'Set the context limit per example if your model’s limit differs from 128,000 tokens.',
      'Read the summary, then filter the line list to errors, warnings or duplicates. Each issue names the line and the message number.',
      'Choose what the cleaned file drops (lines with errors, duplicates) and download or copy it.',
    ],
    limits: [
      'Files up to 20 MB of UTF-8 text; pasted text up to 5,000,000 characters. Files over 1,000,000 characters are checked but not shown in the edit box.',
      'Recognises the chat messages format (system, user, assistant, plus tool, function and developer as warnings) and the legacy prompt/completion format. conversations and text lines are counted but not checked in depth.',
      'Token counts are an estimate by script (about ±20%), not a specific model’s tokenizer.',
      'The line list shows the first 500 lines of the chosen group; the summary and the cleaned file always cover every line.',
      'Duplicates are found by identical text content (whitespace ignored), not by near-duplicate similarity.',
    ],
    examples: [
      'Catching the one malformed line out of 10,000 that would make an OpenAI fine-tuning upload fail.',
      'Removing examples that were exported twice before training.',
      'Checking that every example ends on an assistant turn after a data-cleaning script.',
    ],
    faq: [
      {
        q: 'Why did my fine-tuning upload fail?',
        a: 'Usually because of one line out of thousands: a line that is not valid JSON or not an object, an empty messages array, a missing or unknown role, empty content, or an example with no assistant turn. This page lists each one with its line number.',
      },
      {
        q: 'What is the difference between an error and a warning here?',
        a: 'An error stops the upload. A warning is something providers disagree about, such as tool or developer roles, two turns from the same role in a row, an example that does not end on an assistant turn, or a very short example.',
      },
      {
        q: 'Why do duplicate examples matter?',
        a: 'A duplicated example is trained on twice, which quietly doubles its weight. Duplicates usually come from re-running an export script, so they are found by content, not by line number.',
      },
      {
        q: 'Is my training data uploaded anywhere?',
        a: 'No. The file is read and checked inside your browser tab and nothing is sent to a server.',
      },
    ],
  },
  ar: {
    steps: [
      'الصق بيانات التدريب بصيغة JSONL أو افتح ملفًا بامتداد jsonl. يُحمَّل في البداية مثال فيه أخطاء شائعة.',
      'غيّر حدّ السياق لكل مثال إن كان حدّ نموذجك مختلفًا عن 128000 توكن.',
      'اقرأ الملخص، ثم صفِّ قائمة الأسطر لعرض الأخطاء أو التحذيرات أو المكرّرات. كل مشكلة تذكر رقم السطر ورقم الرسالة.',
      'اختر ما يحذفه الملف المنظَّف (الأسطر التي فيها أخطاء، المكرّرات) ثم نزّله أو انسخه.',
    ],
    limits: [
      'ملفات حتى 20 ميغابايت من نص UTF-8، ونص ملصوق حتى 5000000 حرف. الملفات التي تتجاوز 1000000 حرف تُفحص لكنها لا تُعرض في مربع التحرير.',
      'يتعرّف على صيغة messages للمحادثة (system وuser وassistant، أما tool وfunction وdeveloper فتحذيرات) وعلى صيغة prompt/completion القديمة. أسطر conversations وtext تُعدّ لكنها لا تُفحص بالتفصيل.',
      'عدد التوكنات تقدير حسب نوع الكتابة (بهامش ±20% تقريبًا)، وليس مُرمِّز نموذج بعينه.',
      'تعرض قائمة الأسطر أول 500 سطر من المجموعة المختارة؛ أما الملخص والملف المنظَّف فيشملان كل الأسطر دائمًا.',
      'تُكتشف المكرّرات بتطابق المحتوى النصي (مع تجاهل المسافات)، لا بالتشابه التقريبي.',
    ],
    examples: [
      'اكتشاف السطر المعطوب الوحيد من بين 10000 سطر قبل أن يُفشل رفع ملف الضبط الدقيق إلى OpenAI.',
      'حذف الأمثلة التي صُدّرت مرّتين قبل التدريب.',
      'التأكد من أن كل مثال ينتهي بدور المساعد بعد تشغيل سكربت تنظيف البيانات.',
    ],
    faq: [
      {
        q: 'لماذا فشل رفع ملف الضبط الدقيق؟',
        a: 'في الغالب بسبب سطر واحد من بين آلاف: سطر ليس JSON صالحًا أو ليس كائنًا، أو مصفوفة رسائل فارغة، أو دور ناقص أو غير معروف، أو محتوى فارغ، أو مثال بلا دور للمساعد. تعرض هذه الصفحة كل واحد منها برقم سطره.',
      },
      {
        q: 'ما الفرق بين الخطأ والتحذير هنا؟',
        a: 'الخطأ يوقف الرفع. أما التحذير فهو ما يختلف فيه المزوّدون، مثل دوري tool وdeveloper، أو دورين متتاليين من الجهة نفسها، أو مثال لا ينتهي بدور المساعد، أو مثال قصير جدًا.',
      },
      {
        q: 'لماذا تهمّ الأمثلة المكرّرة؟',
        a: 'المثال المكرّر يُدرَّب عليه مرّتين، فيتضاعف وزنه بصمت. تأتي المكرّرات عادةً من إعادة تشغيل سكربت التصدير، ولهذا تُكتشف بالمحتوى لا برقم السطر.',
      },
      {
        q: 'هل تُرفع بيانات التدريب إلى أي مكان؟',
        a: 'لا. يُقرأ الملف ويُفحص داخل تبويب متصفحك ولا يُرسل شيء إلى أي خادم.',
      },
    ],
  },
}

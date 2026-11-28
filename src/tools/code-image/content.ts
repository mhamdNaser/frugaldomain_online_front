import type { ToolDetails } from '../types.ts'

// Arabic copy adapted from the previous site; have a native speaker review before launch.
export const details: ToolDetails = {
  en: {
    steps: [
      'Paste the code you want to share into the box.',
      'Choose the language for syntax colours and type a window title, usually the file name.',
      'Pick a theme, then adjust padding, text size, line numbers and the window frame.',
      'Select “Download PNG”, or “Copy image” to paste it straight into a chat or slide.',
    ],
    limits: [
      'Up to 20,000 characters and 500 lines. Tabs are drawn as two spaces.',
      'Images are exported at 2× for sharp text; very large images are exported at a lower scale (never below 0.5×) to stay within browser canvas limits.',
      'The highlighter colours strings, comments, numbers and keywords only; it is not a full parser, so unusual syntax may be coloured plainly.',
      'Copying an image to the clipboard needs browser support (current Chrome, Edge and Safari). Where it is missing, the button is hidden and Download still works.',
      'Text uses your device’s monospace font.',
    ],
    examples: [
      'A 12-line JavaScript function on the Midnight theme for a conference slide.',
      'A shell command on the Sky theme with the window frame turned off for a tweet.',
    ],
    faq: [
      {
        q: 'Is my code uploaded?',
        a: 'No. The image is drawn on a canvas in your browser, and the code never leaves your device.',
      },
      {
        q: 'Which languages are highlighted?',
        a: 'JavaScript and TypeScript, JSON, HTML, CSS, PHP, Python and shell. Choose “Plain text” for anything else.',
      },
      {
        q: 'Should I use code images in documentation?',
        a: 'No. Images cannot be copied, searched or read by screen readers. Use them to show code; give readers the text too when they need to run it.',
      },
    ],
  },
  ar: {
    steps: [
      'الصق الكود الذي تريد مشاركته في المربّع.',
      'اختر اللغة لتلوين الصياغة واكتب عنوان النافذة، وهو عادةً اسم الملف.',
      'اختر سمة، ثم اضبط الحشو وحجم النص وأرقام الأسطر وإطار النافذة.',
      'اضغط «نزّل PNG»، أو «انسخ الصورة» للصقها مباشرة في محادثة أو شريحة.',
    ],
    limits: [
      'حتى 20,000 حرف و500 سطر. تُرسم علامات الجدولة كمسافتين.',
      'تُصدَّر الصور بدقة مضاعفة لنص واضح، أما الصور الكبيرة جدًا فتُصدَّر بمقياس أقل (لا يقل عن 0.5×) لتبقى ضمن حدود canvas في المتصفح.',
      'يلوّن الملوِّن السلاسل النصية والتعليقات والأرقام والكلمات المفتاحية فقط، وهو ليس محلّلًا كاملًا، لذا قد تظهر الصياغة غير المعتادة دون تلوين.',
      'نسخ الصورة إلى الحافظة يحتاج إلى دعم المتصفح (الإصدارات الحالية من Chrome وEdge وSafari). عند غيابه يُخفى الزر ويبقى التنزيل متاحًا.',
      'يستخدم النص خط العرض الثابت في جهازك.',
    ],
    examples: [
      'دالة JavaScript من 12 سطرًا بسمة منتصف الليل لشريحة في مؤتمر.',
      'أمر Shell بسمة السماء دون إطار النافذة لمنشور قصير.',
    ],
    faq: [
      {
        q: 'هل يُرفع الكود الخاص بي؟',
        a: 'لا. تُرسم الصورة على لوحة canvas داخل متصفحك، ولا يغادر الكود جهازك.',
      },
      {
        q: 'ما اللغات التي تُلوَّن؟',
        a: 'JavaScript وTypeScript وJSON وHTML وCSS وPHP وPython وShell. اختر «نص عادي» لأي لغة أخرى.',
      },
      {
        q: 'هل أستخدم صور الكود في التوثيق؟',
        a: 'لا. الصور لا تُنسخ ولا يُبحث فيها ولا تقرؤها قارئات الشاشة. استخدمها لعرض الكود، وأعطِ القرّاء النص أيضًا إذا احتاجوا إلى تشغيله.',
      },
    ],
  },
}

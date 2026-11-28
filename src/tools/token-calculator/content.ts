import type { ToolDetails } from '../types.ts'

// Arabic ported from the old site and edited; have a native speaker review before launch.
export const details: ToolDetails = {
  en: {
    steps: [
      'Paste your prompt into the text box, or open a text file. The token estimate updates as you type.',
      'Set how many output tokens a typical reply has and how many calls you make per day. Optionally set the share of input served from a prompt cache.',
      'Compare the cost per call, per day and per month in the table. Sort by price or show only the providers you care about.',
      'Add your own rate for a model that is not listed or a price you negotiated.',
      'Before you budget, get the exact count with the provider snippet at the bottom and check the price on the vendor’s pricing page.',
    ],
    limits: [
      'Token counts are estimates from the mix of scripts in your text (Latin, Arabic, CJK, digits, punctuation), not the vendors’ tokenizers. Expect roughly ±20%; the likely range is shown under the estimate.',
      'Arabic is counted at a lower characters-per-token density than English, because most tokenizers split Arabic into more pieces. Code gets an 8% surcharge.',
      'Prices are a snapshot taken on 2026-09-20 from each provider’s own pricing page and may have changed since. Each provider’s source page is linked. Cloud marketplaces such as Bedrock and Vertex are not covered.',
      'Tiered, promotional and off-peak rates are noted on the row they apply to but not applied automatically. A month is counted as 30 days.',
      'Up to 1,000,000 characters of text, text files up to 5 MB, and up to 10 rates of your own.',
    ],
    examples: [
      'Check whether a 300-page document fits a model’s context window before you send it.',
      'Compare what a support chatbot with 5,000 calls a day would cost on a small model versus a frontier model.',
      'See how much more an Arabic system prompt costs than the same prompt in English.',
    ],
    faq: [
      {
        q: 'Is the token count exact?',
        a: 'No. Every provider uses its own tokenizer, and shipping all of them would make this page megabytes heavier. The calculator estimates from the character mix and shows a likely range. For an exact count, use the provider’s token-counting API; the page has ready snippets.',
      },
      {
        q: 'Why does Arabic text use more tokens?',
        a: 'Most tokenizer vocabularies were built mainly from English text, so Arabic words break into several pieces and diacritics often cost a token each. The same paragraph can cost around 50% more in Arabic, so the calculator counts Arabic separately instead of applying an English ratio.',
      },
      {
        q: 'Are the prices current?',
        a: 'They were read from each provider’s pricing page on 2026-09-20 and are not updated automatically. Model prices change without notice, so verify on the vendor’s pricing page (linked under Sources) before you rely on a figure.',
      },
      {
        q: 'Is my text uploaded?',
        a: 'No. The estimate is calculated in your browser and your text is never sent anywhere.',
      },
    ],
  },
  ar: {
    steps: [
      'الصق البرومبت في مربع النص أو افتح ملفًا نصيًا، ويتحدّث تقدير التوكنات أثناء الكتابة.',
      'حدّد عدد توكنات الردّ المعتاد وعدد الاستدعاءات في اليوم، ويمكنك أيضًا تحديد نسبة المدخلات المقروءة من الذاكرة المؤقتة.',
      'قارن التكلفة لكل استدعاء ويوميًا وشهريًا في الجدول، ورتّب حسب السعر أو اعرض المزوّدين الذين يهمّونك فقط.',
      'أضف سعرك الخاص لنموذج غير مدرج أو لسعر تفاوضت عليه.',
      'قبل اعتماد ميزانية، احصل على العدد الدقيق بمقتطف المزوّد في أسفل الأداة، وتحقّق من السعر في صفحة تسعير المزوّد.',
    ],
    limits: [
      'أعداد التوكنات تقديرية من تركيب أنظمة الكتابة في نصّك (لاتيني، عربي، صيني وياباني وكوري، أرقام، ترقيم)، لا من مرمّزات المزوّدين. توقّع هامشًا نحو ±20%، والمدى المرجّح معروض تحت التقدير.',
      'تُحسب العربية بكثافة أحرف لكل توكن أقل من الإنجليزية، لأن معظم المرمّزات تقسّمها إلى أجزاء أكثر. وتُضاف 8% للشيفرة البرمجية.',
      'الأسعار لقطة أُخذت في 2026-09-20 من صفحة تسعير كل مزوّد، وقد تكون تغيّرت منذ ذلك الحين. صفحة المصدر لكل مزوّد مربوطة. الأسواق السحابية مثل Bedrock وVertex غير مشمولة.',
      'الأسعار المتدرّجة والترويجية وخصومات خارج الذروة مذكورة في صفّ النموذج المعني لكنها لا تُطبَّق تلقائيًا. الشهر محسوب 30 يومًا.',
      'حتى 1,000,000 حرف من النص، وملفات نصية حتى 5 ميغابايت، وحتى 10 أسعار خاصة.',
    ],
    examples: [
      'تأكّد هل يتّسع مستند من 300 صفحة في نافذة سياق نموذج قبل إرساله.',
      'قارن تكلفة روبوت دعم يتلقّى 5000 استدعاء يوميًا على نموذج صغير مقابل نموذج متقدّم.',
      'اعرف كم يكلّف برومبت نظام بالعربية أكثر من البرومبت نفسه بالإنجليزية.',
    ],
    faq: [
      {
        q: 'هل عدد التوكنات دقيق؟',
        a: 'لا. لكل مزوّد مرمّزه الخاص، وتحميلها كلها سيضيف ميغابايتات إلى الصفحة. تقدّر الحاسبة من تركيب الأحرف وتعرض مدى مرجّحًا. وللعدد الدقيق استخدم واجهة عدّ التوكنات لدى المزوّد، وفي الأداة مقتطفات جاهزة.',
      },
      {
        q: 'لماذا تستهلك العربية توكنات أكثر؟',
        a: 'بُنيت معظم مفردات المرمّزات على نصوص إنجليزية أساسًا، فتتفتّت الكلمة العربية إلى عدّة أجزاء، وكثيرًا ما تكلّف علامات التشكيل توكنًا لكل منها. قد تكلّف الفقرة نفسها بالعربية أكثر بنحو 50%، ولهذا تحتسب الحاسبة العربية على حدة.',
      },
      {
        q: 'هل الأسعار محدَّثة؟',
        a: 'قُرئت من صفحة تسعير كل مزوّد في 2026-09-20 ولا تُحدَّث تلقائيًا. أسعار النماذج تتغيّر دون إشعار، فتحقّق منها في صفحة تسعير المزوّد (المربوطة في قسم المصادر) قبل الاعتماد على أي رقم.',
      },
      {
        q: 'هل يُرفع نصّي إلى خادم؟',
        a: 'لا. يُحسب التقدير داخل متصفحك ولا يُرسل نصّك إلى أي مكان.',
      },
    ],
  },
}

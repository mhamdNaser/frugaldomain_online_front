import type { Locale } from '../../i18n.ts'

export interface StarterPrompt {
  title: string
  tags: string[]
  body: string
}

/**
 * The prompts a fresh library starts with. Each shows a different shape: a
 * review prompt, a structured-output prompt, a support reply in the
 * customer's language, and a debugging prompt. Variable names stay in
 * English in both languages so exported libraries stay compatible.
 */
export const STARTERS: Record<Locale, StarterPrompt[]> = {
  en: [
    {
      title: 'Pull request review',
      tags: ['code', 'review'],
      body: `You are reviewing a pull request in a {{language}} codebase.

Diff:
{{diff}}

List only changes that would break an existing caller, with the file and line for each. Ignore style. If nothing would break, say so in one line and stop.`,
    },
    {
      title: 'Extract structured data',
      tags: ['extraction', 'json'],
      body: `Extract the fields below from the text and return JSON only - no prose, no code fence.

Fields: {{fields}}

Rules:
- Use null for anything the text does not state. Never guess.
- Keep the original wording for names and addresses.

Text:
{{text}}`,
    },
    {
      title: "Support reply in the customer's language",
      tags: ['support', 'arabic'],
      body: `You answer support messages for {{company}}.

Reply in the same language the customer wrote in, including Arabic. Keep it under {{max_words}} words. State what happens next and when. Do not apologise more than once.

Customer message:
{{message}}`,
    },
    {
      title: 'Explain this error',
      tags: ['debugging'],
      body: `Here is an error from a {{stack}} application:

{{error}}

Explain in plain language what it means, the two most likely causes given this stack, and the first thing to check for each. Do not suggest changing code you have not seen.`,
    },
  ],
  ar: [
    {
      title: 'مراجعة طلب دمج',
      tags: ['برمجة', 'مراجعة'],
      body: `أنت تراجع طلب دمج (pull request) في مشروع مكتوب بلغة {{language}}.

التغييرات:
{{diff}}

اذكر فقط التغييرات التي قد تكسر استدعاءً قائمًا، مع الملف ورقم السطر لكل منها. تجاهل التنسيق. إن لم يكن هناك ما ينكسر فقل ذلك في سطر واحد وتوقّف.`,
    },
    {
      title: 'استخراج بيانات منظّمة',
      tags: ['استخراج', 'json'],
      body: `استخرج الحقول التالية من النص وأعد JSON فقط، دون شرح ودون كتلة شيفرة.

الحقول: {{fields}}

القواعد:
- استخدم null لكل ما لا يذكره النص صراحة. لا تخمّن أبدًا.
- احتفظ بالصياغة الأصلية للأسماء والعناوين.

النص:
{{text}}`,
    },
    {
      title: 'ردّ دعم بلغة العميل',
      tags: ['دعم', 'عربي'],
      body: `أنت تجيب عن رسائل الدعم لشركة {{company}}.

ردّ باللغة التي كتب بها العميل، عربية كانت أو غيرها. لا تتجاوز {{max_words}} كلمة. اذكر ما سيحدث بعد ذلك ومتى. لا تعتذر أكثر من مرة.

رسالة العميل:
{{message}}`,
    },
    {
      title: 'اشرح هذا الخطأ',
      tags: ['تصحيح أخطاء'],
      body: `هذا خطأ من تطبيق مبني بـ {{stack}}:

{{error}}

اشرح بلغة بسيطة ما يعنيه، وأرجح سببين له في هذه البيئة، وأول ما يجب فحصه لكل سبب. لا تقترح تعديل شيفرة لم ترها.`,
    },
  ],
}

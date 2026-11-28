import type { ToolDetails } from '../types.ts'

// Arabic ported from the old site and edited; have a native speaker review before launch.
export const details: ToolDetails = {
  en: {
    steps: [
      'Pick a preset close to your stack (Laravel + React, Next.js, Python service) or start from scratch.',
      'Fill in the project name, package manager and the exact commands to install, run, test, lint, build and type-check.',
      'Describe the folder layout, tick the common rules that apply and add rules specific to your repository, one per line.',
      'Choose the output format: AGENTS.md, CLAUDE.md, .cursorrules or GitHub Copilot instructions. The preview updates as you type.',
      'Copy the file or download it, and save it at the path shown under the format.',
    ],
    limits: [
      'The generated file is always in English, the language coding agents follow most reliably. The form itself is available in English and Arabic.',
      'Fields are capped: 100 characters for the project name, 300 for the summary and each command, 5,000 for the layout, rules and testing notes.',
      'Empty fields are left out of the file. Single-line fields have line breaks removed so they cannot break the Markdown.',
      'The token count under the preview is an estimate, not a vendor tokenizer count.',
      'The four formats share the same facts. AGENTS.md and CLAUDE.md add a short closing checklist; .cursorrules uses plain directives.',
    ],
    examples: [
      'Tell an agent to use pnpm, run “pnpm typecheck” before finishing, and never edit generated Prisma files.',
      'Give a Laravel repository a CLAUDE.md that forbids changing an existing API response shape.',
      'Keep the same rules for teammates on Cursor and Copilot by downloading .cursorrules and copilot-instructions.md from one form.',
    ],
    faq: [
      {
        q: 'What is an AGENTS.md file?',
        a: 'A Markdown file in the repository root that tells a coding agent how to work there: which package manager to use, the exact test command, which folders are generated and what it must not touch. The agent reads it at the start of a session, like a new teammate reads the contributing guide.',
      },
      {
        q: 'What should I leave out?',
        a: 'Generic advice such as “write clean code” or “follow best practices”. It costs tokens on every session and changes nothing. A rule worth writing describes a mistake that has actually happened.',
      },
      {
        q: 'Is AGENTS.md the same as CLAUDE.md or .cursorrules?',
        a: 'The content is nearly the same; the file name and a few tool-specific conventions differ. Pick the format your tool expects and the generator writes the same answers in that shape.',
      },
      {
        q: 'Is anything uploaded?',
        a: 'No. The file is built in your browser and downloaded directly from it.',
      },
    ],
  },
  ar: {
    steps: [
      'اختر قالبًا قريبًا من بيئتك التقنية (Laravel + React أو Next.js أو خدمة Python) أو ابدأ من الصفر.',
      'املأ اسم المشروع ومدير الحزم والأوامر الدقيقة للتثبيت والتشغيل والاختبار والفحص والبناء وفحص الأنواع.',
      'صِف هيكل المجلدات، وحدّد القواعد الشائعة التي تنطبق، وأضف قواعد خاصة بمستودعك، قاعدة في كل سطر.',
      'اختر صيغة المخرجات: AGENTS.md أو CLAUDE.md أو .cursorrules أو تعليمات GitHub Copilot. تتحدّث المعاينة أثناء الكتابة.',
      'انسخ الملف أو نزّله، واحفظه في المسار المعروض تحت الصيغة.',
    ],
    limits: [
      'الملف المولَّد بالإنجليزية دائمًا، وهي اللغة التي تتّبعها وكلاء البرمجة بأعلى موثوقية. أما النموذج نفسه فمتاح بالعربية والإنجليزية.',
      'للحقول حدود: 100 حرف لاسم المشروع، و300 للملخّص ولكل أمر، و5000 لهيكل المشروع والقواعد وملاحظات الاختبار.',
      'الحقول الفارغة لا تظهر في الملف. وتُزال فواصل الأسطر من الحقول ذات السطر الواحد كي لا تُفسد تنسيق Markdown.',
      'عدد التوكنات تحت المعاينة تقدير، لا عدّ بمرمّز المزوّد.',
      'الصيغ الأربع تحمل الحقائق نفسها. يضيف AGENTS.md وCLAUDE.md قائمة تحقّق ختامية قصيرة، ويستخدم .cursorrules توجيهات بسيطة.',
    ],
    examples: [
      'أخبر الوكيل أن يستخدم pnpm، وأن يشغّل «pnpm typecheck» قبل الانتهاء، وألّا يعدّل ملفات Prisma المولَّدة أبدًا.',
      'امنح مستودع Laravel ملف CLAUDE.md يمنع تغيير شكل استجابة واجهة قائمة.',
      'وحّد القواعد لزملائك على Cursor وCopilot بتنزيل .cursorrules وcopilot-instructions.md من نموذج واحد.',
    ],
    faq: [
      {
        q: 'ما هو ملف AGENTS.md؟',
        a: 'ملف Markdown في جذر المستودع يخبر وكيل البرمجة كيف يعمل داخله: أي مدير حزم يستخدم، وأمر الاختبار بالضبط، وأي المجلدات مولَّدة، وما الذي يجب ألّا يلمسه. يقرؤه الوكيل في بداية الجلسة كما يقرأ زميل جديد دليل المساهمة.',
      },
      {
        q: 'ما الذي يجب ألّا أكتبه فيه؟',
        a: 'التعليمات العامة مثل «اكتب شيفرة نظيفة» أو «اتّبع أفضل الممارسات». تكلّف توكنات في كل جلسة ولا تغيّر شيئًا. القاعدة التي تستحق الكتابة هي التي تصف خطأً وقع فعلًا.',
      },
      {
        q: 'هل AGENTS.md هو نفسه CLAUDE.md أو .cursorrules؟',
        a: 'المحتوى متقارب إلى حد بعيد، والاختلاف في اسم الملف وبعض الأعراف الخاصة بكل أداة. اختر الصيغة التي تتوقّعها أداتك وسيكتب المولّد الإجابات نفسها بتلك الصيغة.',
      },
      {
        q: 'هل يُرفع أي شيء؟',
        a: 'لا. يُبنى الملف داخل متصفحك ويُنزَّل منه مباشرة.',
      },
    ],
  },
}

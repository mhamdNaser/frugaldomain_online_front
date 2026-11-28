import type { Locale } from '../../i18n.ts'
import type { CommandKey, FormatId, PresetId } from './generate.ts'

const en = {
  presets: 'Start from a preset',
  presetsHint:
    'Fills the form with a typical stack. You can edit everything; this replaces what you typed.',
  formTitle: 'What the agent cannot guess',
  formHint:
    'Everything here ends up in the file. Leave a field empty to leave the line out. The file itself is written in English.',
  project: 'Project',
  projectName: 'Project name',
  manager: 'Package manager',
  managerHint: 'Agents often guess this wrong.',
  summary: 'One line about the project',
  stack: 'Stack',
  commands: 'Commands',
  commandsHint: 'The exact line you would type, not a description of it.',
  layout: 'Layout',
  layoutHint: 'Folders the agent should know about, generated ones especially.',
  rules: 'Rules',
  rulesHint: 'A rule worth writing is one that has already gone wrong.',
  commonRules: 'Common rules',
  ownRules: 'Rules specific to this repository',
  ownRulesHint: 'One per line.',
  testing: 'Testing notes (optional)',
  testingHint: 'How tests are organised and what needs one.',
  fileTitle: 'The file',
  format: 'Output format',
  saveAs: 'Save as',
  preview: 'Preview of {name}',
  weight:
    '{lines} lines · {chars} characters · ≈ {tokens} tokens, read on every session (estimate)',
  copyFile: 'Copy file',
  download: 'Download {name}',
}

export type AgentsKey = keyof typeof en

const ar: Record<AgentsKey, string> = {
  presets: 'ابدأ من قالب جاهز',
  presetsHint:
    'يملأ النموذج ببيئة تقنية شائعة، ويمكنك تعديل كل شيء. يستبدل ما كتبته.',
  formTitle: 'ما لا يستطيع الوكيل تخمينه',
  formHint:
    'كل ما تكتبه هنا يصل إلى الملف. اترك الحقل فارغًا ليُحذف سطره. الملف نفسه يُكتب بالإنجليزية.',
  project: 'المشروع',
  projectName: 'اسم المشروع',
  manager: 'مدير الحزم',
  managerHint: 'كثيرًا ما يخطئ الوكلاء في تخمينه.',
  summary: 'سطر واحد عن المشروع',
  stack: 'البيئة التقنية',
  commands: 'الأوامر',
  commandsHint: 'السطر الذي تكتبه بالضبط، لا وصفًا له.',
  layout: 'هيكل المشروع',
  layoutHint: 'المجلدات التي يجب أن يعرفها الوكيل، وخاصة المولَّدة تلقائيًا.',
  rules: 'القواعد',
  rulesHint: 'القاعدة التي تستحق الكتابة هي التي سبق أن أخطأ فيها أحد.',
  commonRules: 'قواعد شائعة',
  ownRules: 'قواعد خاصة بهذا المستودع',
  ownRulesHint: 'قاعدة في كل سطر.',
  testing: 'ملاحظات الاختبار (اختياري)',
  testingHint: 'كيف تُنظَّم الاختبارات، وما الذي يحتاج اختبارًا.',
  fileTitle: 'الملف',
  format: 'صيغة المخرجات',
  saveAs: 'احفظه باسم',
  preview: 'معاينة {name}',
  weight: '{lines} سطر · {chars} حرف · ≈ {tokens} توكن تُقرأ في كل جلسة (تقدير)',
  copyFile: 'نسخ الملف',
  download: 'تنزيل {name}',
}

const dictionaries: Record<Locale, Record<AgentsKey, string>> = { en, ar }

export function am(
  locale: Locale,
  key: AgentsKey,
  vars: Record<string, string | number> = {},
): string {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (m, name) =>
    name in vars ? String(vars[name]) : m,
  )
}

export const presetLabel: Record<PresetId, Record<Locale, string>> = {
  'laravel-react': { en: 'Laravel + React', ar: 'Laravel + React' },
  nextjs: { en: 'Next.js app', ar: 'تطبيق Next.js' },
  'python-api': { en: 'Python service', ar: 'خدمة Python' },
  blank: { en: 'Start from scratch', ar: 'البدء من الصفر' },
}

export const commandLabel: Record<CommandKey, Record<Locale, string>> = {
  install: { en: 'Install', ar: 'التثبيت' },
  dev: { en: 'Run locally', ar: 'التشغيل محليًا' },
  test: { en: 'Test', ar: 'الاختبار' },
  lint: { en: 'Lint', ar: 'الفحص' },
  build: { en: 'Build', ar: 'البناء' },
  typecheck: { en: 'Type check', ar: 'فحص الأنواع' },
}

export const commandPlaceholder: Record<CommandKey, string> = {
  install: 'npm install',
  dev: 'npm run dev',
  test: 'npm test',
  lint: 'npm run lint',
  build: 'npm run build',
  typecheck: 'npx tsc --noEmit',
}

export const conventionLabel: Record<string, Record<Locale, string>> = {
  'no-comments-noise': {
    en: 'Comments explain why, never what the code already says',
    ar: 'التعليقات تشرح السبب، لا ما تقوله الشيفرة أصلًا',
  },
  'match-style': {
    en: "Match the surrounding file's style rather than a personal preference",
    ar: 'اتّبع أسلوب الملف المحيط بدل التفضيل الشخصي',
  },
  'small-diffs': {
    en: 'Keep diffs minimal — do not reformat untouched lines',
    ar: 'أبقِ التغييرات في حدّها الأدنى ولا تُعِد تنسيق أسطر لم تُمسّ',
  },
  'no-new-deps': {
    en: 'Do not add a dependency without asking',
    ar: 'لا تُضِف اعتمادية دون أن تسأل',
  },
  'tests-with-changes': {
    en: 'Every behaviour change comes with a test',
    ar: 'كل تغيير في السلوك يرافقه اختبار',
  },
  'no-any': {
    en: 'No `any` in TypeScript — type it or narrow it',
    ar: 'لا `any` في TypeScript: حدّد النوع أو ضيّقه',
  },
  'named-exports': {
    en: 'Named exports, not default exports',
    ar: 'تصديرات مسمّاة لا تصديرات افتراضية',
  },
  'logical-css': {
    en: 'Logical CSS properties so RTL works',
    ar: 'خصائص CSS المنطقية كي يعمل الاتجاه من اليمين إلى اليسار',
  },
  a11y: {
    en: 'Every control is keyboard reachable and labelled',
    ar: 'كل عنصر تحكّم يمكن بلوغه بلوحة المفاتيح وله تسمية',
  },
  'no-secrets': {
    en: 'Never commit secrets or .env files',
    ar: 'لا تُودِع أسرارًا أو ملفات .env أبدًا',
  },
}

export const formatNote: Record<FormatId, Record<Locale, string>> = {
  agents: {
    en: 'Read by many coding agents, such as Codex and Cursor. Put it in the repository root. Write this one first.',
    ar: 'يقرؤه كثير من وكلاء البرمجة، مثل Codex وCursor. ضعه في جذر المستودع، وابدأ به أولًا.',
  },
  claude: {
    en: 'Claude Code reads this on every session, from the repository root or .claude/CLAUDE.md. It can simply say: see AGENTS.md.',
    ar: 'يقرؤه Claude Code في كل جلسة من جذر المستودع أو من .claude/CLAUDE.md، ويكفي أن يقول: راجع AGENTS.md.',
  },
  cursor: {
    en: 'Cursor’s legacy rules file in the repository root. Newer versions also read .cursor/rules/*.mdc.',
    ar: 'ملف القواعد القديم الخاص بـ Cursor في جذر المستودع. والإصدارات الأحدث تقرأ أيضًا .cursor/rules/*.mdc.',
  },
  copilot: {
    en: 'GitHub Copilot picks this up from the .github folder.',
    ar: 'يلتقطه GitHub Copilot من مجلد .github.',
  },
}

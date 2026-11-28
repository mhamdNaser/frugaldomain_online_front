import type { ToolMeta } from '../types.ts'

export const meta: ToolMeta = {
  category: 'frontend',
  icon: 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16',
  text: {
    en: {
      name: 'SVG toolkit',
      title: 'SVG Optimizer & Converter — JSX, Vue, PNG, Data URI',
      description:
        'Minify and clean SVG files, strip scripts and editor junk, then convert to React, Vue, Flutter, Android XML, a data URI or PNG. Free, in your browser.',
      h1: 'SVG optimizer and converter',
      intro:
        'Strip comments, metadata and drawing-app leftovers out of an SVG, round its numbers and see how many bytes you saved. Then take it out as a React, Vue, React Native, Flutter or Android component, a data URI, CSS or a PNG. Nothing is uploaded.',
    },
    ar: {
      name: 'أدوات SVG',
      title: 'تحسين وضغط SVG وتحويله إلى JSX وVue وPNG',
      description:
        'صغّر ملفات SVG ونظّفها من السكربتات وبقايا برامج الرسم، ثم حوّلها إلى React أو Vue أو Flutter أو Android XML أو data URI أو PNG. مجانًا وداخل متصفحك.',
      h1: 'تحسين ملفات SVG وتحويلها',
      intro:
        'أزل من ملف SVG التعليقات والبيانات الوصفية وبقايا برامج الرسم، وقرّب أرقامه، وشاهد كم بايتًا وفّرت. ثم صدّره مكوّنًا لـ React أو Vue أو React Native أو Flutter أو Android، أو data URI أو CSS أو صورة PNG. لا يُرفع أي شيء.',
    },
  },
}

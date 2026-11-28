import type { ToolMeta } from '../types.ts'

export const meta: ToolMeta = {
  category: 'ai',
  icon: 'M4 5h16v11H8l-4 4zM8 9h2M12 9h4M8 12h5',
  text: {
    en: {
      name: 'Token and cost calculator',
      title: 'Token Calculator — Estimate LLM Tokens and API Cost',
      description:
        'Estimate tokens for any prompt and compare API cost across Claude, GPT, Gemini, Grok, DeepSeek and more. Arabic-aware, free, runs in your browser.',
      h1: 'Token and cost calculator',
      intro:
        'Paste a prompt to estimate its tokens, check it fits each model’s context window, and compare the cost per call, per day and per month. Counts are estimates, not the vendors’ tokenizers, and your text never leaves the browser.',
    },
    ar: {
      name: 'حاسبة التوكنات والتكلفة',
      title: 'حاسبة التوكنات — تقدير توكنات النماذج وتكلفة الواجهات',
      description:
        'قدّر عدد توكنات أي برومبت وقارن تكلفته عبر Claude وGPT وGemini وGrok وDeepSeek وغيرها. تحتسب العربية على حدة، مجانية وتعمل داخل متصفحك.',
      h1: 'حاسبة التوكنات والتكلفة',
      intro:
        'الصق برومبت لتقدير عدد توكناته، وتعرف هل يتّسع في نافذة سياق كل نموذج، وتقارن تكلفته لكل استدعاء ويوميًا وشهريًا. الأعداد تقديرية لا من مرمّزات المزوّدين، ونصّك لا يغادر المتصفح.',
    },
  },
}

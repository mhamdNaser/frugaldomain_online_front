import type { Locale } from '../i18n.ts'

/**
 * AI tools: announced as "coming soon" on the home page only. They have no page,
 * no link and no sitemap entry until they really work (no thin/placeholder pages).
 * To launch one: add its content to tools.ts + tool-slugs.json and remove it here.
 */
export const upcomingTools: Record<
  Locale,
  { id: string; name: string; summary: string }[]
> = {
  en: [
    {
      id: 'text-rewriter',
      name: 'AI text rewriter',
      summary:
        'Rewrite a paragraph to be clearer, shorter, more formal or friendlier, in Arabic or English.',
    },
  ],
  ar: [
    {
      id: 'text-rewriter',
      name: 'إعادة صياغة النصوص بالذكاء الاصطناعي',
      summary:
        'أعد صياغة فقرة لتصبح أوضح أو أقصر أو أكثر رسمية أو ودًّا، بالعربية أو الإنجليزية.',
    },
  ],
}

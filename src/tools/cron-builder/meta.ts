import type { ToolMeta } from '../types.ts'

export const meta: ToolMeta = {
  category: 'data',
  icon: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
  text: {
    en: {
      name: 'Cron expression builder',
      title: 'Cron Expression Builder & Explainer with Next Runs',
      description:
        'Build or paste a cron expression, read it in plain English and Arabic, and see the next run times in your time zone or UTC. Free, in your browser.',
      h1: 'Cron expression builder',
      intro:
        'Write a cron schedule from presets or field by field, check what it means in plain words, and confirm it against the exact dates and times it will run next. Everything runs in your browser; nothing is uploaded.',
    },
    ar: {
      name: 'باني تعبير cron',
      title: 'باني تعبير cron وشارحه مع مواعيد التشغيل القادمة',
      description:
        'ابنِ تعبير cron أو الصقه، واقرأ معناه بالعربية والإنجليزية، وشاهد مواعيد تشغيله القادمة بتوقيتك أو بتوقيت UTC. مجاني ويعمل داخل متصفحك.',
      h1: 'باني تعبير cron',
      intro:
        'اكتب جدولة cron من القوالب الجاهزة أو حقلًا حقلًا، واقرأ معناها بكلمات واضحة، ثم طابقها مع التواريخ والأوقات الفعلية التي ستعمل فيها. كل شيء يعمل داخل متصفحك ولا يُرفع أي شيء.',
    },
  },
}

import type { ToolMeta } from '../types.ts'

export const meta: ToolMeta = {
  category: 'frontend',
  icon: 'M3 5h18v14H3zM7 10h10M7 14h6',
  text: {
    en: {
      name: 'OG image generator',
      title: 'Open Graph Image Generator — Social Preview Cards',
      description:
        'Create a 1200×630 Open Graph image from a title and subtitle, with themes, Arabic support and ready meta tags. Free, drawn in your browser, nothing uploaded.',
      h1: 'Open Graph image generator',
      intro:
        'A page without an og:image shows a blank card wherever it is shared. Type a title and subtitle, pick a theme and size, and download a PNG social preview with the meta tags to paste beside it. Arabic titles are laid out right to left.',
    },
    ar: {
      name: 'مولّد صور المشاركة',
      title: 'مولّد صور Open Graph لبطاقات المشاركة',
      description:
        'أنشئ صورة Open Graph بمقاس 1200×630 من عنوان وعنوان فرعي، مع سمات ودعم كامل للعربية ووسوم meta جاهزة. مجانًا، تُرسم في متصفحك دون رفع أي شيء.',
      h1: 'مولّد صور Open Graph',
      intro:
        'الصفحة التي بلا og:image تظهر ببطاقة فارغة أينما شوركت. اكتب عنوانًا وعنوانًا فرعيًا، واختر سمة ومقاسًا، ونزّل صورة معاينة PNG مع وسوم meta للصقها بجانبها. العناوين العربية تُرتَّب من اليمين إلى اليسار.',
    },
  },
}

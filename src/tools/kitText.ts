import type { Locale } from '../i18n.ts'

const strings = {
  en: {
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'Copy failed. Select the text and copy it manually.',
    chooseFile: 'Choose a file',
    dropHint: 'or drop it here',
  },
  ar: {
    copy: 'نسخ',
    copied: 'تم النسخ',
    copyFailed: 'تعذّر النسخ. حدّد النص وانسخه يدويًا.',
    chooseFile: 'اختر ملفًا',
    dropHint: 'أو أفلته هنا',
  },
} as const

export const kitText = (locale: Locale) => strings[locale]

/** Props for the panel of the tab `value` rendered by <Tabs id={id}>. */
export const tabPanelProps = (id: string, value: string) => ({
  role: 'tabpanel' as const,
  id: `${id}-panel-${value}`,
  'aria-labelledby': `${id}-tab-${value}`,
  tabIndex: 0,
})

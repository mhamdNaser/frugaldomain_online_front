import type { Locale } from '../../i18n.ts'

// Wheel-only strings live here so they ship in the wheel chunk, not the main bundle.
const en = {
  badgeFair: 'Verifiable fairness',
  badgePrivate: 'Nothing uploaded',
  badgeElimination: 'Elimination mode',
  badgeWeights: 'Weighted entries',
  spin: 'Spin the wheel',
  spinning: 'Spinning…',
  spaceHint: 'Press Space to spin',
  wheelLabel: 'Wheel with {count} entries',
  needTwo: 'Add at least 2 entries to spin.',
  winner: 'Winner',
  removeWinner: 'Remove from wheel',
  spinAgain: 'Spin again',
  tabEntries: 'Entries',
  tabOptions: 'Options',
  tabHistory: 'History',
  tabFairness: 'Fairness',
  addPlaceholder: 'Add an entry…',
  add: 'Add',
  removeEntry: 'Remove {label}',
  weightOf: 'Weight of {label}',
  count: '{count} of {max} entries',
  editAsText: 'Edit as text',
  doneEditing: 'Apply list',
  textHelp: 'One entry per line.',
  shuffle: 'Shuffle',
  sort: 'Sort A–Z',
  dedupe: 'Remove duplicates',
  clear: 'Clear',
  restore: 'Restore removed entries',
  optElimination: 'Elimination mode: remove each winner automatically',
  optWeights: 'Weighted entries: bigger weight, bigger slice',
  optSound: 'Tick sound while spinning',
  optDuration: 'Spin duration: {s} s',
  shareLink: 'Copy share link',
  linkCopied:
    'Link copied. The list is inside the link, nothing is stored on our server.',
  copyFailed: 'Could not copy. Select the address bar and copy it manually.',
  historyEmpty: 'No spins yet.',
  copyResults: 'Copy results',
  clearHistory: 'Clear history',
  fairIntro:
    'Each spin uses a fresh 32-byte random seed from your browser’s cryptographic generator. Before the wheel stops you see the seed’s SHA-256 fingerprint; afterwards the seed itself. The winner is computed from the seed and the exact list, so anyone can check it.',
  fairNone: 'Spin once to see the proof for that spin.',
  commitment: 'Fingerprint shown before the result (SHA-256 of seed)',
  seed: 'Seed (revealed after the spin)',
  listFingerprint: 'List fingerprint',
  verify: 'Verify this result',
  verified:
    'Verified: the seed matches its fingerprint and produces this winner.',
  notVerified: 'Verification failed.',
}

export type WheelKey = keyof typeof en

const ar: Record<WheelKey, string> = {
  badgeFair: 'عدالة قابلة للتحقق',
  badgePrivate: 'لا شيء يُرفع',
  badgeElimination: 'وضع الإقصاء',
  badgeWeights: 'أوزان للخيارات',
  spin: 'أدر العجلة',
  spinning: 'تدور…',
  spaceHint: 'اضغط مفتاح المسافة للتدوير',
  wheelLabel: 'عجلة فيها {count} خيارات',
  needTwo: 'أضف خيارين على الأقل للتدوير.',
  winner: 'الفائز',
  removeWinner: 'احذفه من العجلة',
  spinAgain: 'أدر مرة أخرى',
  tabEntries: 'الخيارات',
  tabOptions: 'الإعدادات',
  tabHistory: 'السجل',
  tabFairness: 'العدالة',
  addPlaceholder: 'أضف خيارًا…',
  add: 'أضف',
  removeEntry: 'احذف {label}',
  weightOf: 'وزن {label}',
  count: '{count} من {max} خيار',
  editAsText: 'تحرير كنص',
  doneEditing: 'طبّق القائمة',
  textHelp: 'خيار واحد في كل سطر.',
  shuffle: 'خلط',
  sort: 'ترتيب أبجدي',
  dedupe: 'حذف المكرر',
  clear: 'مسح',
  restore: 'استعادة المحذوفين',
  optElimination: 'وضع الإقصاء: احذف كل فائز تلقائيًا',
  optWeights: 'أوزان الخيارات: وزن أكبر يعني شريحة أكبر',
  optSound: 'صوت نقرات أثناء الدوران',
  optDuration: 'مدة الدوران: {s} ثانية',
  shareLink: 'انسخ رابط المشاركة',
  linkCopied:
    'تم نسخ الرابط. القائمة داخل الرابط نفسه، ولا يُخزَّن شيء على خادمنا.',
  copyFailed: 'تعذّر النسخ. انسخ العنوان من شريط المتصفح يدويًا.',
  historyEmpty: 'لا توجد دورات بعد.',
  copyResults: 'انسخ النتائج',
  clearHistory: 'امسح السجل',
  fairIntro:
    'كل دورة تستخدم بذرة عشوائية جديدة من 32 بايت من المولّد التشفيري في متصفحك. قبل أن تتوقف العجلة تظهر بصمة SHA-256 للبذرة، وبعدها تظهر البذرة نفسها. الفائز يُحسب من البذرة والقائمة نفسها، فيمكن لأي شخص التحقق منه.',
  fairNone: 'أدر العجلة مرة لترى الإثبات الخاص بها.',
  commitment: 'البصمة المعروضة قبل النتيجة (SHA-256 للبذرة)',
  seed: 'البذرة (تظهر بعد الدوران)',
  listFingerprint: 'بصمة القائمة',
  verify: 'تحقّق من هذه النتيجة',
  verified: 'تم التحقق: البذرة تطابق بصمتها وتُنتج هذا الفائز.',
  notVerified: 'فشل التحقق.',
}

const dictionaries: Record<Locale, Record<WheelKey, string>> = { en, ar }

export function w(
  locale: Locale,
  key: WheelKey,
  vars: Record<string, string | number> = {},
) {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (m, name) =>
    name in vars ? String(vars[name]) : m,
  )
}

export const sampleEntries: Record<Locale, string[]> = {
  en: ['Max', 'Anna', 'Lisa', 'Tom', 'Sarah', 'Ben'],
  ar: ['أحمد', 'سارة', 'ليلى', 'عمر', 'نور', 'يوسف'],
}

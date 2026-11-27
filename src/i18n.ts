export const locales = ['en', 'ar'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'en'

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value)

export const dirOf = (locale: Locale): 'ltr' | 'rtl' =>
  locale === 'ar' ? 'rtl' : 'ltr'

const en = {
  siteName: 'Frugal Domain Online',
  skipToContent: 'Skip to content',
  home: 'Home',
  breadcrumb: 'Breadcrumb',
  tools: 'Tools',
  switchLanguage: 'العربية',
  homeTitle: 'Free online tools that run in your browser',
  homeDescription:
    'Compress images and create QR codes for free. Every tool runs in your browser, so your files are never uploaded to a server.',
  homeIntro:
    'Practical tools for everyday tasks. They work on your device, cost nothing and need no account.',
  allTools: 'All tools',
  aiToolsTitle: 'AI tools',
  comingSoon: 'Coming soon',
  consentTitle: 'Help us improve the site',
  consentBody:
    'May we use Google Analytics cookies to count visits and see which tools are useful? No advertising, and the tools work the same either way.',
  consentAccept: 'Allow analytics',
  consentDecline: 'No thanks',
  cookieSettings: 'Cookie settings',
  openTool: 'Open tool',
  howToUse: 'How to use it',
  formatsAndLimits: 'Supported formats and limits',
  examples: 'Examples',
  faq: 'Frequently asked questions',
  relatedTools: 'Related tools',
  loadingTool: 'Loading tool…',
  notFoundTitle: 'Page not found',
  notFoundBody: 'The page you are looking for does not exist or has moved.',
  footer: 'Your files stay on your device.',
  // QR
  qrInputLabel: 'Text or link to encode',
  qrEmpty: 'Type some text or a link to generate a QR code.',
  qrTooLong: 'Text is too long. The limit is {max} characters.',
  qrPreviewLabel: 'QR code preview',
  qrDownloadSvg: 'Download SVG',
  qrDownloadPng: 'Download PNG',
  qrCharCount: '{count} / {max} characters',
  // Image compressor
  imgChoose: 'Choose an image',
  imgHint: 'JPEG, PNG or WebP, up to {maxMb} MB.',
  imgFormat: 'Output format',
  imgQuality: 'Quality',
  imgMaxWidth: 'Maximum width in pixels (optional)',
  imgCompress: 'Compress image',
  imgWorking: 'Compressing…',
  imgEmpty: 'No image selected yet.',
  imgErrUnsupported:
    'This file is not a JPEG, PNG or WebP image. Please choose another file.',
  imgErrTooLarge: 'This file is larger than {maxMb} MB.',
  imgErrTooManyPixels:
    'This image is too large to process in the browser (over {maxMp} megapixels).',
  imgErrFailed: 'The image could not be processed. Please try another file.',
  imgErrNoSupport:
    'Your browser does not support in-browser image processing. Please update it.',
  imgResult: 'Original {before} → compressed {after} ({change})',
  imgBigger:
    'The result is larger than the original. Try a lower quality or WebP.',
  imgDownload: 'Download compressed image',
  // Account
  navAbout: 'About',
  navFaq: 'FAQ',
  navContact: 'Contact',
  footerTools: 'Tools',
  footerSite: 'Frugal Domain',
  footerLegal: 'Legal',
  footerFollow: 'Follow the developer',
  privacyLink: 'Privacy policy',
  termsLink: 'Terms of service',
  lastUpdated: 'Last updated: {date}',
  copyright: '© {year} Frugal Domain Online',
  contactOther: 'Other ways to reach us',
  contactEmail: 'Email',
  fieldSubject: 'Subject',
  fieldMessage: 'Message',
  messageHint: 'At least 10 characters.',
  submitContact: 'Send message',
  contactSent:
    'Thanks, your message was sent. We will reply to your email as soon as we can.',
  sendAnother: 'Send another message',
  account: 'Account',
  accountTitle: 'My account',
  accountDescription: 'Manage your account and the tools you saved.',
  loginTitle: 'Sign in',
  registerTitle: 'Create an account',
  forgotTitle: 'Forgot your password?',
  resetTitle: 'Choose a new password',
  fieldName: 'Name',
  fieldEmail: 'Email',
  fieldPassword: 'Password',
  fieldPasswordConfirm: 'Confirm password',
  passwordHint: 'At least 10 characters.',
  fieldInvalid: 'Please check this field.',
  submitLogin: 'Sign in',
  submitRegister: 'Create account',
  submitForgot: 'Send reset link',
  submitReset: 'Save new password',
  working: 'Please wait…',
  noAccount: 'New here? Create an account',
  haveAccount: 'Already have an account? Sign in',
  forgotLink: 'Forgot your password?',
  errInvalidCredentials: 'Email or password is incorrect.',
  errTooMany: 'Too many attempts. Please wait a minute and try again.',
  errGeneric: 'Something went wrong. Please try again.',
  errNetwork: 'Could not reach the server. Check your connection.',
  errInvalidReset:
    'This reset link is invalid or has expired. Request a new one.',
  errResetMissing: 'Open this page from the link in your email.',
  forgotSent: 'If that email has an account, a reset link is on its way.',
  resetDone: 'Your password was changed. You can now sign in.',
  verifiedNotice: 'Thanks, your email address is verified.',
  unverifiedNotice: 'Please verify your email address. Check your inbox.',
  resendVerification: 'Resend verification email',
  verificationSent: 'Verification email sent.',
  signedInAs: 'Signed in as {name} ({email})',
  favoritesTitle: 'Saved tools',
  favoritesEmpty: 'You have not saved any tools yet.',
  remove: 'Remove',
  logout: 'Sign out',
  loadingAccount: 'Loading your account…',
  saveFavorite: 'Save to my tools',
  savedFavorite: 'Saved to my tools',
  signInToSave: 'Sign in to save this tool',
} as const

export type UiKey = keyof typeof en
type Dictionary = Record<UiKey, string>

const ar: Dictionary = {
  siteName: 'Frugal Domain Online',
  skipToContent: 'انتقل إلى المحتوى',
  home: 'الرئيسية',
  breadcrumb: 'مسار التنقل',
  tools: 'الأدوات',
  switchLanguage: 'English',
  homeTitle: 'أدوات مجانية تعمل داخل متصفحك',
  homeDescription:
    'اضغط الصور وأنشئ رموز QR مجانًا. كل أداة تعمل داخل متصفحك، فلا تُرفع ملفاتك إلى أي خادم.',
  homeIntro:
    'أدوات عملية للمهام اليومية، تعمل على جهازك، مجانية ولا تحتاج إلى حساب.',
  allTools: 'كل الأدوات',
  aiToolsTitle: 'أدوات الذكاء الاصطناعي',
  comingSoon: 'قريبًا',
  consentTitle: 'ساعدنا في تحسين الموقع',
  consentBody:
    'هل تسمح لنا باستخدام ملفات تعريف الارتباط من Google Analytics لعدّ الزيارات ومعرفة الأدوات المفيدة؟ لا إعلانات، والأدوات تعمل بالطريقة نفسها في الحالتين.',
  consentAccept: 'اسمح بالتحليلات',
  consentDecline: 'لا، شكرًا',
  cookieSettings: 'إعدادات ملفات تعريف الارتباط',
  openTool: 'افتح الأداة',
  howToUse: 'طريقة الاستخدام',
  formatsAndLimits: 'الصيغ المدعومة والحدود',
  examples: 'أمثلة',
  faq: 'أسئلة شائعة',
  relatedTools: 'أدوات ذات صلة',
  loadingTool: 'جارٍ تحميل الأداة…',
  notFoundTitle: 'الصفحة غير موجودة',
  notFoundBody: 'الصفحة التي تبحث عنها غير موجودة أو نُقلت.',
  footer: 'ملفاتك تبقى على جهازك.',
  qrInputLabel: 'النص أو الرابط المراد ترميزه',
  qrEmpty: 'اكتب نصًا أو رابطًا لإنشاء رمز QR.',
  qrTooLong: 'النص طويل جدًا. الحد الأقصى {max} حرف.',
  qrPreviewLabel: 'معاينة رمز QR',
  qrDownloadSvg: 'تنزيل SVG',
  qrDownloadPng: 'تنزيل PNG',
  qrCharCount: '{count} / {max} حرف',
  imgChoose: 'اختر صورة',
  imgHint: 'JPEG أو PNG أو WebP، بحجم أقصاه {maxMb} ميغابايت.',
  imgFormat: 'صيغة الإخراج',
  imgQuality: 'الجودة',
  imgMaxWidth: 'أقصى عرض بالبكسل (اختياري)',
  imgCompress: 'اضغط الصورة',
  imgWorking: 'جارٍ الضغط…',
  imgEmpty: 'لم تختر أي صورة بعد.',
  imgErrUnsupported:
    'هذا الملف ليس صورة JPEG أو PNG أو WebP. اختر ملفًا آخر من فضلك.',
  imgErrTooLarge: 'حجم هذا الملف أكبر من {maxMb} ميغابايت.',
  imgErrTooManyPixels:
    'أبعاد هذه الصورة أكبر من أن تُعالج في المتصفح (أكثر من {maxMp} ميغابكسل).',
  imgErrFailed: 'تعذّرت معالجة الصورة. جرّب ملفًا آخر.',
  imgErrNoSupport: 'متصفحك لا يدعم معالجة الصور داخله. حدّثه من فضلك.',
  imgResult: 'الأصلية {before} ← بعد الضغط {after} ({change})',
  imgBigger: 'النتيجة أكبر من الأصل. جرّب جودة أقل أو صيغة WebP.',
  imgDownload: 'نزّل الصورة المضغوطة',
  navAbout: 'من نحن',
  navFaq: 'الأسئلة الشائعة',
  navContact: 'تواصل معنا',
  footerTools: 'الأدوات',
  footerSite: 'Frugal Domain',
  footerLegal: 'قانوني',
  footerFollow: 'تابع المطوّر',
  privacyLink: 'سياسة الخصوصية',
  termsLink: 'شروط الخدمة',
  lastUpdated: 'آخر تحديث: {date}',
  copyright: '© {year} Frugal Domain Online',
  contactOther: 'طرق أخرى للتواصل',
  contactEmail: 'البريد الإلكتروني',
  fieldSubject: 'الموضوع',
  fieldMessage: 'الرسالة',
  messageHint: '10 أحرف على الأقل.',
  submitContact: 'أرسل الرسالة',
  contactSent: 'شكرًا، تم إرسال رسالتك. سنرد على بريدك في أقرب وقت.',
  sendAnother: 'أرسل رسالة أخرى',
  account: 'الحساب',
  accountTitle: 'حسابي',
  accountDescription: 'أدِر حسابك والأدوات التي حفظتها.',
  loginTitle: 'تسجيل الدخول',
  registerTitle: 'إنشاء حساب',
  forgotTitle: 'نسيت كلمة المرور؟',
  resetTitle: 'اختر كلمة مرور جديدة',
  fieldName: 'الاسم',
  fieldEmail: 'البريد الإلكتروني',
  fieldPassword: 'كلمة المرور',
  fieldPasswordConfirm: 'تأكيد كلمة المرور',
  passwordHint: '10 أحرف على الأقل.',
  fieldInvalid: 'تحقّق من هذا الحقل.',
  submitLogin: 'دخول',
  submitRegister: 'إنشاء الحساب',
  submitForgot: 'أرسل رابط إعادة التعيين',
  submitReset: 'احفظ كلمة المرور الجديدة',
  working: 'يرجى الانتظار…',
  noAccount: 'جديد هنا؟ أنشئ حسابًا',
  haveAccount: 'لديك حساب؟ سجّل الدخول',
  forgotLink: 'نسيت كلمة المرور؟',
  errInvalidCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
  errTooMany: 'محاولات كثيرة. انتظر دقيقة ثم حاول مجددًا.',
  errGeneric: 'حدث خطأ. حاول مرة أخرى.',
  errNetwork: 'تعذّر الوصول إلى الخادم. تحقّق من اتصالك.',
  errInvalidReset: 'رابط إعادة التعيين غير صالح أو منتهي. اطلب رابطًا جديدًا.',
  errResetMissing: 'افتح هذه الصفحة من الرابط الموجود في بريدك.',
  forgotSent: 'إن كان لهذا البريد حساب، فرابط إعادة التعيين في طريقه إليك.',
  resetDone: 'تم تغيير كلمة المرور. يمكنك الآن تسجيل الدخول.',
  verifiedNotice: 'شكرًا، تم تأكيد بريدك الإلكتروني.',
  unverifiedNotice: 'يرجى تأكيد بريدك الإلكتروني. تفقّد صندوق الوارد.',
  resendVerification: 'أعد إرسال رسالة التأكيد',
  verificationSent: 'تم إرسال رسالة التأكيد.',
  signedInAs: 'مسجّل الدخول باسم {name} ({email})',
  favoritesTitle: 'الأدوات المحفوظة',
  favoritesEmpty: 'لم تحفظ أي أداة بعد.',
  remove: 'إزالة',
  logout: 'تسجيل الخروج',
  loadingAccount: 'جارٍ تحميل حسابك…',
  saveFavorite: 'احفظ في أدواتي',
  savedFavorite: 'محفوظة في أدواتي',
  signInToSave: 'سجّل الدخول لحفظ هذه الأداة',
}

const dictionaries: Record<Locale, Dictionary> = { en, ar }

export function t(
  locale: Locale,
  key: UiKey,
  vars: Record<string, string | number> = {},
): string {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (match, name) =>
    name in vars ? String(vars[name]) : match,
  )
}

export function formatBytes(locale: Locale, bytes: number): string {
  const units = ['B', 'KB', 'MB'] as const
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  const number = new Intl.NumberFormat(locale, {
    maximumFractionDigits: unit === 0 ? 0 : 1,
  }).format(value)
  // First-strong isolate keeps "117.4 KB" in order inside Arabic sentences.
  return `⁨${number} ${units[unit]}⁩`
}

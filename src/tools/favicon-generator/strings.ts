import type { Locale } from '../../i18n.ts'

const en = {
  source: 'Start from',
  fromImage: 'An image',
  fromText: 'Text or emoji',
  chooseImage: 'Choose a logo',
  imageHint:
    'PNG, JPEG, WebP or SVG, up to 25 MB (SVG up to 5 MB). A square drawing works best; SVG gives the sharpest result.',
  current: 'Current image: {name}',
  placeholder: 'sample logo',
  text: 'Text or emoji',
  textHint: 'One to three characters work best, for example “F”, “ع” or 🚀.',
  textColor: 'Text colour',
  background: 'Background',
  bgTransparent: 'Transparent',
  bgWhite: 'White',
  bgDark: 'Dark',
  bgCustom: 'Custom',
  customColor: 'Background colour',
  bgHint:
    'The iOS icon and the maskable icon are always filled (white when you choose transparent).',
  padding: 'Padding: {value}%',
  paddingHint:
    'Space around the drawing. The maskable icon always gets at least 20%.',
  radius: 'Corner rounding: {value}%',
  radiusHint: 'Rounds the icon corners. Not applied to the maskable icon.',
  manifest: 'Web app manifest settings',
  appName: 'App name',
  appNameHint: 'Full name of your site, saved in the manifest.',
  shortName: 'Short name',
  shortNameHint: 'Shown under the icon on a phone home screen.',
  themeColor: 'Theme colour',
  themeHint:
    'Tints the browser interface on Android; also saved in the manifest.',
  results: 'Your icons',
  resultsHint:
    'Previews are scaled to fit; each file is generated at its stated size.',
  downloadZip: 'Download all as .zip',
  packing: 'Packing…',
  downloadOne: 'Download {file}',
  preview: '{file} preview',
  snippet: 'Paste this into your <head>',
  copySnippet: 'Copy link tags',
  copyManifest: 'Copy manifest',
  zipNote:
    'The .zip also contains site.webmanifest, head-snippet.html and a README.',
  zipReady: 'favicons.zip is ready ({size}).',
  noteIco: '16, 32 and 48 px in one file, for older browsers and bookmarks',
  note16: 'Browser tab, smallest size',
  note32: 'Browser tab on high-density screens',
  note48: 'Windows taskbar and shortcuts',
  noteApple: 'iOS home screen; always filled because transparency turns black',
  note192: 'Android home screen',
  note512: 'Splash screen and app listings',
  noteMaskable: 'Android adaptive icon, artwork kept inside the safe zone',
  errUnsupported: 'This file is not a PNG, JPEG, WebP or SVG image.',
  errTooLarge: 'This file is too large (25 MB for images, 5 MB for SVG).',
  errTooManyPixels:
    'This image has more than 40 megapixels. Use a smaller one.',
  errSvgInvalid: 'This SVG could not be read. Check that it is valid markup.',
  errSvgNoSize:
    'This SVG has no width, height or viewBox, so it cannot be drawn at a fixed size.',
  errDecode: 'The image could not be decoded.',
  errBuild: 'The icons could not be generated in this browser.',
}

export type FavKey = keyof typeof en

const ar: Record<FavKey, string> = {
  source: 'ابدأ من',
  fromImage: 'صورة',
  fromText: 'نص أو رمز تعبيري',
  chooseImage: 'اختر شعارًا',
  imageHint:
    'PNG أو JPEG أو WebP أو SVG حتى 25 ميغابايت (وSVG حتى 5 ميغابايت). الرسمة المربّعة هي الأفضل، وSVG يعطي أوضح نتيجة.',
  current: 'الصورة الحالية: {name}',
  placeholder: 'شعار تجريبي',
  text: 'نص أو رمز تعبيري',
  textHint: 'يُفضَّل حرف إلى ثلاثة أحرف، مثل «F» أو «ع» أو 🚀.',
  textColor: 'لون النص',
  background: 'الخلفية',
  bgTransparent: 'شفافة',
  bgWhite: 'بيضاء',
  bgDark: 'داكنة',
  bgCustom: 'مخصّصة',
  customColor: 'لون الخلفية',
  bgHint:
    'أيقونة iOS والأيقونة القابلة للقص تُملآن دائمًا (باللون الأبيض إذا اخترت الشفافية).',
  padding: 'الحشو: {value}%',
  paddingHint:
    'المسافة حول الرسمة. تحصل الأيقونة القابلة للقص دائمًا على 20% على الأقل.',
  radius: 'تدوير الزوايا: {value}%',
  radiusHint: 'يدوّر زوايا الأيقونة. لا يُطبَّق على الأيقونة القابلة للقص.',
  manifest: 'إعدادات ملف manifest لتطبيق الويب',
  appName: 'اسم التطبيق',
  appNameHint: 'الاسم الكامل لموقعك، ويُحفظ في ملف manifest.',
  shortName: 'الاسم المختصر',
  shortNameHint: 'يظهر تحت الأيقونة على الشاشة الرئيسية للهاتف.',
  themeColor: 'لون السمة',
  themeHint: 'يلوّن واجهة المتصفح على Android، ويُحفظ أيضًا في ملف manifest.',
  results: 'أيقوناتك',
  resultsHint: 'المعاينات مصغّرة لتتّسع، وكل ملف يُولَّد بمقاسه المذكور.',
  downloadZip: 'نزّل الكل بملف ‎.zip',
  packing: 'جارٍ التجميع…',
  downloadOne: 'نزّل {file}',
  preview: 'معاينة {file}',
  snippet: 'الصق هذا في <head> صفحتك',
  copySnippet: 'انسخ وسوم link',
  copyManifest: 'انسخ manifest',
  zipNote:
    'يحتوي ملف ‎.zip أيضًا على site.webmanifest وhead-snippet.html وملف README.',
  zipReady: 'ملف favicons.zip جاهز ({size}).',
  noteIco: '16 و32 و48 بكسل في ملف واحد، للمتصفحات القديمة والإشارات المرجعية',
  note16: 'تبويب المتصفح، بأصغر مقاس',
  note32: 'تبويب المتصفح على الشاشات عالية الكثافة',
  note48: 'شريط مهام Windows والاختصارات',
  noteApple: 'الشاشة الرئيسية في iOS، مملوءة دائمًا لأن الشفافية تظهر سوداء',
  note192: 'الشاشة الرئيسية في Android',
  note512: 'شاشة البدء وقوائم التطبيقات',
  noteMaskable: 'أيقونة Android التكيّفية، والرسمة داخل المنطقة الآمنة',
  errUnsupported: 'هذا الملف ليس صورة PNG أو JPEG أو WebP أو SVG.',
  errTooLarge: 'هذا الملف كبير جدًا (25 ميغابايت للصور و5 ميغابايت لـ SVG).',
  errTooManyPixels: 'أبعاد هذه الصورة تتجاوز 40 ميغابكسل. استخدم صورة أصغر.',
  errSvgInvalid: 'تعذّرت قراءة ملف SVG هذا. تأكد أن الكود صالح.',
  errSvgNoSize:
    'ملف SVG هذا بلا عرض أو ارتفاع أو viewBox، فلا يمكن رسمه بمقاس ثابت.',
  errDecode: 'تعذّر فك ترميز الصورة.',
  errBuild: 'تعذّر إنشاء الأيقونات في هذا المتصفح.',
}

const dictionaries: Record<Locale, Record<FavKey, string>> = { en, ar }

export function f(
  locale: Locale,
  key: FavKey,
  vars: Record<string, string | number> = {},
): string {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (m, name: string) =>
    name in vars ? String(vars[name]) : m,
  )
}

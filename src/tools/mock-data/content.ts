import type { ToolDetails } from '../types.ts'

// Arabic copy adapted from the original site; have a native speaker review before launch.
export const details: ToolDetails = {
  en: {
    steps: [
      'Choose the number of rows, the country (cities, currency and phone format) and whether values are written in Arabic or Latin letters.',
      'Pick the columns you need. They appear in the order you click them.',
      'Check the preview table, then choose an output format: JSON, NDJSON, CSV, SQL or TypeScript.',
      'Copy the output or download it as a file. Keep the seed if you want the exact same rows again later.',
    ],
    limits: [
      'From 1 to 10,000 rows per export. The page shows the first 20; copy and download contain every row.',
      '24 column types in 7 groups, and 5 countries: Syria, Saudi Arabia, the UAE, Egypt and Morocco.',
      'CSV uses CRLF line ends and is downloaded with a UTF-8 byte-order mark so Excel displays Arabic correctly.',
      'SQL output is a CREATE TABLE plus one INSERT per row with unquoted identifiers (letters, digits and _), which MySQL, MariaDB, PostgreSQL and SQLite accept. Avoid reserved words such as “order” as the table name.',
      'All values are invented from small built-in lists, so names and companies repeat in large exports. Phone numbers and emails are random and may by chance belong to someone; do not send messages to them.',
    ],
    examples: [
      '25 rows of users for Saudi Arabia with ID, full name, email, phone and city, as JSON for a front-end fixture.',
      '10,000 order rows (product, price, currency, quantity, date) as SQL to load-test a table.',
      'A CSV of Arabic names and addresses to check that a spreadsheet import or a printed report handles right-to-left text.',
    ],
    faq: [
      {
        q: 'Why is the data seeded instead of random?',
        a: 'A fixture, a test or a screenshot needs the same rows tomorrow. Type a seed, and the same seed with the same settings always gives identical rows. Press “New random seed” for a fresh set.',
      },
      {
        q: 'Do the columns in a row match each other?',
        a: 'Yes. The email is built from the name in the same row, and the city, phone format and currency follow the country you chose.',
      },
      {
        q: 'Why does Arabic look broken when I open the CSV in Excel?',
        a: 'Excel needs a byte-order mark to recognise UTF-8. Files downloaded here include it. If you paste copied text into another file, save that file as “CSV UTF-8”.',
      },
      {
        q: 'Is any of this real personal data?',
        a: 'No. Every value is generated in your browser from built-in word lists; nothing is uploaded or looked up.',
      },
    ],
  },
  ar: {
    steps: [
      'اختر عدد الصفوف، والدولة (المدن والعملة وصيغة الهاتف)، وهل تُكتب القيم بحروف عربية أم لاتينية.',
      'اختر الأعمدة التي تحتاجها. تظهر بالترتيب الذي تنقرها به.',
      'راجع جدول المعاينة، ثم اختر صيغة المخرجات: JSON أو NDJSON أو CSV أو SQL أو TypeScript.',
      'انسخ المخرجات أو نزّلها ملفًا. احتفظ بالبذرة إن أردت الصفوف نفسها تمامًا لاحقًا.',
    ],
    limits: [
      'من 1 إلى 10,000 صف في كل تصدير. تعرض الصفحة أول 20 صفًا، ويشمل النسخ والتنزيل كل الصفوف.',
      '24 نوعًا من الأعمدة في 7 مجموعات، وخمس دول: سوريا والسعودية والإمارات ومصر والمغرب.',
      'ملف CSV يستخدم نهايات أسطر CRLF ويُنزَّل مع علامة ترتيب البايتات UTF-8 ليعرض Excel النص العربي بشكل صحيح.',
      'مخرجات SQL عبارة عن CREATE TABLE ثم جملة INSERT لكل صف، بأسماء غير محاطة بعلامات اقتباس (حروف لاتينية وأرقام و_)، وتقبلها MySQL وMariaDB وPostgreSQL وSQLite. تجنّب الكلمات المحجوزة مثل order اسمًا للجدول.',
      'كل القيم مخترعة من قوائم صغيرة مدمجة، لذا تتكرر الأسماء والشركات في التصديرات الكبيرة. أرقام الهواتف والبريد عشوائية وقد تعود مصادفةً لشخص حقيقي؛ لا ترسل إليها رسائل.',
    ],
    examples: [
      '25 صفًا لمستخدمين في السعودية تتضمن المعرّف والاسم الكامل والبريد والهاتف والمدينة، بصيغة JSON لملف تجهيز في الواجهة.',
      '10,000 صف لطلبات (المنتج والسعر والعملة والكمية والتاريخ) بصيغة SQL لاختبار أداء جدول.',
      'ملف CSV بأسماء وعناوين عربية للتأكد من أن استيراد جدول بيانات أو تقريرًا مطبوعًا يتعامل مع النص من اليمين إلى اليسار.',
    ],
    faq: [
      {
        q: 'لماذا البيانات مولّدة ببذرة لا عشوائيًا؟',
        a: 'ملف التجهيز والاختبار ولقطة الشاشة تحتاج الصفوف نفسها غدًا. اكتب بذرة، وستعطي البذرة نفسها مع الإعدادات نفسها صفوفًا مطابقة دائمًا. اضغط «بذرة عشوائية جديدة» لمجموعة جديدة.',
      },
      {
        q: 'هل تتّسق أعمدة الصف الواحد مع بعضها؟',
        a: 'نعم. البريد الإلكتروني مبنيّ من الاسم في الصف نفسه، والمدينة وصيغة الهاتف والعملة تتبع الدولة التي اخترتها.',
      },
      {
        q: 'لماذا يظهر النص العربي مشوّهًا عند فتح CSV في Excel؟',
        a: 'يحتاج Excel إلى علامة ترتيب البايتات ليتعرّف على ترميز UTF-8، والملفات المنزّلة من هنا تتضمنها. إن لصقت النص المنسوخ في ملف آخر، فاحفظه بصيغة «CSV UTF-8».',
      },
      {
        q: 'هل أي من هذه البيانات حقيقي؟',
        a: 'لا. كل قيمة تُولَّد داخل متصفحك من قوائم كلمات مدمجة، ولا يُرفع أو يُستعلم عن أي شيء.',
      },
    ],
  },
}

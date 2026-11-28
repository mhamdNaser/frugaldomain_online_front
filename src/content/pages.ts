import type { Locale } from '../i18n.ts'
import type { SitePage } from '../routes.ts'

export interface PageSection {
  heading: string
  paragraphs?: string[]
  list?: string[]
}

export interface PageContent {
  /** <title>, ≤ 60 characters. */
  title: string
  /** Meta description, 50–160 characters. */
  description: string
  h1: string
  intro: string
  sections: PageSection[]
}

/** Shown on Privacy and Terms; bump when the text changes. */
export const legalUpdated = '2026-11-28'

// Privacy and Terms describe what the code actually does (see docs/SECURITY_ARCHITECTURE.md).
// Not legal advice: have them reviewed for your country before launch.
export const pageContent: Record<Locale, Record<SitePage, PageContent>> = {
  en: {
    about: {
      title: 'About Frugal Domain Online',
      description:
        'Why Frugal Domain Online exists: free, private, bilingual tools that work in your browser, built and maintained by one full-stack developer.',
      h1: 'About Frugal Domain Online',
      intro:
        'Frugal Domain Online is a small collection of everyday tools that cost nothing, need no account and work in Arabic and English.',
      sections: [
        {
          heading: 'Why it exists',
          paragraphs: [
            'Many “free” online tools upload your files to a server, cover the page in ads, or ask you to sign up before you can download anything. We wanted tools that just do the job.',
            'So every tool here runs inside your browser. Your images and text are processed on your own device and are never uploaded to us.',
          ],
        },
        {
          heading: 'What we care about',
          list: [
            'Private by design: files stay on your device.',
            'Free to use, with no sign-up needed for any tool.',
            'Arabic and English treated equally, right-to-left included.',
            'Fast pages that work well on phones and slow connections.',
          ],
        },
        {
          heading: 'Who builds it',
          paragraphs: [
            'Frugal Domain Online is built and maintained by Muhammed Nasser Edden, a full-stack developer working with Laravel and React. You can follow the work on GitHub or connect on LinkedIn.',
          ],
        },
        {
          heading: 'What is next',
          paragraphs: [
            'More tools are on the way, including AI-assisted ones such as a text rewriter. They will appear on the home page when they work properly, not before.',
          ],
        },
      ],
    },
    faq: {
      title: 'Frequently Asked Questions | Frugal Domain Online',
      description:
        'Answers about Frugal Domain Online: is it free, are files uploaded, do you need an account, which languages are supported and how to contact us.',
      h1: 'Frequently asked questions',
      intro: 'Short answers to the questions people ask most.',
      sections: [
        {
          heading: 'Is Frugal Domain Online free?',
          paragraphs: [
            'Yes. Every tool is free to use, with no trial and no limit on how often you use it.',
          ],
        },
        {
          heading: 'Are my files uploaded to your server?',
          paragraphs: [
            'No. The image compressor and QR code generator run entirely in your browser. Your files never leave your device.',
          ],
        },
        {
          heading: 'Do I need an account?',
          paragraphs: [
            'No. Tools work without an account. A free account only lets you save your favourite tools so you can find them quickly.',
          ],
        },
        {
          heading: 'Which languages are supported?',
          paragraphs: [
            'Arabic and English. Use the language button at the top of any page to switch.',
          ],
        },
        {
          heading: 'When will the AI tools be available?',
          paragraphs: [
            'AI tools are marked “Coming soon” on the home page. They will open once they are reliable and can be offered without uploading your content unnecessarily.',
          ],
        },
        {
          heading: 'How do I delete my account?',
          paragraphs: [
            'Email us from the address you registered with and we will delete your account and saved tools. See the privacy policy for details.',
          ],
        },
        {
          heading: 'How can I suggest a tool or report a problem?',
          paragraphs: ['Use the contact page. We read every message.'],
        },
      ],
    },
    contact: {
      title: 'Contact Frugal Domain Online',
      description:
        'Send a question, report a problem or suggest a new tool. Reach Frugal Domain Online by contact form or email, in Arabic or English.',
      h1: 'Contact us',
      intro:
        'Questions, bug reports and tool ideas are all welcome. Write in Arabic or English.',
      sections: [],
    },
    privacy: {
      title: 'Privacy Policy | Frugal Domain Online',
      description:
        'How Frugal Domain Online handles your data: tools run in your browser, what an account stores, cookies, optional analytics and your rights.',
      h1: 'Privacy policy',
      intro:
        'This policy explains what data Frugal Domain Online collects, why, and what you can do about it. The short version: tools never upload your files, and analytics only runs if you allow it.',
      sections: [
        {
          heading: 'Who we are',
          paragraphs: [
            'Frugal Domain Online is run by Muhammed Nasser Edden. For any privacy question, email info@frugaldomain.online.',
          ],
        },
        {
          heading: 'Files you use in our tools',
          paragraphs: [
            'Images, text and other content you put into a tool are processed in your browser on your own device. They are not uploaded to our servers and we cannot see them.',
          ],
        },
        {
          heading: 'If you create an account',
          list: [
            'We store your name, email address, preferred language, the date your email was verified and the tools you save as favourites.',
            'Your password is stored only as a secure one-way hash; we cannot read it.',
            'We use your email only for account messages: verification and password reset. No newsletters.',
          ],
        },
        {
          heading: 'Security logs',
          paragraphs: [
            'To protect accounts we record sign-ins, failed sign-in attempts, sign-outs, registrations and password resets. Your IP address is not stored as such: we keep only a one-way keyed hash of it. These logs are deleted automatically after 12 months.',
          ],
        },
        {
          heading: 'Contact form',
          paragraphs: [
            'When you send a message we store your name, email, subject and message so we can reply, and forward it to our inbox. Messages are deleted automatically after 12 months.',
          ],
        },
        {
          heading: 'Cookies and local storage',
          list: [
            'Session cookie and XSRF-TOKEN: needed to keep you signed in and to protect forms against forgery. They are set only when you use account features or forms.',
            'Local storage: remembers that this browser is signed in (no password or token) and your analytics choice.',
            'Google Analytics cookies (_ga, _ga_*): only if you choose “Allow analytics”.',
          ],
        },
        {
          heading: 'Analytics (only with your consent)',
          paragraphs: [
            'If you allow analytics, we use Google Analytics 4 to count visits and see which tools are useful. We send only the page address without any query string, we turn off Google signals and ad personalisation, and we do not show ads.',
            'You can change your choice at any time with the “Cookie settings” link at the bottom of every page. Withdrawing removes the analytics cookies.',
          ],
        },
        {
          heading: 'Who processes data for us',
          list: [
            'Our hosting provider (Hostinger), which stores the website and its database.',
            'Google, for analytics, only if you allowed it.',
            'We do not sell or rent personal data.',
          ],
        },
        {
          heading: 'Your rights',
          paragraphs: [
            'You can ask for a copy of your data, ask us to correct it, or ask us to delete your account and everything linked to it. Email info@frugaldomain.online from the address on your account and we will reply within 30 days.',
          ],
        },
        {
          heading: 'Children',
          paragraphs: [
            'Accounts are not intended for children under 16. If you believe a child has created an account, contact us and we will delete it.',
          ],
        },
        {
          heading: 'Changes to this policy',
          paragraphs: [
            'If we change how we handle data, we will update this page and its date before the change takes effect.',
          ],
        },
      ],
    },
    terms: {
      title: 'Terms of Service | Frugal Domain Online',
      description:
        'The rules for using Frugal Domain Online: free tools provided as they are, fair use, your account, your content and the limits of our responsibility.',
      h1: 'Terms of service',
      intro: 'By using Frugal Domain Online you agree to these terms.',
      sections: [
        {
          heading: 'Using the tools',
          paragraphs: [
            'The tools are free for personal and commercial use. Content you process stays yours; we claim no rights over it.',
          ],
        },
        {
          heading: 'Fair use',
          list: [
            'Do not try to break, overload or get around the security of the site.',
            'Do not use automated scripts to create accounts or send messages.',
            'Do not use the site for anything illegal.',
          ],
        },
        {
          heading: 'Your account',
          paragraphs: [
            'Keep your password private. You are responsible for activity on your account. We may suspend accounts that break these terms.',
          ],
        },
        {
          heading: 'No warranty',
          paragraphs: [
            'The tools are provided “as is”. We work to keep them accurate and available, but we cannot guarantee that they are error-free or always online. Keep your own copy of important files.',
          ],
        },
        {
          heading: 'Limitation of liability',
          paragraphs: [
            'To the extent the law allows, we are not liable for indirect losses or for loss of data caused by using the site.',
          ],
        },
        {
          heading: 'Changes',
          paragraphs: [
            'We may update these terms. The date at the bottom of this page shows the latest version. Questions: info@frugaldomain.online.',
          ],
        },
      ],
    },
  },
  ar: {
    about: {
      title: 'من نحن | Frugal Domain Online',
      description:
        'لماذا أُنشئ Frugal Domain Online: أدوات مجانية وخاصة وثنائية اللغة تعمل داخل متصفحك، يطوّرها ويديرها مطوّر واحد.',
      h1: 'من نحن',
      intro:
        'Frugal Domain Online مجموعة صغيرة من الأدوات اليومية المجانية، لا تحتاج إلى حساب، وتعمل بالعربية والإنجليزية.',
      sections: [
        {
          heading: 'لماذا أنشأناه',
          paragraphs: [
            'كثير من الأدوات «المجانية» على الإنترنت ترفع ملفاتك إلى خوادمها، أو تملأ الصفحة بالإعلانات، أو تطلب التسجيل قبل التنزيل. أردنا أدوات تؤدي المهمة فقط.',
            'لذلك تعمل كل أداة هنا داخل متصفحك. تُعالَج صورك ونصوصك على جهازك ولا تُرفع إلينا أبدًا.',
          ],
        },
        {
          heading: 'ما يهمّنا',
          list: [
            'الخصوصية من الأساس: ملفاتك تبقى على جهازك.',
            'الاستخدام مجاني، ولا تحتاج أي أداة إلى تسجيل.',
            'العربية والإنجليزية على قدم المساواة، مع دعم الكتابة من اليمين إلى اليسار.',
            'صفحات سريعة تعمل جيدًا على الهاتف والاتصالات البطيئة.',
          ],
        },
        {
          heading: 'من يطوّره',
          paragraphs: [
            'يطوّر Frugal Domain Online ويديره محمد ناصر الدين، مطوّر Full-Stack يعمل بـ Laravel وReact. يمكنك متابعة عمله على GitHub أو التواصل معه على LinkedIn.',
          ],
        },
        {
          heading: 'ما القادم',
          paragraphs: [
            'هناك أدوات أخرى في الطريق، منها أدوات بالذكاء الاصطناعي مثل إعادة صياغة النصوص. ستظهر في الصفحة الرئيسية عندما تعمل بشكل صحيح، وليس قبل ذلك.',
          ],
        },
      ],
    },
    faq: {
      title: 'الأسئلة الشائعة | Frugal Domain Online',
      description:
        'إجابات عن Frugal Domain Online: هل هو مجاني، هل تُرفع الملفات، هل تحتاج حسابًا، ما اللغات المدعومة، وكيف تتواصل معنا.',
      h1: 'الأسئلة الشائعة',
      intro: 'إجابات قصيرة عن أكثر الأسئلة تكرارًا.',
      sections: [
        {
          heading: 'هل Frugal Domain Online مجاني؟',
          paragraphs: [
            'نعم. كل الأدوات مجانية، دون فترة تجريبية ودون حدّ لعدد مرات الاستخدام.',
          ],
        },
        {
          heading: 'هل تُرفع ملفاتي إلى خادمكم؟',
          paragraphs: [
            'لا. ضاغط الصور ومولّد رموز QR يعملان بالكامل داخل متصفحك، ولا تغادر ملفاتك جهازك.',
          ],
        },
        {
          heading: 'هل أحتاج إلى حساب؟',
          paragraphs: [
            'لا. الأدوات تعمل دون حساب. الحساب المجاني يتيح فقط حفظ أدواتك المفضلة للوصول إليها بسرعة.',
          ],
        },
        {
          heading: 'ما اللغات المدعومة؟',
          paragraphs: [
            'العربية والإنجليزية. استخدم زر اللغة أعلى أي صفحة للتبديل.',
          ],
        },
        {
          heading: 'متى تتوفر أدوات الذكاء الاصطناعي؟',
          paragraphs: [
            'أدوات الذكاء الاصطناعي معلَّمة بـ«قريبًا» في الصفحة الرئيسية، وستُفتح عندما تصبح موثوقة ويمكن تقديمها دون رفع محتواك بلا داعٍ.',
          ],
        },
        {
          heading: 'كيف أحذف حسابي؟',
          paragraphs: [
            'راسلنا من البريد الذي سجّلت به وسنحذف حسابك وأدواتك المحفوظة. التفاصيل في سياسة الخصوصية.',
          ],
        },
        {
          heading: 'كيف أقترح أداة أو أبلّغ عن مشكلة؟',
          paragraphs: ['استخدم صفحة التواصل. نقرأ كل رسالة.'],
        },
      ],
    },
    contact: {
      title: 'تواصل معنا | Frugal Domain Online',
      description:
        'أرسل سؤالًا أو بلّغ عن مشكلة أو اقترح أداة جديدة. تواصل مع Frugal Domain Online عبر النموذج أو البريد، بالعربية أو الإنجليزية.',
      h1: 'تواصل معنا',
      intro:
        'نرحّب بالأسئلة والإبلاغ عن الأخطاء واقتراحات الأدوات. اكتب بالعربية أو الإنجليزية.',
      sections: [],
    },
    privacy: {
      title: 'سياسة الخصوصية | Frugal Domain Online',
      description:
        'كيف يتعامل Frugal Domain Online مع بياناتك: الأدوات تعمل في متصفحك، ما يحفظه الحساب، ملفات تعريف الارتباط، التحليلات الاختيارية وحقوقك.',
      h1: 'سياسة الخصوصية',
      intro:
        'توضّح هذه السياسة البيانات التي يجمعها Frugal Domain Online وسبب جمعها وما يمكنك فعله بشأنها. باختصار: الأدوات لا ترفع ملفاتك أبدًا، والتحليلات لا تعمل إلا بإذنك.',
      sections: [
        {
          heading: 'من نحن',
          paragraphs: [
            'يدير Frugal Domain Online محمد ناصر الدين. لأي سؤال عن الخصوصية راسل info@frugaldomain.online.',
          ],
        },
        {
          heading: 'الملفات التي تستخدمها في أدواتنا',
          paragraphs: [
            'الصور والنصوص وأي محتوى تضعه في أداة يُعالَج داخل متصفحك على جهازك. لا يُرفع إلى خوادمنا ولا يمكننا رؤيته.',
          ],
        },
        {
          heading: 'إذا أنشأت حسابًا',
          list: [
            'نحفظ اسمك وبريدك الإلكتروني ولغتك المفضلة وتاريخ تأكيد بريدك والأدوات التي تحفظها في المفضلة.',
            'تُحفظ كلمة المرور على شكل تجزئة آمنة أحادية الاتجاه فقط، ولا يمكننا قراءتها.',
            'نستخدم بريدك لرسائل الحساب فقط: التأكيد واستعادة كلمة المرور. لا نشرات بريدية.',
          ],
        },
        {
          heading: 'سجلات الأمان',
          paragraphs: [
            'لحماية الحسابات نسجّل عمليات الدخول والمحاولات الفاشلة والخروج والتسجيل وإعادة تعيين كلمة المرور. لا نحفظ عنوان IP كما هو، بل تجزئة مفتاحية أحادية الاتجاه له فقط. تُحذف هذه السجلات تلقائيًا بعد 12 شهرًا.',
          ],
        },
        {
          heading: 'نموذج التواصل',
          paragraphs: [
            'عند إرسال رسالة نحفظ اسمك وبريدك والموضوع والرسالة لنتمكن من الرد، ونحوّلها إلى بريدنا. تُحذف الرسائل تلقائيًا بعد 12 شهرًا.',
          ],
        },
        {
          heading: 'ملفات تعريف الارتباط والتخزين المحلي',
          list: [
            'ملف الجلسة وXSRF-TOKEN: ضروريان لإبقائك مسجّل الدخول ولحماية النماذج من التزوير، ولا يُنشآن إلا عند استخدام الحساب أو النماذج.',
            'التخزين المحلي: يتذكّر أن هذا المتصفح مسجّل الدخول (دون كلمة مرور أو رمز) واختيارك بخصوص التحليلات.',
            'ملفات Google Analytics ‏(_ga و_ga_*): فقط إذا اخترت «اسمح بالتحليلات».',
          ],
        },
        {
          heading: 'التحليلات (بموافقتك فقط)',
          paragraphs: [
            'إذا سمحت بالتحليلات نستخدم Google Analytics 4 لعدّ الزيارات ومعرفة الأدوات المفيدة. نرسل عنوان الصفحة فقط دون أي معاملات، ونوقف Google signals وتخصيص الإعلانات، ولا نعرض إعلانات.',
            'يمكنك تغيير اختيارك في أي وقت من رابط «إعدادات ملفات تعريف الارتباط» أسفل كل صفحة، وسحب الموافقة يحذف ملفات التحليلات.',
          ],
        },
        {
          heading: 'من يعالج البيانات لصالحنا',
          list: [
            'مزوّد الاستضافة (Hostinger) الذي يخزّن الموقع وقاعدة بياناته.',
            'Google للتحليلات، فقط إذا سمحت بذلك.',
            'لا نبيع البيانات الشخصية ولا نؤجّرها.',
          ],
        },
        {
          heading: 'حقوقك',
          paragraphs: [
            'يمكنك طلب نسخة من بياناتك أو تصحيحها أو حذف حسابك وكل ما يرتبط به. راسل info@frugaldomain.online من البريد المسجّل في حسابك وسنرد خلال 30 يومًا.',
          ],
        },
        {
          heading: 'الأطفال',
          paragraphs: [
            'الحسابات غير موجّهة لمن هم دون 16 عامًا. إن كنت تعتقد أن طفلًا أنشأ حسابًا فتواصل معنا وسنحذفه.',
          ],
        },
        {
          heading: 'التغييرات على هذه السياسة',
          paragraphs: [
            'إذا غيّرنا طريقة التعامل مع البيانات فسنحدّث هذه الصفحة وتاريخها قبل سريان التغيير.',
          ],
        },
      ],
    },
    terms: {
      title: 'شروط الخدمة | Frugal Domain Online',
      description:
        'قواعد استخدام Frugal Domain Online: أدوات مجانية كما هي، الاستخدام العادل، حسابك، محتواك، وحدود مسؤوليتنا.',
      h1: 'شروط الخدمة',
      intro: 'باستخدامك Frugal Domain Online فإنك توافق على هذه الشروط.',
      sections: [
        {
          heading: 'استخدام الأدوات',
          paragraphs: [
            'الأدوات مجانية للاستخدام الشخصي والتجاري. المحتوى الذي تعالجه يبقى ملكك ولا ندّعي أي حق فيه.',
          ],
        },
        {
          heading: 'الاستخدام العادل',
          list: [
            'لا تحاول تعطيل الموقع أو إثقاله أو تجاوز حمايته.',
            'لا تستخدم برامج آلية لإنشاء حسابات أو إرسال رسائل.',
            'لا تستخدم الموقع لأي غرض غير قانوني.',
          ],
        },
        {
          heading: 'حسابك',
          paragraphs: [
            'حافظ على سرية كلمة مرورك، فأنت مسؤول عن النشاط في حسابك. قد نوقف الحسابات التي تخالف هذه الشروط.',
          ],
        },
        {
          heading: 'دون ضمان',
          paragraphs: [
            'تُقدَّم الأدوات «كما هي». نعمل على أن تكون دقيقة ومتاحة، لكن لا نضمن خلوّها من الأخطاء أو عملها الدائم. احتفظ بنسخة من ملفاتك المهمة.',
          ],
        },
        {
          heading: 'حدود المسؤولية',
          paragraphs: [
            'في الحدود التي يسمح بها القانون، لسنا مسؤولين عن الخسائر غير المباشرة أو فقدان البيانات الناتج عن استخدام الموقع.',
          ],
        },
        {
          heading: 'التغييرات',
          paragraphs: [
            'قد نحدّث هذه الشروط، ويوضح التاريخ أسفل الصفحة أحدث نسخة. للأسئلة: info@frugaldomain.online.',
          ],
        },
      ],
    },
  },
}

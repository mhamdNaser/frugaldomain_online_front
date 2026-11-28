import type { ToolDetails } from '../types.ts'

// Arabic adapted from the previous site's copy; have a native speaker review before launch.
export const details: ToolDetails = {
  en: {
    steps: [
      'Paste the token. A leading “Bearer ” and line breaks are removed automatically.',
      'Read the decoded header and payload. Each standard claim is explained, and exp, nbf and iat are shown as dates in your time zone with how long ago or how soon they are.',
      'Check the warnings: expired, not valid yet, no expiry, or alg “none”.',
      'To verify the signature, enter the shared secret for HS256/384/512 tokens, or paste the public key (PEM, JWK or JWKS) for RS, PS and ES tokens.',
    ],
    limits: [
      'Tokens up to 100,000 characters; keys and secrets up to 20,000 characters.',
      'Verifies HS256/384/512, RS256/384/512, PS256/384/512 and ES256/384/512. Other algorithms (such as EdDSA) are decoded but not verified.',
      'Tokens with alg “none” are always reported as not verified.',
      'Encrypted tokens (JWE, five parts) cannot be decoded without the decryption key.',
      'Public keys must be a “BEGIN PUBLIC KEY” PEM, a JWK or a JWKS. Certificates and PKCS#1 “RSA PUBLIC KEY” files must be converted first; private keys are refused.',
      'Only the signature and the time claims are checked. Issuer, audience and other claims are shown but not validated against anything.',
    ],
    examples: [
      'Find out why an API rejects a request: the access token expired an hour ago.',
      'Confirm that a token from your identity provider is signed by the key in its JWKS.',
      'Check which scopes and roles a session token really carries.',
    ],
    faq: [
      {
        q: 'Is it safe to paste a production token here?',
        a: 'The token is decoded and verified only in your browser and never sent or stored. Still, a JWT works like a password until it expires, so avoid sharing live tokens and prefer expired or test ones.',
      },
      {
        q: 'Is decoding the same as verifying?',
        a: 'No. Anyone can read a JWT, because the payload is only base64url-encoded, not encrypted. Only the signature check, with the right secret or public key, proves who issued it and that it was not changed.',
      },
      {
        q: 'Why is alg “none” flagged?',
        a: 'A token with alg “none” has no signature, so anyone could have written it. Libraries that accept it are vulnerable to forged tokens, so this page never reports it as verified.',
      },
      {
        q: 'Which key do I need?',
        a: 'For HS tokens, the shared secret the issuer signs with. For RS, PS and ES tokens, only the public key, which providers usually publish at a JWKS URL. Never paste a private key into any web page.',
      },
    ],
  },
  ar: {
    steps: [
      'الصق التوكن. تُحذف البادئة «Bearer» وفواصل الأسطر تلقائيًا.',
      'اقرأ الترويسة والحمولة بعد فكّ ترميزهما. يُشرح كل ادعاء قياسي، وتُعرض قيم exp وnbf وiat تواريخَ بحسب منطقتك الزمنية مع المدة المنقضية أو المتبقية.',
      'راجع التنبيهات: منتهي الصلاحية، أو غير صالح بعد، أو بلا تاريخ انتهاء، أو alg ‏«none».',
      'للتحقق من التوقيع أدخل السرّ المشترك لتوكنات HS256/384/512، أو الصق المفتاح العام (PEM أو JWK أو JWKS) لتوكنات RS وPS وES.',
    ],
    limits: [
      'توكنات حتى 100000 حرف، والمفاتيح والأسرار حتى 20000 حرف.',
      'يتحقّق من HS256/384/512 وRS256/384/512 وPS256/384/512 وES256/384/512. الخوارزميات الأخرى (مثل EdDSA) يُفكّ ترميزها دون تحقق.',
      'التوكنات التي قيمة alg فيها «none» تُعرض دائمًا على أنها غير متحقَّق منها.',
      'التوكنات المشفّرة (JWE بخمسة أجزاء) لا يمكن فكّ ترميزها دون مفتاح فكّ التشفير.',
      'يجب أن يكون المفتاح العام PEM من نوع «BEGIN PUBLIC KEY» أو JWK أو JWKS. الشهادات وملفات PKCS#1 من نوع «RSA PUBLIC KEY» تحتاج تحويلًا أولًا، والمفاتيح الخاصة تُرفض.',
      'يُفحص التوقيع وادعاءات الوقت فقط. المُصدِر والجمهور وبقية الادعاءات تُعرض دون التحقق منها مقابل أي شيء.',
    ],
    examples: [
      'اعرف لماذا ترفض واجهة برمجية طلبك: توكن الوصول انتهت صلاحيته قبل ساعة.',
      'تأكّد أن التوكن الصادر من مزوّد الهوية موقَّع بالمفتاح المنشور في JWKS الخاص به.',
      'تحقّق من الصلاحيات والأدوار التي يحملها توكن الجلسة فعلًا.',
    ],
    faq: [
      {
        q: 'هل لصق توكن حقيقي هنا آمن؟',
        a: 'يُفكّ ترميز التوكن ويُتحقَّق منه داخل متصفحك فقط، ولا يُرسل ولا يُخزَّن. ومع ذلك يعمل JWT مثل كلمة المرور حتى تنتهي صلاحيته، فتجنّب مشاركة التوكنات الصالحة وفضّل المنتهية أو التجريبية.',
      },
      {
        q: 'هل فكّ الترميز هو نفسه التحقق؟',
        a: 'لا. أي أحد يستطيع قراءة JWT لأن الحمولة مرمّزة بـ base64url لا مشفّرة. فحص التوقيع بالسرّ أو المفتاح العام الصحيح هو وحده ما يثبت مصدره وأنه لم يُعدَّل.',
      },
      {
        q: 'لماذا يُنبَّه على alg ‏«none»؟',
        a: 'التوكن الذي قيمة alg فيه «none» لا توقيع له، فكان بوسع أي أحد كتابته. والمكتبات التي تقبله معرّضة للتوكنات المزوّرة، لذلك لا تعدّه هذه الصفحة متحقَّقًا منه أبدًا.',
      },
      {
        q: 'أي مفتاح أحتاج؟',
        a: 'لتوكنات HS السرّ المشترك الذي توقّع به الجهة المصدِرة. ولتوكنات RS وPS وES المفتاح العام فقط، وعادةً ينشره المزوّد في رابط JWKS. لا تلصق مفتاحًا خاصًا في أي صفحة ويب.',
      },
    ],
  },
}

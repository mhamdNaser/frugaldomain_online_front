import type { Locale } from '../../i18n.ts'

const en = {
  privacy:
    'Your token and key never leave this browser. Decoding and signature checks run locally with the Web Crypto API; nothing is sent or stored.',
  token: 'JSON Web Token',
  tokenHint: 'Paste a JWT, with or without the “Bearer ” prefix.',
  sample: 'Sample',
  clear: 'Clear',
  algorithm: 'Algorithm',
  type: 'Type',
  claimsCount: 'Claims',
  status: 'Status',
  statusExpired: 'Expired',
  statusNotYet: 'Not valid yet',
  statusLive: 'Within its validity window',
  statusNoExp: 'No expiry',
  header: 'Header',
  payload: 'Payload',
  copyHeader: 'Copy header JSON',
  copyPayload: 'Copy payload JSON',
  claims: 'Claims explained',
  claim: 'Claim',
  value: 'Value',
  meaning: 'Meaning',
  timesNote: 'Times are shown in your local time zone, with UTC in brackets.',
  signature: 'Signature',
  secret: 'Shared secret (HMAC)',
  secretHint: 'The secret the issuer signs tokens with. It is never stored.',
  secretBase64: 'The secret is base64-encoded',
  publicKey: 'Public key (PEM or JWK)',
  publicKeyHint:
    'A “BEGIN PUBLIC KEY” PEM, a JWK, or a JWKS (the key is chosen by kid). Never paste a private key.',
  hmacHint: 'HMAC tokens (HS256/384/512) are checked with the shared secret.',
  asymHint:
    'RSA (RS, PS) and ECDSA (ES) tokens are checked with the public half of the key pair.',
  checking: 'Checking the signature…',
  // decode errors
  err_empty: 'Paste a token to decode it.',
  err_tooLong:
    'This is longer than 100,000 characters, which is far beyond a normal JWT.',
  err_parts: 'A JWT has three dot-separated parts; this has {count}.',
  err_jwe:
    'This has five parts, so it is an encrypted token (JWE). Its contents cannot be read without the decryption key.',
  err_header: 'The header is not valid base64url-encoded JSON.',
  err_payload: 'The payload is not a valid base64url-encoded JSON object.',
  err_signature:
    'The signature part contains characters that are not base64url.',
  // notes
  note_algNone:
    'alg is “none”: the token has no signature, so anyone could have written it. Reject such tokens.',
  note_algMissing: 'The header has no alg, so the signature cannot be checked.',
  note_algUnusual: 'Unusual algorithm “{alg}”; this page cannot verify it.',
  note_expired: 'Expired: exp is in the past.',
  note_notYet: 'Not valid yet: nbf is in the future.',
  note_issuedInFuture: 'iat is in the future: the issuer’s clock may be wrong.',
  note_noExp: 'No exp claim: this token never expires on its own.',
  // verification
  v_needSecret: 'Enter the shared secret to check the signature.',
  v_needKey: 'Paste the public key to check the signature.',
  v_validSecret: 'Signature verified with this secret ({alg}).',
  v_validKey: 'Signature verified with this public key ({alg}).',
  v_invalidSecret: 'Invalid signature: it does not match this secret.',
  v_invalidKey: 'Invalid signature: it does not match this public key.',
  v_algNone: 'Not verified: alg “none” means there is no signature to check.',
  v_unsupportedAlg:
    'Cannot verify “{alg}” here. Supported: HS, RS, PS and ES with 256, 384 or 512.',
  v_privateKey:
    'That is a private key. Never paste private keys into a web page; verification needs only the public key.',
  v_certificate:
    'That is an X.509 certificate. Extract its public key first, for example: openssl x509 -pubkey -noout -in cert.pem',
  v_pkcs1:
    'That is a PKCS#1 “RSA PUBLIC KEY”. Convert it to a “PUBLIC KEY” PEM, for example: openssl rsa -RSAPublicKey_in -pubout -in key.pem',
  v_badPem: 'This does not look like a PEM public key or a JWK.',
  v_badJwk: 'This JWK is not a valid public key.',
  v_jwkNoMatch: 'No key in this JWKS matches the token’s kid.',
  v_keyType: 'This key does not fit {alg} (wrong key type or curve).',
  v_badSecret: 'The secret is not valid base64.',
  v_keyTooLong: 'The key or secret is longer than 20,000 characters.',
  v_cryptoFailed: 'Your browser could not run this check.',
  // claim meanings
  c_iss: 'Issuer: who created the token',
  c_sub: 'Subject: who the token is about',
  c_aud: 'Audience: who the token is meant for',
  c_exp: 'Expires at',
  c_nbf: 'Not valid before',
  c_iat: 'Issued at',
  c_jti: 'Token ID, for revocation lists',
  c_azp: 'Authorised party',
  c_scope: 'Granted scopes',
  c_scp: 'Granted scopes',
  c_typ: 'Token type',
  c_auth_time: 'When the user authenticated',
  c_updated_at: 'When the profile was last updated',
  c_nonce: 'Nonce, to prevent replay',
  c_sid: 'Session ID',
  c_email: 'Email address',
  c_name: 'Full name',
  c_roles: 'Roles',
}

export type JwtKey = keyof typeof en

const ar: Record<JwtKey, string> = {
  privacy:
    'لا يغادر التوكن ولا المفتاح هذا المتصفح. فكّ الترميز والتحقق من التوقيع يجريان محليًا بواجهة Web Crypto، ولا يُرسل شيء ولا يُخزَّن.',
  token: 'توكن JSON Web Token',
  tokenHint: 'الصق توكن JWT، مع البادئة «Bearer» أو بدونها.',
  sample: 'مثال',
  clear: 'مسح',
  algorithm: 'الخوارزمية',
  type: 'النوع',
  claimsCount: 'الادعاءات',
  status: 'الحالة',
  statusExpired: 'منتهي الصلاحية',
  statusNotYet: 'غير صالح بعد',
  statusLive: 'ضمن مدة صلاحيته',
  statusNoExp: 'بلا تاريخ انتهاء',
  header: 'الترويسة',
  payload: 'الحمولة',
  copyHeader: 'انسخ JSON الترويسة',
  copyPayload: 'انسخ JSON الحمولة',
  claims: 'شرح الادعاءات',
  claim: 'الادعاء',
  value: 'القيمة',
  meaning: 'المعنى',
  timesNote:
    'تُعرض الأوقات بحسب منطقتك الزمنية، ومعها التوقيت العالمي UTC بين قوسين.',
  signature: 'التوقيع',
  secret: 'السرّ المشترك (HMAC)',
  secretHint: 'السرّ الذي توقّع به الجهة المصدِرة التوكنات. لا يُخزَّن أبدًا.',
  secretBase64: 'السرّ مرمّز بصيغة base64',
  publicKey: 'المفتاح العام (PEM أو JWK)',
  publicKeyHint:
    'ملف PEM من نوع «BEGIN PUBLIC KEY»، أو JWK، أو JWKS (يُختار المفتاح حسب kid). لا تلصق مفتاحًا خاصًا أبدًا.',
  hmacHint: 'توكنات HMAC ‏(HS256/384/512) يُتحقَّق منها بالسرّ المشترك.',
  asymHint:
    'توكنات RSA ‏(RS وPS) وECDSA ‏(ES) يُتحقَّق منها بالنصف العام من زوج المفاتيح.',
  checking: 'يجري التحقق من التوقيع…',
  err_empty: 'الصق توكنًا لفكّ ترميزه.',
  err_tooLong: 'هذا أطول من 100000 حرف، وهو أكبر بكثير من أي JWT معتاد.',
  err_parts: 'يتكوّن JWT من ثلاثة أجزاء تفصلها نقاط، وهذا فيه {count}.',
  err_jwe:
    'فيه خمسة أجزاء، أي أنه توكن مشفّر (JWE). لا يمكن قراءة محتواه دون مفتاح فكّ التشفير.',
  err_header: 'الترويسة ليست JSON صالحًا بترميز base64url.',
  err_payload: 'الحمولة ليست كائن JSON صالحًا بترميز base64url.',
  err_signature: 'جزء التوقيع يحتوي محارف ليست من base64url.',
  note_algNone:
    'قيمة alg هي «none»: لا توقيع للتوكن، فكان بوسع أي أحد كتابته. ارفض مثل هذه التوكنات.',
  note_algMissing: 'لا تحتوي الترويسة على alg، فلا يمكن التحقق من التوقيع.',
  note_algUnusual:
    'خوارزمية غير معتادة «{alg}»؛ لا تستطيع هذه الصفحة التحقق منها.',
  note_expired: 'منتهي الصلاحية: قيمة exp في الماضي.',
  note_notYet: 'غير صالح بعد: قيمة nbf في المستقبل.',
  note_issuedInFuture:
    'قيمة iat في المستقبل: ربما ساعة الجهة المصدِرة غير مضبوطة.',
  note_noExp: 'لا يوجد ادعاء exp: هذا التوكن لا تنتهي صلاحيته من تلقاء نفسه.',
  v_needSecret: 'أدخل السرّ المشترك للتحقق من التوقيع.',
  v_needKey: 'الصق المفتاح العام للتحقق من التوقيع.',
  v_validSecret: 'تم التحقق من التوقيع بهذا السرّ ({alg}).',
  v_validKey: 'تم التحقق من التوقيع بهذا المفتاح العام ({alg}).',
  v_invalidSecret: 'توقيع غير صالح: لا يطابق هذا السرّ.',
  v_invalidKey: 'توقيع غير صالح: لا يطابق هذا المفتاح العام.',
  v_algNone: 'لم يُتحقَّق منه: قيمة alg ‏«none» تعني أنه لا توقيع أصلًا.',
  v_unsupportedAlg:
    'لا يمكن التحقق من «{alg}» هنا. المدعوم: HS وRS وPS وES بأطوال 256 أو 384 أو 512.',
  v_privateKey:
    'هذا مفتاح خاص. لا تلصق المفاتيح الخاصة في صفحات الويب أبدًا؛ التحقق يحتاج المفتاح العام فقط.',
  v_certificate:
    'هذه شهادة X.509. استخرج المفتاح العام منها أولًا، مثلًا: openssl x509 -pubkey -noout -in cert.pem',
  v_pkcs1:
    'هذا مفتاح PKCS#1 من نوع «RSA PUBLIC KEY». حوّله إلى PEM من نوع «PUBLIC KEY»، مثلًا: openssl rsa -RSAPublicKey_in -pubout -in key.pem',
  v_badPem: 'لا يبدو هذا مفتاحًا عامًا بصيغة PEM ولا JWK.',
  v_badJwk: 'مفتاح JWK هذا ليس مفتاحًا عامًا صالحًا.',
  v_jwkNoMatch: 'لا يوجد في JWKS هذا مفتاح يطابق قيمة kid في التوكن.',
  v_keyType: 'هذا المفتاح لا يناسب {alg} (نوع المفتاح أو المنحنى غير صحيح).',
  v_badSecret: 'السرّ ليس base64 صالحًا.',
  v_keyTooLong: 'المفتاح أو السرّ أطول من 20000 حرف.',
  v_cryptoFailed: 'تعذّر على متصفحك إجراء هذا التحقق.',
  c_iss: 'المُصدِر: من أنشأ التوكن',
  c_sub: 'الموضوع: من يخصّه التوكن',
  c_aud: 'الجمهور: لمن صدر التوكن',
  c_exp: 'ينتهي في',
  c_nbf: 'غير صالح قبل',
  c_iat: 'صدر في',
  c_jti: 'معرّف التوكن، لقوائم الإبطال',
  c_azp: 'الطرف المخوَّل',
  c_scope: 'الصلاحيات الممنوحة',
  c_scp: 'الصلاحيات الممنوحة',
  c_typ: 'نوع التوكن',
  c_auth_time: 'وقت مصادقة المستخدم',
  c_updated_at: 'آخر تحديث للملف الشخصي',
  c_nonce: 'قيمة nonce لمنع إعادة الاستخدام',
  c_sid: 'معرّف الجلسة',
  c_email: 'البريد الإلكتروني',
  c_name: 'الاسم الكامل',
  c_roles: 'الأدوار',
}

const dictionaries: Record<Locale, Record<JwtKey, string>> = { en, ar }

export function tj(
  locale: Locale,
  key: JwtKey,
  vars: Record<string, string | number> = {},
) {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (m, name: string) =>
    name in vars ? String(vars[name]) : m,
  )
}

/** The explanation key for a claim name, if it is one we explain. */
export function claimKey(name: string): JwtKey | null {
  const key = `c_${name}`
  return Object.prototype.hasOwnProperty.call(en, key) ? (key as JwtKey) : null
}

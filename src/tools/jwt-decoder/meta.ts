import type { ToolMeta } from '../types.ts'

export const meta: ToolMeta = {
  category: 'data',
  icon: 'M15 7a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM21 9a6 6 0 0 1-8.3 5.5L10 17H8v2H6v2H3v-3l6.5-6.5A6 6 0 1 1 21 9z',
  text: {
    en: {
      name: 'JWT decoder',
      title: 'JWT Decoder & Signature Verifier — Free, In-Browser',
      description:
        'Decode a JSON Web Token, read its claims with human dates and expiry, and verify HS, RS, PS or ES signatures locally. The token never leaves your browser.',
      h1: 'JWT decoder and verifier',
      intro:
        'Paste a JWT to read its header and claims, see when it was issued and when it expires, and check the signature with your secret or public key. Everything runs in this tab, so your token is never sent anywhere.',
    },
    ar: {
      name: 'فكّ ترميز JWT',
      title: 'فكّ ترميز JWT والتحقق من التوقيع — مجانًا في المتصفح',
      description:
        'فكّ ترميز توكن JWT واقرأ ادعاءاته بتواريخ مفهومة وحالة انتهاء الصلاحية، وتحقّق من توقيعات HS أو RS أو PS أو ES محليًا. لا يغادر التوكن متصفحك.',
      h1: 'فكّ ترميز JWT والتحقق منه',
      intro:
        'الصق توكن JWT لتقرأ ترويسته وادعاءاته، وتعرف متى صدر ومتى تنتهي صلاحيته، وتتحقّق من توقيعه بسرّك أو مفتاحك العام. كل شيء يجري في هذا التبويب، فلا يُرسل التوكن إلى أي مكان.',
    },
  },
}

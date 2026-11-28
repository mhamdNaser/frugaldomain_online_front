import type { ToolDetails } from '../types.ts'

// Arabic copy written for this project; have a native speaker review before launch.
export const details: ToolDetails = {
  en: {
    steps: [
      'Type or paste your entries, one per line, or keep the sample names.',
      'Optional: open Options to turn on elimination mode, weights or the tick sound.',
      'Select “Spin the wheel” or press Space.',
      'See the winner, remove it from the wheel or spin again.',
      'Open the Fairness tab to verify the result, or copy a share link to send the same wheel to others.',
    ],
    limits: [
      'Up to 100 entries of up to 60 characters each, in any language.',
      'Weights from 1 to 10: an entry with weight 3 gets three times the space and chance.',
      'Your list is saved only in this browser. Share links carry the list inside the link itself.',
      'Respects “reduce motion”: the result appears without the long animation.',
    ],
    examples: [
      'Draw a giveaway winner live and show the fairness proof to your audience.',
      'Pick who presents first in class, then remove them with elimination mode.',
      'Give team members different chances with weights, for example by number of tickets.',
    ],
    faq: [
      {
        q: 'How can I be sure the wheel is fair?',
        a: 'Before the wheel stops you see a SHA-256 fingerprint of a random seed. After the spin the seed is revealed, and the Fairness tab recomputes the winner from the seed and your exact list. If anything had been changed, the check would fail.',
      },
      {
        q: 'Is my list sent to your server?',
        a: 'No. The wheel runs in your browser. Share links keep the list after the # sign, which browsers never send to servers.',
      },
      {
        q: 'What is elimination mode?',
        a: 'Each winner is removed from the wheel automatically, so you can draw first, second and third place, or go through a whole class one by one.',
      },
    ],
  },
  ar: {
    steps: [
      'اكتب خياراتك أو الصقها، خيارًا في كل سطر، أو أبقِ الأسماء التجريبية.',
      'اختياري: افتح الإعدادات لتفعيل وضع الإقصاء أو الأوزان أو صوت النقرات.',
      'اضغط «أدر العجلة» أو مفتاح المسافة.',
      'شاهد الفائز، ثم احذفه من العجلة أو أدرها مرة أخرى.',
      'افتح تبويب العدالة للتحقق من النتيجة، أو انسخ رابط مشاركة لإرسال العجلة نفسها للآخرين.',
    ],
    limits: [
      'حتى 100 خيار، وكل خيار حتى 60 حرفًا، بأي لغة.',
      'أوزان من 1 إلى 10: الخيار بوزن 3 يأخذ ثلاثة أضعاف المساحة والفرصة.',
      'تُحفظ قائمتك في هذا المتصفح فقط. روابط المشاركة تحمل القائمة داخل الرابط نفسه.',
      'تحترم إعداد «تقليل الحركة»: تظهر النتيجة دون الدوران الطويل.',
    ],
    examples: [
      'اسحب فائز مسابقة مباشرة واعرض إثبات العدالة لجمهورك.',
      'اختر من يقدّم أولًا في الصف، ثم احذفه بوضع الإقصاء.',
      'أعطِ أعضاء الفريق فرصًا مختلفة بالأوزان، مثلًا حسب عدد التذاكر.',
    ],
    faq: [
      {
        q: 'كيف أتأكد أن العجلة عادلة؟',
        a: 'قبل أن تتوقف العجلة تظهر بصمة SHA-256 لبذرة عشوائية. بعد الدوران تظهر البذرة، ويعيد تبويب العدالة حساب الفائز من البذرة وقائمتك نفسها. لو تغيّر أي شيء لفشل التحقق.',
      },
      {
        q: 'هل تُرسل قائمتي إلى خادمكم؟',
        a: 'لا. العجلة تعمل في متصفحك. روابط المشاركة تضع القائمة بعد علامة #، والمتصفحات لا ترسل هذا الجزء إلى الخوادم أبدًا.',
      },
      {
        q: 'ما هو وضع الإقصاء؟',
        a: 'يُحذف كل فائز من العجلة تلقائيًا، فتستطيع سحب المركز الأول والثاني والثالث، أو المرور على صف كامل واحدًا تلو الآخر.',
      },
    ],
  },
}

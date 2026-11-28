import type { ToolDetails } from '../types.ts'

// Arabic ported from the old site and edited; have a native speaker review before launch.
export const details: ToolDetails = {
  en: {
    steps: [
      'Give the tool a snake_case name and a description that says what it does, when to use it and when not to. A worked sample is loaded to start from.',
      'Add parameters: a name, a type, a short description, whether it is required, and optionally a comma-separated list of allowed values to make it an enum.',
      'Read the Review list. Errors would get the tool rejected; warnings are the habits that keep a model calling it correctly.',
      'Pick the provider format (Anthropic, OpenAI, Gemini, MCP or plain JSON Schema), then copy the JSON or download it.',
    ],
    limits: [
      'Parameter types: string, number, integer, boolean, array of strings, array of numbers, and a free-form object. Nested objects with their own fields are not supported; edit the exported JSON for those.',
      'Up to 50 parameters. Tool names up to 128 characters can be typed, but the check flags anything over 64 characters or using characters other than letters, digits, underscores and hyphens.',
      'Allowed values apply to string, number, integer and array types. For numeric types, values that are not numbers are left out of the enum.',
      'OpenAI output uses the Responses API function shape with strict set to false; Chat Completions nests the same object under a function key. Anthropic and OpenAI exports are wrapped in a tools array, Gemini in functionDeclarations.',
    ],
    examples: [
      'A search_orders tool with a status enum (pending, shipped, delivered, cancelled) and a required customer_id.',
      'Export the same get_weather definition for Claude and for an MCP server without rewriting it.',
      'Check an existing tool’s description before shipping it, to catch “Search orders” style descriptions that leave the model guessing.',
    ],
    faq: [
      {
        q: 'How do the provider formats differ?',
        a: 'The JSON Schema for the parameters is identical; only the wrapper changes. Anthropic uses input_schema, OpenAI and Gemini use parameters (Gemini inside functionDeclarations), and MCP uses inputSchema.',
      },
      {
        q: 'Why does the model call the wrong tool?',
        a: 'Usually because of the description. A model chooses a tool from its name and description, so a vague one turns the choice into a guess. Say what the tool does, when to use it and when not to.',
      },
      {
        q: 'Should I use enums for parameters?',
        a: 'Yes, whenever the values form a closed set. An enum stops the model from inventing values and saves you validation code.',
      },
      {
        q: 'Is my tool definition sent anywhere?',
        a: 'No. The JSON is built in your browser; nothing is uploaded.',
      },
    ],
  },
  ar: {
    steps: [
      'أعطِ الأداة اسمًا بصيغة snake_case ووصفًا يذكر ما تفعله ومتى تُستخدم ومتى لا تُستخدم. يُحمَّل مثال جاهز لتبدأ منه.',
      'أضف الوسائط: اسمًا ونوعًا ووصفًا قصيرًا، وهل هو إلزامي، واختياريًا قائمة قيم مسموح بها مفصولة بفواصل لتحويله إلى enum.',
      'اقرأ قائمة المراجعة. الأخطاء ستؤدّي إلى رفض الأداة، والتحذيرات عادات تُبقي النموذج يستدعيها بشكل صحيح.',
      'اختر صيغة المزوّد (Anthropic أو OpenAI أو Gemini أو MCP أو JSON Schema وحده)، ثم انسخ JSON أو نزّله.',
    ],
    limits: [
      'أنواع الوسائط: نص، رقم، عدد صحيح، قيمة منطقية، مصفوفة نصوص، مصفوفة أرقام، وكائن بلا بنية محدّدة. الكائنات المتداخلة بحقولها الخاصة غير مدعومة، فعدّل JSON المُصدَّر لها.',
      'حتى 50 وسيطًا. يمكن كتابة اسم أداة حتى 128 حرفًا، لكن الفحص ينبّه إلى ما يتجاوز 64 حرفًا أو يحتوي غير الأحرف اللاتينية والأرقام والشرطة السفلية والشرطة.',
      'القيم المسموح بها تنطبق على النص والرقم والعدد الصحيح والمصفوفات. وفي الأنواع الرقمية تُستبعد القيم التي ليست أرقامًا من enum.',
      'مخرجات OpenAI بشكل دالة Responses API مع ضبط strict على false، أما Chat Completions فتضع الكائن نفسه تحت المفتاح function. تُغلَّف صادرات Anthropic وOpenAI في مصفوفة tools، وGemini في functionDeclarations.',
    ],
    examples: [
      'أداة search_orders فيها enum للحالة (pending وshipped وdelivered وcancelled) ووسيط customer_id إلزامي.',
      'صدّر تعريف get_weather نفسه لـ Claude ولخادم MCP دون إعادة كتابته.',
      'افحص وصف أداة قائمة قبل إطلاقها لتلتقط الأوصاف المبهمة مثل «بحث في الطلبات» التي تترك النموذج يخمّن.',
    ],
    faq: [
      {
        q: 'ما الفرق بين صيغ المزوّدين؟',
        a: 'مخطط JSON للوسائط متطابق، والذي يتغيّر هو الغلاف فقط: input_schema عند Anthropic، وparameters عند OpenAI وGemini (داخل functionDeclarations في Gemini)، وinputSchema في MCP.',
      },
      {
        q: 'لماذا يستدعي النموذج الأداة الخطأ؟',
        a: 'غالبًا بسبب الوصف. النموذج يختار الأداة من اسمها ووصفها، فالوصف المبهم يجعل الاختيار تخمينًا. اذكر ما تفعله الأداة، ومتى تُستخدم، ومتى لا تُستخدم.',
      },
      {
        q: 'هل أستخدم enum في الوسائط؟',
        a: 'نعم كلما كانت القيم مجموعة مغلقة. القائمة المغلقة تمنع النموذج من اختراع قيم وتغنيك عن شيفرة تحقّق إضافية.',
      },
      {
        q: 'هل يُرسل تعريف الأداة إلى أي مكان؟',
        a: 'لا. يُبنى JSON داخل متصفحك ولا يُرفع أي شيء.',
      },
    ],
  },
}

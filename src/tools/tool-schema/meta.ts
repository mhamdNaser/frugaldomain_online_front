import type { ToolMeta } from '../types.ts'

export const meta: ToolMeta = {
  category: 'ai',
  icon: 'M8 4H6a2 2 0 0 0-2 2v4l-2 2 2 2v4a2 2 0 0 0 2 2h2M16 4h2a2 2 0 0 1 2 2v4l2 2-2 2v4a2 2 0 0 1-2 2h-2M9 12h6',
  text: {
    en: {
      name: 'Function calling schema builder',
      title: 'Function Calling Schema Builder — OpenAI, Claude, MCP',
      description:
        'Build an LLM tool definition once, lint it, and export JSON for Anthropic, OpenAI, Gemini, MCP or plain JSON Schema. Free, runs in your browser.',
      h1: 'Function calling schema builder',
      intro:
        'Describe a tool once (its name, what it is for and the parameters it takes) and copy the definition in the shape Anthropic, OpenAI, Gemini or an MCP server expects. Built-in checks flag the vague descriptions and loose types that make a model call the wrong tool.',
    },
    ar: {
      name: 'باني مخطط استدعاء الدوال',
      title: 'باني مخطط استدعاء الدوال — OpenAI وClaude وMCP',
      description:
        'ابنِ تعريف أداة للنماذج اللغوية مرة واحدة وافحصه، ثم صدّره JSON لـ Anthropic وOpenAI وGemini وMCP أو JSON Schema. مجاني ويعمل في متصفحك.',
      h1: 'باني مخطط استدعاء الدوال',
      intro:
        'صِف الأداة مرة واحدة، اسمها والغرض منها والوسائط التي تأخذها، ثم انسخ التعريف بالشكل الذي تتوقّعه Anthropic أو OpenAI أو Gemini أو خادم MCP. وتنبّهك الفحوص المدمجة إلى الأوصاف المبهمة والأنواع الفضفاضة التي تجعل النموذج يستدعي الأداة الخطأ.',
    },
  },
}

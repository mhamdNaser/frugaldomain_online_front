import type { Locale } from '../../i18n.ts'

/*
 * Prices per million tokens, in US dollars, on each provider's own API, as
 * read off the provider's published pricing page on the `checked` date.
 * Cloud marketplaces (Bedrock, Vertex, Foundry) are priced separately and are
 * not modelled. These figures are a snapshot: the interface shows the date
 * and links every source, and never claims they are current.
 */

/** The date the whole table was last walked through. */
export const PRICING_CHECKED = '2026-09-20'

export type CounterId = 'anthropic' | 'openai' | 'google' | 'compatible'

export interface Vendor {
  id: string
  name: Record<Locale, string>
  counter: CounterId
  checked: string
  source: string
  sourceLabel: string
  note?: Record<Locale, string>
}

export interface Model {
  id: string
  name: string
  vendor: string
  /** Context window in tokens; null when the provider does not publish one here. */
  context: number | null
  input: number
  output: number
  /** Published cache-read price; null when there is none. */
  cachedInput: number | null
  /** Documented tokeniser difference vs. the mainstream BPE the estimate assumes. */
  tokenFactor?: number
  note?: Record<Locale, string>
}

const same = (name: string) => ({ en: name, ar: name })

export const VENDORS: Vendor[] = [
  {
    id: 'anthropic',
    name: same('Anthropic'),
    counter: 'anthropic',
    checked: '2026-09-20',
    source: 'https://platform.claude.com/docs/en/about-claude/pricing',
    sourceLabel: 'platform.claude.com',
  },
  {
    id: 'openai',
    name: same('OpenAI'),
    counter: 'openai',
    checked: '2026-09-20',
    source: 'https://developers.openai.com/api/docs/pricing',
    sourceLabel: 'developers.openai.com',
  },
  {
    id: 'google',
    name: same('Google'),
    counter: 'google',
    checked: '2026-09-20',
    source: 'https://ai.google.dev/gemini-api/docs/pricing',
    sourceLabel: 'ai.google.dev',
  },
  {
    id: 'xai',
    name: same('xAI'),
    counter: 'compatible',
    checked: '2026-09-20',
    source: 'https://docs.x.ai/docs/models',
    sourceLabel: 'docs.x.ai',
  },
  {
    id: 'deepseek',
    name: same('DeepSeek'),
    counter: 'compatible',
    checked: '2026-09-20',
    source: 'https://api-docs.deepseek.com/quick_start/pricing',
    sourceLabel: 'api-docs.deepseek.com',
  },
  {
    id: 'mistral',
    name: same('Mistral'),
    counter: 'compatible',
    checked: '2026-09-20',
    source: 'https://mistral.ai/pricing/api',
    sourceLabel: 'mistral.ai',
  },
  {
    id: 'together',
    name: { en: 'Open weights', ar: 'أوزان مفتوحة' },
    counter: 'compatible',
    checked: '2026-09-20',
    source: 'https://www.together.ai/pricing',
    sourceLabel: 'together.ai',
    note: {
      en: "An open-weight model is sold by whoever hosts it. These are Together AI's rates; another host will charge something else for the same weights.",
      ar: 'النموذج مفتوح الأوزان يبيعه من يستضيفه. هذه أسعار Together AI، وسيتقاضى مستضيف آخر سعرًا مختلفًا للأوزان نفسها.',
    },
  },
]

export const vendorById = (id: string): Vendor | undefined =>
  VENDORS.find((v) => v.id === id)

const doubles200k = {
  en: 'Doubles for a request whose prompt reaches 200K tokens.',
  ar: 'يتضاعف للطلب الذي يبلغ البرومبت فيه 200K توكن.',
}
const deepseekPeak = {
  en: 'Peak rate. Half price outside 01:00–04:00 and 06:00–10:00 UTC on weekdays.',
  ar: 'سعر الذروة. نصف السعر خارج الفترتين 01:00–04:00 و06:00–10:00 بتوقيت UTC في أيام العمل.',
}

/** Anthropic documents ~30% more tokens for Claude 4.7 and later. */
export const MODELS: Model[] = [
  // Anthropic
  {
    id: 'claude-fable-5-1',
    name: 'Claude Fable 5.1',
    vendor: 'anthropic',
    context: 1_000_000,
    input: 10,
    output: 50,
    cachedInput: 0.25,
    tokenFactor: 1.3,
  },
  {
    id: 'claude-opus-5',
    name: 'Claude Opus 5',
    vendor: 'anthropic',
    context: 1_000_000,
    input: 5,
    output: 25,
    cachedInput: 0.5,
    tokenFactor: 1.3,
  },
  {
    id: 'claude-opus-4-8',
    name: 'Claude Opus 4.8',
    vendor: 'anthropic',
    context: 1_000_000,
    input: 5,
    output: 25,
    cachedInput: 0.5,
    tokenFactor: 1.3,
  },
  {
    id: 'claude-sonnet-5',
    name: 'Claude Sonnet 5',
    vendor: 'anthropic',
    context: 1_000_000,
    input: 2,
    output: 10,
    cachedInput: 0.2,
    tokenFactor: 1.3,
  },
  {
    id: 'claude-sonnet-4-6',
    name: 'Claude Sonnet 4.6',
    vendor: 'anthropic',
    context: 1_000_000,
    input: 3,
    output: 15,
    cachedInput: 0.3,
  },
  {
    id: 'claude-haiku-4-5',
    name: 'Claude Haiku 4.5',
    vendor: 'anthropic',
    context: 200_000,
    input: 1,
    output: 5,
    cachedInput: 0.1,
  },
  // OpenAI
  {
    id: 'gpt-6-astra',
    name: 'GPT-6 Astra',
    vendor: 'openai',
    context: 1_050_000,
    input: 10,
    output: 50,
    cachedInput: 1,
  },
  {
    id: 'gpt-5-6-sol',
    name: 'GPT-5.6 Sol',
    vendor: 'openai',
    context: 1_050_000,
    input: 4,
    output: 20,
    cachedInput: 0.4,
  },
  {
    id: 'gpt-5-6-terra',
    name: 'GPT-5.6 Terra',
    vendor: 'openai',
    context: 1_050_000,
    input: 2,
    output: 12,
    cachedInput: 0.2,
  },
  {
    id: 'gpt-5-6-luna',
    name: 'GPT-5.6 Luna',
    vendor: 'openai',
    context: 1_050_000,
    input: 0.2,
    output: 1.2,
    cachedInput: 0.02,
  },
  {
    id: 'gpt-5-4',
    name: 'GPT-5.4',
    vendor: 'openai',
    context: 272_000,
    input: 2.5,
    output: 15,
    cachedInput: 0.25,
  },
  {
    id: 'gpt-5-4-mini',
    name: 'GPT-5.4 mini',
    vendor: 'openai',
    context: null,
    input: 0.75,
    output: 4.5,
    cachedInput: 0.075,
  },
  {
    id: 'gpt-5-nano',
    name: 'GPT-5 nano',
    vendor: 'openai',
    context: null,
    input: 0.05,
    output: 0.4,
    cachedInput: 0.005,
  },
  // Google
  {
    id: 'gemini-3-1-pro',
    name: 'Gemini 3.1 Pro',
    vendor: 'google',
    context: 1_000_000,
    input: 2,
    output: 12,
    cachedInput: 0.2,
    note: {
      en: 'Rises to $4 / $18 on prompts over 200K tokens.',
      ar: 'يرتفع إلى $4 / $18 للبرومبتات التي تتجاوز 200K توكن.',
    },
  },
  {
    id: 'gemini-3-8-flash',
    name: 'Gemini 3.8 Flash',
    vendor: 'google',
    context: 1_000_000,
    input: 0.75,
    output: 3.75,
    cachedInput: 0.075,
    note: {
      en: 'Promotional rate to 31 December 2026; doubles on 1 January 2027.',
      ar: 'سعر ترويجي حتى 31 ديسمبر 2026، ويتضاعف في 1 يناير 2027.',
    },
  },
  {
    id: 'gemini-3-5-flash',
    name: 'Gemini 3.5 Flash',
    vendor: 'google',
    context: 1_000_000,
    input: 1.5,
    output: 9,
    cachedInput: 0.15,
  },
  {
    id: 'gemini-3-5-flash-lite',
    name: 'Gemini 3.5 Flash-Lite',
    vendor: 'google',
    context: null,
    input: 0.3,
    output: 2.5,
    cachedInput: 0.03,
  },
  {
    id: 'gemini-2-5-flash-lite',
    name: 'Gemini 2.5 Flash-Lite',
    vendor: 'google',
    context: null,
    input: 0.1,
    output: 0.4,
    cachedInput: 0.01,
    note: {
      en: 'Text, image and video input; audio input is priced higher.',
      ar: 'لمدخلات النص والصور والفيديو، أما مدخلات الصوت فسعرها أعلى.',
    },
  },
  // xAI
  {
    id: 'grok-4-6',
    name: 'Grok 4.6',
    vendor: 'xai',
    context: 500_000,
    input: 2,
    output: 6,
    cachedInput: 0.5,
    note: doubles200k,
  },
  {
    id: 'grok-4-3',
    name: 'Grok 4.3',
    vendor: 'xai',
    context: 1_000_000,
    input: 1.25,
    output: 2.5,
    cachedInput: 0.2,
    note: doubles200k,
  },
  // DeepSeek
  {
    id: 'deepseek-v4-pro',
    name: 'DeepSeek V4 Pro',
    vendor: 'deepseek',
    context: 1_000_000,
    input: 1.32,
    output: 3.96,
    cachedInput: 0.044,
    note: deepseekPeak,
  },
  {
    id: 'deepseek-flash',
    name: 'DeepSeek Flash',
    vendor: 'deepseek',
    context: 1_000_000,
    input: 0.3,
    output: 1.2,
    cachedInput: 0.006,
    note: deepseekPeak,
  },
  // Mistral
  {
    id: 'mistral-medium-3-5',
    name: 'Mistral Medium 3.5',
    vendor: 'mistral',
    context: null,
    input: 1.5,
    output: 7.5,
    cachedInput: null,
  },
  {
    id: 'mistral-small-4',
    name: 'Mistral Small 4',
    vendor: 'mistral',
    context: null,
    input: 0.15,
    output: 0.6,
    cachedInput: null,
  },
  {
    id: 'codestral',
    name: 'Codestral',
    vendor: 'mistral',
    context: null,
    input: 0.3,
    output: 0.9,
    cachedInput: null,
  },
  // Open weights, as hosted by Together AI
  {
    id: 'llama-3-3-70b',
    name: 'Llama 3.3 70B',
    vendor: 'together',
    context: null,
    input: 1.04,
    output: 1.04,
    cachedInput: null,
  },
  {
    id: 'qwen-3-8',
    name: 'Qwen3.8 (2.4T-A95B)',
    vendor: 'together',
    context: null,
    input: 2,
    output: 6,
    cachedInput: null,
  },
  {
    id: 'qwen-3-8-flash',
    name: 'Qwen3.8 Flash',
    vendor: 'together',
    context: null,
    input: 0.15,
    output: 0.47,
    cachedInput: null,
  },
  {
    id: 'glm-5-3',
    name: 'GLM-5.3',
    vendor: 'together',
    context: null,
    input: 1.4,
    output: 4.4,
    cachedInput: null,
  },
  {
    id: 'kimi-k3',
    name: 'Kimi K3',
    vendor: 'together',
    context: null,
    input: 3,
    output: 15,
    cachedInput: null,
  },
]

export interface Cost {
  input: number
  output: number
  total: number
  inputTokens: number
  outputTokens: number
  cacheKnown: boolean
}

export function costOf({
  inputTokens,
  outputTokens,
  model,
  cachedShare = 0,
}: {
  inputTokens: number
  outputTokens: number
  model: Model
  /** 0–1 share of the input billed at the cache-read rate. */
  cachedShare?: number
}): Cost {
  const factor = model.tokenFactor ?? 1
  const scaledInput = inputTokens * factor
  const scaledOutput = outputTokens * factor
  const cacheKnown = typeof model.cachedInput === 'number'
  // No published cache rate: cached tokens are billed as fresh ones rather
  // than discounted by a number this page invented.
  const cacheRate = model.cachedInput ?? model.input
  const cached = Math.min(1, Math.max(0, cachedShare)) * scaledInput
  const fresh = scaledInput - cached
  const input =
    (fresh / 1_000_000) * model.input + (cached / 1_000_000) * cacheRate
  const output = (scaledOutput / 1_000_000) * model.output
  return {
    input,
    output,
    total: input + output,
    inputTokens: Math.round(scaledInput),
    outputTokens: Math.round(scaledOutput),
    cacheKnown,
  }
}

const usd = new Intl.NumberFormat('en-US')

export function formatMoney(amount: number): string {
  if (!Number.isFinite(amount)) return '–'
  if (amount === 0) return '$0'
  if (amount < 0.01) return `$${amount.toFixed(5)}`
  if (amount < 1) return `$${amount.toFixed(4)}`
  if (amount < 1000) return `$${amount.toFixed(2)}`
  return `$${usd.format(Math.round(amount))}`
}

/** 1_050_000 → "1.05M", 272_000 → "272K", null → null. */
export function formatContext(context: number | null): string | null {
  if (!context) return null
  if (context >= 1_000_000) {
    const m = context / 1_000_000
    return `${m % 1 === 0 ? m : m.toFixed(2)}M`
  }
  return `${Math.round(context / 1000)}K`
}

/* ------------------------------------------------------------------ */
/* How to get the exact count, per provider                           */
/* ------------------------------------------------------------------ */

export type SnippetLanguage = 'python' | 'typescript' | 'curl'

/** A real API model name per counter, so the snippet runs as pasted. */
export const COUNTER_EXAMPLE_MODEL: Record<CounterId, string> = {
  anthropic: 'claude-opus-5',
  openai: 'gpt-5.6-terra',
  google: 'gemini-3.8-flash',
  compatible: 'deepseek-v4-pro',
}

export const COUNTER_IDS: CounterId[] = [
  'anthropic',
  'openai',
  'google',
  'compatible',
]

const SNIPPETS: Record<
  CounterId,
  Record<SnippetLanguage, (m: string) => string>
> = {
  anthropic: {
    curl: (m) => `curl https://api.anthropic.com/v1/messages/count_tokens \\
  -H "x-api-key: $ANTHROPIC_API_KEY" \\
  -H "anthropic-version: 2023-06-01" \\
  -H "content-type: application/json" \\
  -d '{
    "model": "${m}",
    "messages": [{ "role": "user", "content": "your text here" }]
  }'`,
    typescript: (m) => `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const { input_tokens } = await client.messages.countTokens({
  model: "${m}",
  messages: [{ role: "user", content: text }],
});

console.log(input_tokens);`,
    python: (m) => `import anthropic

client = anthropic.Anthropic()

count = client.messages.count_tokens(
    model="${m}",
    messages=[{"role": "user", "content": text}],
)

print(count.input_tokens)`,
  },
  openai: {
    python: (m) => `import tiktoken

encoding = tiktoken.encoding_for_model("${m}")

print(len(encoding.encode(text)))`,
    typescript: (m) => `import { encoding_for_model } from "tiktoken";

const encoding = encoding_for_model("${m}");
const tokens = encoding.encode(text);

console.log(tokens.length);
encoding.free();`,
    curl: (
      m,
    ) => `# tiktoken is a library, not an endpoint. To read the count the
# API itself billed, send the request and look at the usage block
# that comes back with the response:

curl https://api.openai.com/v1/responses \\
  -H "Authorization: Bearer $OPENAI_API_KEY" \\
  -H "content-type: application/json" \\
  -d '{ "model": "${m}", "input": "your text here" }' \\
  | jq .usage`,
  },
  google: {
    python: (m) => `from google import genai

client = genai.Client()

result = client.models.count_tokens(
    model="${m}",
    contents=text,
)

print(result.total_tokens)`,
    typescript: (m) => `import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});

const { totalTokens } = await ai.models.countTokens({
  model: "${m}",
  contents: text,
});

console.log(totalTokens);`,
    curl: (
      m,
    ) => `curl "https://generativelanguage.googleapis.com/v1beta/models/${m}:countTokens" \\
  -H "x-goog-api-key: $GEMINI_API_KEY" \\
  -H "content-type: application/json" \\
  -d '{ "contents": [{ "parts": [{ "text": "your text here" }] }] }'`,
  },
  compatible: {
    python: (m) => `from openai import OpenAI

# point base_url at the provider you are pricing
client = OpenAI(base_url="https://api.provider.com/v1", api_key=KEY)

response = client.chat.completions.create(
    model="${m}",
    messages=[{"role": "user", "content": text}],
    max_tokens=1,
)

print(response.usage.prompt_tokens)`,
    typescript: (m) => `import OpenAI from "openai";

// point baseURL at the provider you are pricing
const client = new OpenAI({ baseURL: "https://api.provider.com/v1", apiKey: KEY });

const response = await client.chat.completions.create({
  model: "${m}",
  messages: [{ role: "user", content: text }],
  max_tokens: 1,
});

console.log(response.usage.prompt_tokens);`,
    curl: (m) => `curl https://api.provider.com/v1/chat/completions \\
  -H "Authorization: Bearer $API_KEY" \\
  -H "content-type: application/json" \\
  -d '{
    "model": "${m}",
    "messages": [{ "role": "user", "content": "your text here" }],
    "max_tokens": 1
  }' | jq .usage`,
  },
}

export const snippetFor = (counter: CounterId, language: SnippetLanguage) =>
  SNIPPETS[counter][language](COUNTER_EXAMPLE_MODEL[counter])

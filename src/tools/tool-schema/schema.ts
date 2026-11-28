/**
 * Tool definitions for function calling, in the shapes the providers accept.
 *
 * The JSON Schema underneath is the same everywhere; what differs is the
 * envelope: Anthropic nests it under `input_schema`, OpenAI under
 * `parameters`, Gemini under `functionDeclarations[].parameters`, MCP under
 * `inputSchema`.
 *
 * The lint rules matter more than the conversion: a model chooses a tool by
 * reading its description, so an empty or vague one is the reason the model
 * called the wrong tool.
 */

export type ParamType =
  | 'string'
  | 'number'
  | 'integer'
  | 'boolean'
  | 'string[]'
  | 'number[]'
  | 'object'

export const TYPES: ParamType[] = [
  'string',
  'number',
  'integer',
  'boolean',
  'string[]',
  'number[]',
  'object',
]

export interface Parameter {
  /** Stable key for React lists; not exported. */
  key: string
  name: string
  type: ParamType
  description: string
  required: boolean
  /** Comma-separated allowed values; becomes an enum. */
  choices: string
}

export interface Tool {
  name: string
  description: string
  parameters: Parameter[]
}

type JsonSchema = Record<string, unknown>

function schemaForType(type: ParamType): JsonSchema {
  switch (type) {
    case 'string[]':
      return { type: 'array', items: { type: 'string' } }
    case 'number[]':
      return { type: 'array', items: { type: 'number' } }
    case 'object':
      return { type: 'object', additionalProperties: true }
    default:
      return { type }
  }
}

export const parseChoices = (choices: string): string[] =>
  choices
    .split(',')
    .map((c) => c.trim())
    .filter(Boolean)

/** The parameters object, shared by every provider's envelope. */
export function buildJsonSchema(parameters: Parameter[]): JsonSchema {
  const properties: Record<string, JsonSchema> = {}
  const required: string[] = []

  for (const p of parameters) {
    const name = p.name.trim()
    if (!name) continue
    const property = schemaForType(p.type)
    const description = p.description.trim()
    if (description) property.description = description

    const choices = parseChoices(p.choices)
    if (choices.length && p.type !== 'boolean' && p.type !== 'object') {
      // An enum turns "the model might pass anything" into a closed set.
      if (p.type === 'string[]' || p.type === 'number[]') {
        const items = property.items as JsonSchema
        property.items = {
          ...items,
          enum: p.type === 'number[]' ? numeric(choices) : choices,
        }
      } else {
        property.enum =
          p.type === 'number' || p.type === 'integer'
            ? numeric(choices)
            : choices
      }
    }
    properties[name] = property
    if (p.required && !required.includes(name)) required.push(name)
  }

  return {
    type: 'object',
    properties,
    ...(required.length ? { required } : {}),
  }
}

const numeric = (choices: string[]) =>
  choices.map(Number).filter((n) => Number.isFinite(n))

/* ------------------------------------------------------------------ */
/* Envelopes                                                           */
/* ------------------------------------------------------------------ */

export type FormatId = 'anthropic' | 'openai' | 'gemini' | 'mcp' | 'schema'

export const FORMATS: { id: FormatId; label: string; filename: string }[] = [
  { id: 'anthropic', label: 'Anthropic', filename: 'tool.anthropic.json' },
  { id: 'openai', label: 'OpenAI', filename: 'tool.openai.json' },
  { id: 'gemini', label: 'Gemini', filename: 'tool.gemini.json' },
  { id: 'mcp', label: 'MCP', filename: 'tool.mcp.json' },
  { id: 'schema', label: 'JSON Schema', filename: 'parameters.schema.json' },
]

export function toFormat(id: FormatId, tool: Tool): JsonSchema {
  const schema = buildJsonSchema(tool.parameters)
  const name = tool.name.trim() || 'unnamed_tool'
  const description = tool.description.trim()
  switch (id) {
    case 'anthropic':
      return { name, description, input_schema: schema }
    case 'openai':
      // Responses API function tool. strict mode requires every property to
      // be required and additionalProperties false, so it is off here.
      return {
        type: 'function',
        name,
        description,
        parameters: schema,
        strict: false,
      }
    case 'gemini':
      return { name, description, parameters: schema }
    case 'mcp':
      return { name, description, inputSchema: schema }
    default:
      return schema
  }
}

/** The text to copy or download, wrapped the way each API takes it. */
export function serialise(id: FormatId, tool: Tool): string {
  const value = toFormat(id, tool)
  if (id === 'gemini')
    return JSON.stringify({ functionDeclarations: [value] }, null, 2)
  if (id === 'anthropic' || id === 'openai')
    return JSON.stringify([value], null, 2)
  return JSON.stringify(value, null, 2)
}

/* ------------------------------------------------------------------ */
/* Lint                                                                */
/* ------------------------------------------------------------------ */

const NAME_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/

export type LintCode =
  | 'noName'
  | 'badName'
  | 'notSnake'
  | 'noDescription'
  | 'shortDescription'
  | 'paramNoName'
  | 'paramDuplicate'
  | 'paramNoDescription'
  | 'paramFreeObject'
  | 'paramBadNumberChoice'
  | 'noParameters'
  | 'nothingRequired'

export interface Problem {
  level: 'error' | 'warning'
  code: LintCode
  /** Parameter name, or its 1-based position when it has no name. */
  label?: string
  position?: number
}

/**
 * The checks that decide whether a model uses the tool correctly, which is
 * a different question from whether the JSON parses.
 */
export function lintTool(tool: Tool): Problem[] {
  const problems: Problem[] = []
  const name = tool.name.trim()
  const description = tool.description.trim()

  if (!name) problems.push({ level: 'error', code: 'noName' })
  else if (!NAME_PATTERN.test(name))
    problems.push({ level: 'error', code: 'badName' })
  else if (!/^[a-z][a-z0-9_]*$/.test(name))
    problems.push({ level: 'warning', code: 'notSnake' })

  if (!description) problems.push({ level: 'error', code: 'noDescription' })
  else if (description.length < 30)
    problems.push({ level: 'warning', code: 'shortDescription' })

  const seen = new Set<string>()
  tool.parameters.forEach((p, index) => {
    const pname = p.name.trim()
    if (!pname) {
      problems.push({
        level: 'error',
        code: 'paramNoName',
        position: index + 1,
      })
      return
    }
    if (seen.has(pname))
      problems.push({ level: 'error', code: 'paramDuplicate', label: pname })
    seen.add(pname)
    if (!p.description.trim())
      problems.push({
        level: 'warning',
        code: 'paramNoDescription',
        label: pname,
      })
    if (p.type === 'object')
      problems.push({ level: 'warning', code: 'paramFreeObject', label: pname })
    if (
      (p.type === 'number' || p.type === 'integer' || p.type === 'number[]') &&
      parseChoices(p.choices).some((c) => !Number.isFinite(Number(c)))
    )
      problems.push({
        level: 'warning',
        code: 'paramBadNumberChoice',
        label: pname,
      })
  })

  if (!tool.parameters.length)
    problems.push({ level: 'warning', code: 'noParameters' })
  else if (!tool.parameters.some((p) => p.required))
    problems.push({ level: 'warning', code: 'nothingRequired' })

  return problems
}

/** A worked example rather than an empty form. */
export const SAMPLE_TOOL: Tool = {
  name: 'search_orders',
  description:
    "Search the customer's orders by status, date or product. Use it whenever the customer asks about an order they have already placed. Do not use it to create, cancel or modify an order.",
  parameters: [
    {
      key: 'p1',
      name: 'query',
      type: 'string',
      description:
        'Free text to match against the product name or the order reference.',
      required: false,
      choices: '',
    },
    {
      key: 'p2',
      name: 'status',
      type: 'string',
      description: 'Restrict the search to orders in this state.',
      required: false,
      choices: 'pending, shipped, delivered, cancelled',
    },
    {
      key: 'p3',
      name: 'limit',
      type: 'integer',
      description:
        'How many orders to return, newest first. Defaults to ten on the server.',
      required: false,
      choices: '',
    },
    {
      key: 'p4',
      name: 'customer_id',
      type: 'string',
      description: 'The customer whose orders to search.',
      required: true,
      choices: '',
    },
  ],
}

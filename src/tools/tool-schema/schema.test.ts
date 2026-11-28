import { expect, test } from 'vitest'
import {
  buildJsonSchema,
  lintTool,
  SAMPLE_TOOL,
  serialise,
  type Parameter,
  type Tool,
} from './schema.ts'

const param = (p: Partial<Parameter>): Parameter => ({
  key: 'k',
  name: 'x',
  type: 'string',
  description: 'An x value.',
  required: false,
  choices: '',
  ...p,
})

test('builds the parameters schema with enums and required', () => {
  const schema = buildJsonSchema(SAMPLE_TOOL.parameters)
  expect(schema).toEqual({
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description:
          'Free text to match against the product name or the order reference.',
      },
      status: {
        type: 'string',
        description: 'Restrict the search to orders in this state.',
        enum: ['pending', 'shipped', 'delivered', 'cancelled'],
      },
      limit: {
        type: 'integer',
        description:
          'How many orders to return, newest first. Defaults to ten on the server.',
      },
      customer_id: {
        type: 'string',
        description: 'The customer whose orders to search.',
      },
    },
    required: ['customer_id'],
  })
})

test('array, numeric and object types', () => {
  const schema = buildJsonSchema([
    param({ name: 'tags', type: 'string[]', choices: 'a, b' }),
    param({ name: 'sizes', type: 'number[]', choices: '1, 2, x' }),
    param({ name: 'n', type: 'integer', choices: '1, 5' }),
    param({
      name: 'meta',
      type: 'object',
      description: '',
      choices: 'ignored',
    }),
    param({ name: '', type: 'string' }),
  ]) as { properties: Record<string, unknown>; required?: string[] }
  expect(schema.properties).toEqual({
    tags: {
      type: 'array',
      items: { type: 'string', enum: ['a', 'b'] },
      description: 'An x value.',
    },
    sizes: {
      type: 'array',
      items: { type: 'number', enum: [1, 2] },
      description: 'An x value.',
    },
    n: { type: 'integer', description: 'An x value.', enum: [1, 5] },
    meta: { type: 'object', additionalProperties: true },
  })
  expect(schema.required).toBeUndefined()
})

test('provider envelopes', () => {
  const anthropic = JSON.parse(serialise('anthropic', SAMPLE_TOOL))
  expect(anthropic).toHaveLength(1)
  expect(Object.keys(anthropic[0])).toEqual([
    'name',
    'description',
    'input_schema',
  ])

  const openai = JSON.parse(serialise('openai', SAMPLE_TOOL))
  expect(Object.keys(openai[0])).toEqual([
    'type',
    'name',
    'description',
    'parameters',
    'strict',
  ])
  expect(openai[0].type).toBe('function')
  expect(openai[0].strict).toBe(false)

  const gemini = JSON.parse(serialise('gemini', SAMPLE_TOOL))
  expect(Object.keys(gemini)).toEqual(['functionDeclarations'])
  expect(Object.keys(gemini.functionDeclarations[0])).toEqual([
    'name',
    'description',
    'parameters',
  ])

  const mcp = JSON.parse(serialise('mcp', SAMPLE_TOOL))
  expect(Object.keys(mcp)).toEqual(['name', 'description', 'inputSchema'])

  const schema = JSON.parse(serialise('schema', SAMPLE_TOOL))
  expect(schema.type).toBe('object')
  expect(schema.required).toEqual(['customer_id'])
})

test('unnamed tool falls back to a placeholder name', () => {
  const empty: Tool = { name: ' ', description: '', parameters: [] }
  expect(JSON.parse(serialise('mcp', empty)).name).toBe('unnamed_tool')
})

const codes = (tool: Tool) => lintTool(tool).map((p) => `${p.level}:${p.code}`)

test('sample lints clean', () => {
  expect(lintTool(SAMPLE_TOOL)).toEqual([])
})

test('lint: names and descriptions', () => {
  expect(codes({ name: '', description: '', parameters: [] })).toEqual([
    'error:noName',
    'error:noDescription',
    'warning:noParameters',
  ])
  expect(codes({ ...SAMPLE_TOOL, name: 'get weather' })).toEqual([
    'error:badName',
  ])
  expect(codes({ ...SAMPLE_TOOL, name: 'x'.repeat(65) })).toEqual([
    'error:badName',
  ])
  expect(codes({ ...SAMPLE_TOOL, name: 'GetWeather' })).toEqual([
    'warning:notSnake',
  ])
  expect(codes({ ...SAMPLE_TOOL, description: 'Search.' })).toEqual([
    'warning:shortDescription',
  ])
})

test('lint: parameters', () => {
  const tool: Tool = {
    ...SAMPLE_TOOL,
    parameters: [
      param({ name: 'a', required: true }),
      param({ name: 'a' }),
      param({ name: '' }),
      param({ name: 'b', description: '' }),
      param({ name: 'c', type: 'object' }),
      param({ name: 'd', type: 'integer', choices: '1, two' }),
    ],
  }
  const problems = lintTool(tool)
  expect(problems.map((p) => p.code)).toEqual([
    'paramDuplicate',
    'paramNoName',
    'paramNoDescription',
    'paramFreeObject',
    'paramBadNumberChoice',
  ])
  expect(problems[1]!.position).toBe(3)
  expect(
    codes({ ...SAMPLE_TOOL, parameters: [param({ required: false })] }),
  ).toEqual(['warning:nothingRequired'])
})

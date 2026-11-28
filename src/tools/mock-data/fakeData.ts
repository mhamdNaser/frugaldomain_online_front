/**
 * Seeded fake data with an Arabic locale. The same seed and settings always
 * give the same rows, so output is safe for fixtures, screenshots and the
 * prerendered page (hydration).
 */

export const MAX_ROWS = 10_000
export const MAX_SEED = 64

export type Script = 'ar' | 'en'
type Pair = readonly [ar: string, en: string]

/** mulberry32: small, fast, and good enough for names and prices. */
export function rng(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** FNV-1a hash of the seed text. */
export function seedFrom(text: string): number {
  let hash = 2166136261
  for (const ch of text) {
    hash ^= ch.codePointAt(0)!
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

const MALE: readonly Pair[] = [
  ['محمد', 'Mohammad'],
  ['أحمد', 'Ahmad'],
  ['عمر', 'Omar'],
  ['يوسف', 'Youssef'],
  ['خالد', 'Khaled'],
  ['عبد الرحمن', 'Abdulrahman'],
  ['زياد', 'Ziad'],
  ['بشار', 'Bashar'],
  ['نصر الدين', 'Nasreddine'],
  ['حسان', 'Hassan'],
  ['أنس', 'Anas'],
  ['كريم', 'Karim'],
  ['طارق', 'Tarek'],
  ['سامر', 'Samer'],
  ['مالك', 'Malek'],
  ['جواد', 'Jawad'],
  ['إياد', 'Iyad'],
  ['رامي', 'Rami'],
  ['وسيم', 'Wassim'],
  ['فادي', 'Fadi'],
]

const FEMALE: readonly Pair[] = [
  ['فاطمة', 'Fatima'],
  ['مريم', 'Mariam'],
  ['نور', 'Nour'],
  ['سارة', 'Sara'],
  ['ليلى', 'Layla'],
  ['هدى', 'Huda'],
  ['رنا', 'Rana'],
  ['دعاء', 'Doaa'],
  ['أسماء', 'Asmaa'],
  ['لمى', 'Lama'],
  ['ريم', 'Reem'],
  ['جنى', 'Jana'],
  ['سلمى', 'Salma'],
  ['ياسمين', 'Yasmin'],
  ['زينب', 'Zainab'],
  ['آية', 'Aya'],
  ['رغد', 'Raghad'],
  ['شهد', 'Shahd'],
  ['بيان', 'Bayan'],
  ['تالا', 'Tala'],
]

const FAMILY: readonly Pair[] = [
  ['الحسن', 'Al-Hasan'],
  ['العلي', 'Al-Ali'],
  ['الخطيب', 'Al-Khatib'],
  ['حمدان', 'Hamdan'],
  ['الشامي', 'Al-Shami'],
  ['قاسم', 'Qasem'],
  ['الزهراني', 'Al-Zahrani'],
  ['الدباغ', 'Al-Dabbagh'],
  ['نصر الدين', 'Nasreddine'],
  ['الحلبي', 'Al-Halabi'],
  ['المصري', 'Al-Masri'],
  ['السيد', 'Al-Sayed'],
  ['الرفاعي', 'Al-Rifai'],
  ['الجابر', 'Al-Jaber'],
  ['العمري', 'Al-Omari'],
  ['البكري', 'Al-Bakri'],
  ['الخوري', 'Al-Khoury'],
  ['شعبان', 'Shaaban'],
  ['الطويل', 'Al-Taweel'],
  ['الأسمر', 'Al-Asmar'],
]

export interface Country {
  id: 'sy' | 'sa' | 'ae' | 'eg' | 'ma'
  name: Pair
  dial: string
  currency: string
  mobile: readonly string[]
  cities: readonly Pair[]
}

export const COUNTRIES: readonly Country[] = [
  {
    id: 'sy',
    name: ['سوريا', 'Syria'],
    dial: '+963',
    currency: 'SYP',
    mobile: ['93', '94', '95', '98', '99'],
    cities: [
      ['دمشق', 'Damascus'],
      ['حلب', 'Aleppo'],
      ['حمص', 'Homs'],
      ['اللاذقية', 'Latakia'],
      ['حماة', 'Hama'],
      ['طرطوس', 'Tartus'],
      ['دير الزور', 'Deir ez-Zor'],
      ['السويداء', 'As-Suwayda'],
    ],
  },
  {
    id: 'sa',
    name: ['السعودية', 'Saudi Arabia'],
    dial: '+966',
    currency: 'SAR',
    mobile: ['50', '53', '54', '55', '56', '58'],
    cities: [
      ['الرياض', 'Riyadh'],
      ['جدة', 'Jeddah'],
      ['الدمام', 'Dammam'],
      ['مكة', 'Mecca'],
      ['المدينة', 'Medina'],
      ['الخبر', 'Khobar'],
      ['أبها', 'Abha'],
      ['تبوك', 'Tabuk'],
    ],
  },
  {
    id: 'ae',
    name: ['الإمارات', 'United Arab Emirates'],
    dial: '+971',
    currency: 'AED',
    mobile: ['50', '52', '54', '55', '56', '58'],
    cities: [
      ['دبي', 'Dubai'],
      ['أبو ظبي', 'Abu Dhabi'],
      ['الشارقة', 'Sharjah'],
      ['العين', 'Al Ain'],
      ['عجمان', 'Ajman'],
      ['رأس الخيمة', 'Ras Al Khaimah'],
      ['الفجيرة', 'Fujairah'],
      ['أم القيوين', 'Umm Al Quwain'],
    ],
  },
  {
    id: 'eg',
    name: ['مصر', 'Egypt'],
    dial: '+20',
    currency: 'EGP',
    mobile: ['10', '11', '12', '15'],
    cities: [
      ['القاهرة', 'Cairo'],
      ['الإسكندرية', 'Alexandria'],
      ['الجيزة', 'Giza'],
      ['المنصورة', 'Mansoura'],
      ['أسيوط', 'Asyut'],
      ['طنطا', 'Tanta'],
      ['بورسعيد', 'Port Said'],
      ['الأقصر', 'Luxor'],
    ],
  },
  {
    id: 'ma',
    name: ['المغرب', 'Morocco'],
    dial: '+212',
    currency: 'MAD',
    mobile: ['6', '7'],
    cities: [
      ['الدار البيضاء', 'Casablanca'],
      ['الرباط', 'Rabat'],
      ['فاس', 'Fez'],
      ['مراكش', 'Marrakesh'],
      ['طنجة', 'Tangier'],
      ['أغادير', 'Agadir'],
      ['مكناس', 'Meknes'],
      ['وجدة', 'Oujda'],
    ],
  },
]

const STREETS: readonly Pair[] = [
  ['شارع الثورة', 'Al-Thawra Street'],
  ['شارع بغداد', 'Baghdad Street'],
  ['شارع الجلاء', 'Al-Jalaa Street'],
  ['طريق المطار', 'Airport Road'],
  ['شارع الملك فهد', 'King Fahd Road'],
  ['شارع الأمير سلطان', 'Prince Sultan Street'],
  ['شارع النيل', 'Nile Street'],
  ['شارع الحمراء', 'Al-Hamra Street'],
]

const DISTRICTS: readonly Pair[] = [
  ['المزة', 'Mazzeh'],
  ['الروضة', 'Al-Rawda'],
  ['العليا', 'Al-Olaya'],
  ['النخيل', 'Al-Nakheel'],
  ['الزمالك', 'Zamalek'],
  ['المعادي', 'Maadi'],
  ['الجميزة', 'Gemmayzeh'],
  ['البرشاء', 'Al-Barsha'],
]

const COMPANY_PREFIX: readonly Pair[] = [
  ['شركة', 'Company'],
  ['مؤسسة', 'Establishment'],
  ['مجموعة', 'Group'],
  ['دار', 'House'],
]
const COMPANY_NAME: readonly Pair[] = [
  ['الأفق', 'Al-Ufuq'],
  ['النخبة', 'Al-Nukhba'],
  ['المدى', 'Al-Mada'],
  ['الرواد', 'Al-Ruwad'],
  ['البيان', 'Al-Bayan'],
  ['الإتقان', 'Al-Itqan'],
  ['الواحة', 'Al-Waha'],
  ['السنابل', 'Al-Sanabel'],
]
const COMPANY_FIELD: readonly Pair[] = [
  ['للتقنية', 'Technology'],
  ['للتجارة', 'Trading'],
  ['للمقاولات', 'Contracting'],
  ['للاستشارات', 'Consulting'],
  ['للنقل', 'Logistics'],
  ['للتصميم', 'Design'],
]
const JOBS: readonly Pair[] = [
  ['مهندس برمجيات', 'Software Engineer'],
  ['مصمم واجهات', 'UI Designer'],
  ['محلل بيانات', 'Data Analyst'],
  ['مدير مشروع', 'Project Manager'],
  ['مهندس شبكات', 'Network Engineer'],
  ['كاتب محتوى', 'Content Writer'],
  ['محاسب', 'Accountant'],
  ['مسؤول تسويق', 'Marketing Lead'],
  ['مطور واجهات خلفية', 'Backend Developer'],
  ['مختص دعم فني', 'Support Specialist'],
]
const PRODUCTS: readonly Pair[] = [
  ['لوحة مفاتيح ميكانيكية', 'Mechanical Keyboard'],
  ['سماعات لاسلكية', 'Wireless Headphones'],
  ['حقيبة حاسوب', 'Laptop Bag'],
  ['شاشة مكتبية', 'Desktop Monitor'],
  ['كرسي مكتبي', 'Office Chair'],
  ['قهوة مختصة', 'Specialty Coffee'],
  ['دفتر ملاحظات', 'Notebook'],
  ['شاحن سريع', 'Fast Charger'],
]
const DEPARTMENTS: readonly Pair[] = [
  ['الهندسة', 'Engineering'],
  ['التصميم', 'Design'],
  ['المبيعات', 'Sales'],
  ['الدعم', 'Support'],
  ['المالية', 'Finance'],
  ['الموارد البشرية', 'People'],
]
const LOREM: readonly Pair[] = [
  [
    'النص العربي يحتاج اختبارًا حقيقيًا لا ترجمة حرفية للإنجليزية',
    'Arabic text needs real testing, not a literal translation of English',
  ],
  [
    'الواجهة التي تبدو سليمة بالإنجليزية قد تنكسر عند أول اسم عربي طويل',
    'A layout that looks fine in English can break on the first long Arabic name',
  ],
  [
    'المحاذاة والاتجاه والخط ثلاثة أشياء مختلفة، وكل واحد منها يفشل وحده',
    'Alignment, direction and font are three different things, and each fails on its own',
  ],
  [
    'البيانات الوهمية الجيدة تشبه بيانات المستخدمين لا أسماء المطورين',
    'Good mock data looks like your users, not like the developers',
  ],
  [
    'جرّب الأرقام العربية والهندية في الحقل نفسه قبل أن تفترض أنها متطابقة',
    'Try Western and Eastern Arabic digits in the same field before assuming they match',
  ],
]
const TLD = ['com', 'net', 'sa', 'ae', 'sy', 'eg', 'io'] as const
const DOMAIN = [
  'mawqi3',
  'alwaha',
  'nukhba',
  'madaar',
  'sanabel',
  'ufuq',
] as const

export type Value = string | number | boolean
export type Row = Record<string, Value>

interface Ctx {
  random: () => number
  pick: <T>(pool: readonly T[]) => T
  /** Pick from [ar, en] pairs and return the chosen script's value. */
  text: (pool: readonly Pair[]) => string
  script: Script
  country: Country
  index: number
  /** Latin spellings of names already generated in this row. */
  latin: { first?: string; last?: string; full?: string }
}

export type FieldGroup =
  'identity' | 'contact' | 'address' | 'work' | 'commerce' | 'time' | 'other'

export interface FieldDef {
  id: string
  group: FieldGroup
  sql: 'INT' | 'DECIMAL(10,2)' | 'BOOLEAN' | 'VARCHAR(255)' | 'TEXT'
  build: (ctx: Ctx) => Value
}

const DATE_START = Date.UTC(2024, 0, 1)
const DATE_END = Date.UTC(2026, 8, 1)
const randomDate = (random: () => number) =>
  new Date(DATE_START + Math.floor(random() * (DATE_END - DATE_START)))

export const FIELDS: readonly FieldDef[] = [
  { id: 'id', group: 'identity', sql: 'INT', build: ({ index }) => index + 1 },
  {
    id: 'uuid',
    group: 'identity',
    sql: 'VARCHAR(255)',
    build: ({ random }) =>
      'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
        const v = Math.floor(random() * 16)
        return (ch === 'x' ? v : (v & 0x3) | 0x8).toString(16)
      }),
  },
  {
    id: 'firstName',
    group: 'identity',
    sql: 'VARCHAR(255)',
    build: ({ pick, random, script, latin }) => {
      const pair = pick(random() > 0.5 ? MALE : FEMALE)
      latin.first = pair[1]
      return script === 'en' ? pair[1] : pair[0]
    },
  },
  {
    id: 'lastName',
    group: 'identity',
    sql: 'VARCHAR(255)',
    build: ({ pick, script, latin }) => {
      const pair = pick(FAMILY)
      latin.last = pair[1]
      return script === 'en' ? pair[1] : pair[0]
    },
  },
  {
    id: 'fullName',
    group: 'identity',
    sql: 'VARCHAR(255)',
    build: ({ pick, random, script, latin }) => {
      const given = pick(random() > 0.5 ? MALE : FEMALE)
      const family = pick(FAMILY)
      latin.full = `${given[1]} ${family[1]}`
      return script === 'en' ? latin.full : `${given[0]} ${family[0]}`
    },
  },
  {
    id: 'email',
    group: 'contact',
    sql: 'VARCHAR(255)',
    // Built from the row's own name so the email matches the person.
    build: ({ latin, pick, random }) => {
      const source =
        latin.full ||
        [latin.first, latin.last].filter(Boolean).join(' ') ||
        `${pick(MALE)[1]} ${pick(FAMILY)[1]}`
      const handle =
        source
          .toLowerCase()
          .replace(/[^a-z\s-]/g, '')
          .trim()
          .replace(/\s+/g, '.')
          .replace(/^\.|\.$/g, '') || 'user'
      return `${handle}${Math.floor(random() * 90) + 10}@${pick(DOMAIN)}.${pick(TLD)}`
    },
  },
  {
    id: 'phone',
    group: 'contact',
    sql: 'VARCHAR(255)',
    build: ({ random, pick, country }) => {
      const prefix = pick(country.mobile)
      const digits = String(Math.floor(random() * 1e7)).padStart(7, '0')
      return `${country.dial} ${prefix} ${digits.slice(0, 3)} ${digits.slice(3)}`
    },
  },
  {
    id: 'city',
    group: 'address',
    sql: 'VARCHAR(255)',
    build: ({ text, country }) => text(country.cities),
  },
  {
    id: 'district',
    group: 'address',
    sql: 'VARCHAR(255)',
    build: ({ text }) => text(DISTRICTS),
  },
  {
    id: 'address',
    group: 'address',
    sql: 'VARCHAR(255)',
    build: ({ text, random, country, script }) => {
      const street = text(STREETS)
      const district = text(DISTRICTS)
      const city = text(country.cities)
      const no = Math.floor(random() * 120) + 1
      return script === 'ar'
        ? `${street}، ${district}، ${city}، رقم ${no}`
        : `${no} ${street}, ${district}, ${city}`
    },
  },
  {
    id: 'country',
    group: 'address',
    sql: 'VARCHAR(255)',
    build: ({ country, script }) =>
      script === 'ar' ? country.name[0] : country.name[1],
  },
  {
    id: 'company',
    group: 'work',
    sql: 'VARCHAR(255)',
    build: ({ text, script }) => {
      const prefix = text(COMPANY_PREFIX)
      const name = text(COMPANY_NAME)
      const field = text(COMPANY_FIELD)
      return script === 'ar'
        ? `${prefix} ${name} ${field}`
        : `${name} ${field} ${prefix}`
    },
  },
  {
    id: 'jobTitle',
    group: 'work',
    sql: 'VARCHAR(255)',
    build: ({ text }) => text(JOBS),
  },
  {
    id: 'department',
    group: 'work',
    sql: 'VARCHAR(255)',
    build: ({ text }) => text(DEPARTMENTS),
  },
  {
    id: 'product',
    group: 'commerce',
    sql: 'VARCHAR(255)',
    build: ({ text }) => text(PRODUCTS),
  },
  {
    id: 'price',
    group: 'commerce',
    sql: 'DECIMAL(10,2)',
    build: ({ random }) => Math.round((random() * 900 + 15) * 100) / 100,
  },
  {
    id: 'currency',
    group: 'commerce',
    sql: 'VARCHAR(255)',
    build: ({ country }) => country.currency,
  },
  {
    id: 'quantity',
    group: 'commerce',
    sql: 'INT',
    build: ({ random }) => Math.floor(random() * 12) + 1,
  },
  {
    id: 'date',
    group: 'time',
    sql: 'VARCHAR(255)',
    build: ({ random }) => randomDate(random).toISOString().slice(0, 10),
  },
  {
    id: 'createdAt',
    group: 'time',
    sql: 'VARCHAR(255)',
    build: ({ random }) => randomDate(random).toISOString(),
  },
  {
    id: 'isActive',
    group: 'other',
    sql: 'BOOLEAN',
    build: ({ random }) => random() > 0.25,
  },
  {
    id: 'rating',
    group: 'other',
    sql: 'INT',
    build: ({ random }) => Math.floor(random() * 5) + 1,
  },
  {
    id: 'sentence',
    group: 'other',
    sql: 'TEXT',
    build: ({ text }) => text(LOREM),
  },
  {
    id: 'paragraph',
    group: 'other',
    sql: 'TEXT',
    build: ({ random, text }) => {
      const n = 2 + Math.floor(random() * 3)
      const lines = Array.from({ length: n }, () => text(LOREM))
      return `${lines.join('. ')}.`
    },
  },
]

export const FIELD_BY_ID: Record<string, FieldDef> = Object.fromEntries(
  FIELDS.map((f) => [f.id, f]),
)

export const DEFAULT_FIELDS = [
  'id',
  'fullName',
  'email',
  'phone',
  'city',
  'jobTitle',
  'createdAt',
] as const

export interface GenerateOptions {
  fields: readonly string[]
  count: number
  script: Script
  countryId: Country['id']
  seed: string
}

/** Rows are produced in order from one random stream, so the first N rows do not depend on the total count. */
export function generateRows({
  fields,
  count,
  script,
  countryId,
  seed,
}: GenerateOptions): Row[] {
  const random = rng(seedFrom(seed))
  const country = COUNTRIES.find((x) => x.id === countryId) ?? COUNTRIES[0]!
  const pick = <T>(pool: readonly T[]): T =>
    pool[Math.floor(random() * pool.length)]!
  const text = (pool: readonly Pair[]) => pick(pool)[script === 'en' ? 1 : 0]
  const defs = fields.map((id) => FIELD_BY_ID[id]).filter((f) => !!f)
  const n = Math.max(0, Math.min(MAX_ROWS, Math.floor(count)))
  const rows: Row[] = []
  for (let index = 0; index < n; index++) {
    const row: Row = {}
    const latin = {}
    for (const f of defs)
      row[f.id] = f.build({ random, pick, text, script, country, index, latin })
    rows.push(row)
  }
  return rows
}

/** A random seed; call only from an event handler. */
export function randomSeed(): string {
  const bytes = new Uint8Array(6)
  crypto.getRandomValues(bytes)
  return [...bytes].map((b) => b.toString(36).padStart(2, '0')).join('')
}

/* ---------- Output ---------- */

export type Format = 'json' | 'ndjson' | 'csv' | 'sql' | 'ts'

export const EXTENSIONS: Record<Format, string> = {
  json: 'json',
  ndjson: 'jsonl',
  csv: 'csv',
  sql: 'sql',
  ts: 'ts',
}

export const MIME: Record<Format, string> = {
  json: 'application/json;charset=utf-8',
  ndjson: 'application/x-ndjson;charset=utf-8',
  csv: 'text/csv;charset=utf-8',
  sql: 'application/sql;charset=utf-8',
  ts: 'text/plain;charset=utf-8',
}

export const toJson = (rows: Row[]) => JSON.stringify(rows, null, 2)
export const toNdjson = (rows: Row[]) =>
  rows.map((r) => JSON.stringify(r)).join('\n')

function csvCell(value: Value | undefined): string {
  // Values are generated here, never user input, so no formula escaping is needed.
  const text = value === undefined ? '' : String(value)
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/** CSV with CRLF line ends (RFC 4180). The UTF-8 BOM is added on download. */
export function toCsv(rows: Row[], fields: readonly string[]): string {
  return [
    fields.join(','),
    ...rows.map((r) => fields.map((f) => csvCell(r[f])).join(',')),
  ].join('\r\n')
}

/** A safe SQL / TypeScript identifier from free text. */
export function identifier(text: string, fallback: string): string {
  const cleaned = text
    .trim()
    .replace(/[^A-Za-z0-9_]/g, '_')
    .slice(0, 64)
  if (!cleaned || /^_+$/.test(cleaned)) return fallback
  return /^\d/.test(cleaned) ? `_${cleaned}` : cleaned
}

function sqlValue(value: Value | undefined): string {
  if (value === undefined) return 'NULL'
  if (typeof value === 'number') return String(value)
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE'
  return `'${value.replace(/'/g, "''")}'`
}

/**
 * CREATE TABLE plus one INSERT per row. Identifiers are sanitised to
 * [A-Za-z0-9_] and left unquoted, which MySQL, MariaDB, PostgreSQL and SQLite
 * all accept; strings use standard '' escaping.
 */
export function toSql(
  rows: Row[],
  fields: readonly string[],
  table: string,
): string {
  const name = identifier(table, 'users')
  const columns = fields.join(', ')
  const create = `CREATE TABLE ${name} (\n${fields
    .map((f) => `  ${f} ${FIELD_BY_ID[f]?.sql ?? 'TEXT'}`)
    .join(',\n')}\n);`
  const inserts = rows.map(
    (r) =>
      `INSERT INTO ${name} (${columns}) VALUES (${fields.map((f) => sqlValue(r[f])).join(', ')});`,
  )
  return [create, '', ...inserts].join('\n')
}

const TS_TYPES: Record<FieldDef['sql'], string> = {
  INT: 'number',
  'DECIMAL(10,2)': 'number',
  BOOLEAN: 'boolean',
  'VARCHAR(255)': 'string',
  TEXT: 'string',
}

/** A TypeScript interface plus the rows as a typed array. */
export function toTs(
  rows: Row[],
  fields: readonly string[],
  table: string,
): string {
  const base = identifier(table, 'row').replace(/s$/, '') || 'row'
  const type = base.charAt(0).toUpperCase() + base.slice(1)
  const lines = fields.map(
    (f) => `  ${f}: ${TS_TYPES[FIELD_BY_ID[f]?.sql ?? 'TEXT']}`,
  )
  const array = identifier(table, 'rows')
  return `export interface ${type} {\n${lines.join('\n')}\n}\n\nexport const ${array}: ${type}[] = ${JSON.stringify(rows, null, 2)}\n`
}

export function formatRows(
  format: Format,
  rows: Row[],
  fields: readonly string[],
  table: string,
): string {
  switch (format) {
    case 'ndjson':
      return toNdjson(rows)
    case 'csv':
      return toCsv(rows, fields)
    case 'sql':
      return toSql(rows, fields, table)
    case 'ts':
      return toTs(rows, fields, table)
    default:
      return toJson(rows)
  }
}

/** Download payload; CSV gets a UTF-8 BOM so Excel shows Arabic correctly. */
export function toBlob(format: Format, text: string): Blob {
  return new Blob(format === 'csv' ? ['﻿', text] : [text], {
    type: MIME[format],
  })
}

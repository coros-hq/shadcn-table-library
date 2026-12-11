#!/usr/bin/env node
// Data profile: what is in the user's data, so the requirements card is filled
// from evidence instead of guesses. Local only: no network, no dependencies.
//
//   node <skill>/scripts/profile-data.cjs <file> [--rows N] [--text]
//
// <file> is one of:
//   .csv / .tsv        header row + rows
//   .json              array of objects, or an object holding one (API response)
//   .ndjson / .jsonl   one object per line
//   .ts / .prisma / .sql   a type, model or CREATE TABLE: fields only, no values
//
// Output is JSON (or a readable table with --text). It never prints raw rows:
// per field it gives type, role, cardinality, null rate and ranges. Free-form
// values appear only as masked shapes (a***@d***.com); real values are shown
// only for low-cardinality fields that are not personal data (status, plan).
//
// Read the result with references/data-understanding.md.

const fs = require('node:fs')
const path = require('node:path')

const ENUM_MAX = 12 // distinct values still treated as a fixed set
const SAMPLE_MAX = 3
const SCALE_CLIENT_MAX = 10000 // decision-guide.md: above this, rows live on a server

// ---------- parsing ----------

function parseCsv(text, delimiter) {
  const rows = []
  let row = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"'
        i++
      } else if (ch === '"') quoted = false
      else cell += ch
    } else if (ch === '"') quoted = true
    else if (ch === delimiter) {
      row.push(cell)
      cell = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(cell)
      cell = ''
      if (row.some((c) => c !== '')) rows.push(row)
      row = []
    } else cell += ch
  }
  row.push(cell)
  if (row.some((c) => c !== '')) rows.push(row)
  const [header = [], ...body] = rows
  return body.map((r) =>
    Object.fromEntries(header.map((h, i) => [h.trim(), r[i] ?? ''])),
  )
}

function findRows(value, depth = 0) {
  if (Array.isArray(value)) return value
  if (value && typeof value === 'object' && depth < 3) {
    // API envelope: { data: [...] }, { items: [...] }, { results: [...] }
    const arrays = Object.values(value).filter(Array.isArray)
    if (arrays.length) return arrays.sort((a, b) => b.length - a.length)[0]
    for (const v of Object.values(value)) {
      const found = findRows(v, depth + 1)
      if (found) return found
    }
  }
  return null
}

// Schema files: no values, so only names, declared types and nullability.
function parseSchema(text, ext) {
  const fields = []
  const add = (name, type, nullable) => fields.push({ name, type, nullable })
  if (ext === '.prisma') {
    const model = /model\s+\w+\s*\{([\s\S]*?)\n\}/.exec(text)
    for (const line of (model ? model[1] : text).split('\n')) {
      const m = /^\s*(\w+)\s+(\w+)(\[\])?(\?)?/.exec(line)
      if (m && !line.trim().startsWith('@@') && !line.trim().startsWith('//'))
        add(m[1], m[2] + (m[3] || ''), Boolean(m[4]))
    }
  } else if (ext === '.sql') {
    const body = /create\s+table[^(]*\(([\s\S]*?)\)\s*;/i.exec(text)
    for (const line of (body ? body[1] : text).split(/,\s*\n/)) {
      const m = /^\s*[`"]?(\w+)[`"]?\s+(\w+(?:\([^)]*\))?)/.exec(line)
      if (m && !/^(primary|foreign|unique|constraint|key|index)$/i.test(m[1]))
        add(m[1], m[2], !/not\s+null/i.test(line))
    }
  } else {
    const block = /(?:interface|type)\s+\w+[^{=]*=?\s*\{([\s\S]*?)\n\}/.exec(
      text,
    )
    for (const line of (block ? block[1] : text).split('\n')) {
      const m = /^\s*(?:readonly\s+)?(\w+)(\?)?\s*:\s*([^;,]+)/.exec(line)
      if (m)
        add(m[1], m[3].trim(), Boolean(m[2]) || /null|undefined/.test(m[3]))
    }
  }
  return fields
}

// ---------- classification ----------

const NAME_HINTS = [
  ['id', /^(id|uuid|guid)$|(_id|Id|_uuid)$/],
  ['email', /e-?mail/i],
  ['phone', /phone|mobile|tel$/i],
  ['url', /(^|_)(url|link|website|href)($|_)|Url$/i],
  [
    'currency',
    /price|amount|cost|total|revenue|balance|salary|fee|budget|mrr|arr/i,
  ],
  ['percent', /percent|pct|rate$|ratio|progress|utilization/i],
  ['date', /(^|_)(date|time|at|on)($|_)|At$|Date$|created|updated|timestamp/i],
  [
    'person',
    /^(name|full_?name|first_?name|last_?name|owner|assignee|author|user|customer)$/i,
  ],
  [
    'status',
    /status|state$|stage|phase|priority|severity|level|type$|kind|category|role|plan|tier/i,
  ],
  ['text-long', /description|notes?|comment|message|body|summary|bio|content/i],
  ['geo', /country|city|region|address|lat$|lng$|lon$|zip|postal/i],
]

function typeOf(values) {
  const kinds = new Set()
  for (const v of values) {
    if (typeof v === 'boolean') kinds.add('boolean')
    else if (typeof v === 'number') kinds.add('number')
    else if (Array.isArray(v)) kinds.add('array')
    else if (v && typeof v === 'object') kinds.add('object')
    else if (typeof v === 'string') {
      const s = v.trim()
      if (/^(true|false)$/i.test(s)) kinds.add('boolean')
      else if (/^-?\d+(\.\d+)?$/.test(s)) kinds.add('number')
      else if (
        /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/.test(
          s,
        )
      )
        kinds.add('date')
      else kinds.add('string')
    }
  }
  if (kinds.size === 0) return 'empty'
  if (kinds.size === 1) return [...kinds][0]
  return 'mixed(' + [...kinds].sort().join('|') + ')'
}

function schemaType(declared) {
  const t = declared.toLowerCase()
  if (/\[\]|array/.test(t)) return 'array'
  if (/bool/.test(t)) return 'boolean'
  if (/int|float|double|decimal|numeric|number|real|serial|money/.test(t))
    return 'number'
  if (/date|time/.test(t)) return 'date'
  if (/json|object|record/.test(t)) return 'object'
  if (/['"][^'"]+['"]\s*\||enum/i.test(declared)) return 'enum'
  return 'string'
}

function roleOf(name, type, stats) {
  const hinted = NAME_HINTS.find(([, re]) => re.test(name))?.[0]
  if (type === 'boolean') return 'boolean'
  if (type.startsWith('mixed')) return 'mixed'
  if (type === 'date') return 'date'
  if (type === 'array') return 'tags'
  if (type === 'object') return 'nested'
  if (type === 'enum') return 'status'
  if (stats) {
    if (stats.emailLike > 0.8) return 'email'
    if (stats.urlLike > 0.8) return 'url'
    if (hinted === 'id' && stats.unique > 0.95) return 'id'
    if (type === 'number') {
      if (hinted === 'currency') return 'currency'
      if (
        hinted === 'percent' ||
        (stats.min >= 0 && stats.max <= 1 && !stats.integer)
      )
        return 'percent'
      if (hinted === 'id') return 'id'
      return stats.integer &&
        stats.distinct >= 2 &&
        stats.distinct <= ENUM_MAX &&
        stats.nonNull >= stats.distinct * 3
        ? 'status'
        : 'number'
    }
    if (type === 'string') {
      if (hinted === 'phone') return 'phone'
      if (hinted === 'text-long') return 'text-long'
      if (
        stats.distinct >= 2 &&
        stats.distinct <= ENUM_MAX &&
        stats.nonNull >= stats.distinct * 3
      )
        return 'status'
      if (stats.avgLen > 80) return 'text-long'
      if (hinted === 'person') return 'person'
      if (hinted === 'geo') return 'geo'
      if (hinted === 'id' && stats.unique > 0.9) return 'id'
      if (hinted === 'text-long') return 'text-long'
      return stats.unique > 0.9 ? 'text-unique' : 'text'
    }
  }
  return hinted ?? (type === 'number' ? 'number' : 'text')
}

const SENSITIVE = new Set([
  'email',
  'phone',
  'person',
  'geo',
  'text-long',
  'text',
  'text-unique',
  'url',
  'id',
])

function mask(value) {
  return String(value)
    .slice(0, 24)
    .replace(/[A-Za-z]/g, (c, i, s) =>
      i === 0 || /[^A-Za-z0-9]/.test(s[i - 1]) ? c : '*',
    )
    .replace(/\d/g, '9')
}

// ---------- profiling ----------

function profileRows(rows) {
  const total = rows.length
  const names = [...new Set(rows.flatMap((r) => Object.keys(r || {})))]
  return names.map((name) => {
    const raw = rows.map((r) => r?.[name])
    const present = raw.filter((v) => v !== null && v !== undefined && v !== '')
    const type = typeOf(present)
    const strs = present.map((v) =>
      typeof v === 'object' ? JSON.stringify(v) : String(v).trim(),
    )
    const counts = new Map()
    for (const s of strs) counts.set(s, (counts.get(s) || 0) + 1)
    const nums =
      type === 'number' ? present.map(Number).filter(Number.isFinite) : []
    const stats = {
      nonNull: present.length,
      distinct: counts.size,
      unique: present.length ? counts.size / present.length : 0,
      avgLen: strs.length
        ? strs.reduce((a, s) => a + s.length, 0) / strs.length
        : 0,
      emailLike: strs.length
        ? strs.filter((s) => /^[^@\s]+@[^@\s]+\.\w+$/.test(s)).length /
          strs.length
        : 0,
      urlLike: strs.length
        ? strs.filter((s) => /^https?:\/\//.test(s)).length / strs.length
        : 0,
      min: nums.length ? Math.min(...nums) : undefined,
      max: nums.length ? Math.max(...nums) : undefined,
      integer: nums.length > 0 && nums.every(Number.isInteger),
    }
    const role = roleOf(name, type, stats)
    const out = {
      field: name,
      type,
      role,
      nullRate: +(1 - present.length / Math.max(total, 1)).toFixed(3),
      distinct: stats.distinct,
    }
    if (nums.length) {
      const sorted = [...nums].sort((a, b) => a - b)
      Object.assign(out, {
        min: stats.min,
        max: stats.max,
        median: sorted[Math.floor(sorted.length / 2)],
      })
    }
    if (type === 'date' && strs.length) {
      const sorted = [...strs].sort()
      Object.assign(out, { from: sorted[0], to: sorted[sorted.length - 1] })
    }
    if (type === 'string' || role === 'status') {
      out.length = {
        avg: Math.round(stats.avgLen),
        max: Math.max(0, ...strs.map((s) => s.length)),
      }
    }
    // Nested and mixed values are never echoed, even when few
    const scalar =
      type !== 'array' && type !== 'object' && !type.startsWith('mixed')
    if (
      scalar &&
      stats.distinct <= ENUM_MAX &&
      type !== 'date' &&
      !SENSITIVE.has(role) &&
      strs.length
    ) {
      out.values = [...counts.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([v, n]) => ({ value: v, count: n }))
    } else if (
      scalar &&
      strs.length &&
      (SENSITIVE.has(role) || type === 'string')
    ) {
      out.samples = strs.slice(0, SAMPLE_MAX).map(mask)
    }
    return out
  })
}

function profileSchema(fields) {
  return fields.map(({ name, type, nullable }) => {
    const t = schemaType(type)
    return {
      field: name,
      type: t === 'enum' ? 'string' : t,
      declared: type,
      role: roleOf(name, t, null),
      nullable,
    }
  })
}

// ---------- signals for the requirements card ----------

function signals(fields, rowCount, fromSchema) {
  const roles = (r) =>
    fields.filter((f) => r.includes(f.role)).map((f) => f.field)
  const out = {
    source: fromSchema
      ? 'unknown (schema has no rows): ask for an expected count'
      : rowCount > SCALE_CLIENT_MAX
        ? `server (${rowCount} rows exceeds ~${SCALE_CLIENT_MAX} in memory)`
        : `client (${rowCount} rows fits in memory; re-check if the real set is larger than this sample)`,
    shape: 'flat',
    facetedFilters: roles(['status', 'boolean']),
    dateFilters: roles(['date']),
    searchFields: roles(['text', 'text-unique', 'person', 'email', 'id']),
    numericColumns: roles(['currency', 'percent', 'number']),
    rowIdCandidates: roles(['id']),
    truncate: roles(['text-long']),
    sensitive: roles(['email', 'phone', 'person']),
  }
  const names = fields.map((f) => f.field)
  if (names.some((n) => /^(parent_?id|parentId|path|depth|level)$/i.test(n)))
    out.shape = 'tree (parent/path/depth field present)'
  else if (
    roles(['date']).length >= 1 &&
    roles(['currency', 'number']).length >= 1 &&
    names.some((n) => /balance|debit|credit/i.test(n))
  )
    out.shape = 'ledger (dates + amounts + balance)'
  else if (
    roles(['date']).length >= 2 &&
    roles(['percent', 'number']).length >= 3
  )
    out.shape = 'time-series or matrix: confirm with the user'
  const warnings = []
  for (const f of fields) {
    if (String(f.type).startsWith('mixed'))
      warnings.push(
        `${f.field}: mixed types ${f.type}; clean before sorting or filtering`,
      )
    if (f.nullRate > 0.3)
      warnings.push(
        `${f.field}: ${Math.round(f.nullRate * 100)}% empty; needs an empty-cell style`,
      )
    if (
      f.role === 'text-unique' &&
      f.distinct > 0 &&
      f.type === 'string' &&
      f.nullRate === 0 &&
      !out.rowIdCandidates.length
    )
      warnings.push(`${f.field}: unique text, likely a row key`)
  }
  if (!fromSchema && !out.rowIdCandidates.length)
    warnings.push(
      'no id-like field: choose a stable getRowId before enabling selection or edits',
    )
  out.warnings = warnings
  return out
}

// ---------- main ----------

function fail(message) {
  console.error(message)
  process.exit(1)
}

function main() {
  const args = process.argv.slice(2)
  const file = args.find((a) => !a.startsWith('--'))
  if (!file) {
    console.error('usage: profile-data.cjs <file> [--rows N] [--text]')
    process.exit(2)
  }
  const limit = Number(args[args.indexOf('--rows') + 1]) || 50000
  const ext = path.extname(file).toLowerCase()
  let text
  try {
    text = fs.readFileSync(file, 'utf8')
  } catch {
    fail(`cannot read ${file}`)
  }
  let result
  if (['.ts', '.tsx', '.prisma', '.sql'].includes(ext)) {
    const fields = profileSchema(parseSchema(text, ext))
    result = { kind: 'schema', fields, card: signals(fields, 0, true) }
  } else {
    let rows
    try {
      if (ext === '.csv' || ext === '.tsv')
        rows = parseCsv(text, ext === '.tsv' ? '\t' : ',')
      else if (ext === '.ndjson' || ext === '.jsonl')
        rows = text
          .split('\n')
          .filter(Boolean)
          .map((l) => JSON.parse(l))
      else rows = findRows(JSON.parse(text))
    } catch (error) {
      fail(`cannot parse ${file}: ${error.message}`)
    }
    if (!rows || !rows.length) {
      fail('no rows found: expected an array of objects')
    }
    const total = rows.length
    const sample = rows.slice(0, limit)
    const fields = profileRows(sample)
    result = {
      kind: 'rows',
      rows: total,
      profiled: sample.length,
      fields,
      card: signals(fields, total, false),
    }
  }
  if (args.includes('--text')) {
    for (const f of result.fields) {
      const extra = f.values
        ? ' ' + f.values.map((v) => `${v.value}(${v.count})`).join(', ')
        : ''
      console.log(
        `${f.field.padEnd(24)} ${String(f.type).padEnd(10)} ${f.role.padEnd(12)} null ${f.nullRate ?? '-'}${extra}`,
      )
    }
    console.log('\n' + JSON.stringify(result.card, null, 2))
  } else console.log(JSON.stringify(result, null, 2))
}

main()

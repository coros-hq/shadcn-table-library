import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'

// The agent skill's data profiler: it runs on users' files, so it must never
// echo raw values and must fail with a message, not a stack trace.
const SCRIPT = 'skills/shad-table/scripts/profile-data.cjs'
const dir = mkdtempSync(join(tmpdir(), 'profile-data-'))
afterAll(() => rmSync(dir, { recursive: true, force: true }))

function file(name: string, body: string) {
  const path = join(dir, name)
  writeFileSync(path, body)
  return path
}

interface Field {
  field: string
  type: string
  role: string
  values?: unknown
  samples?: string[]
}
function profile(path: string) {
  const out = execFileSync('node', [SCRIPT, path], { encoding: 'utf8' })
  const result = JSON.parse(out) as {
    fields: Field[]
    card: Record<string, unknown>
  }
  return {
    ...result,
    byName: Object.fromEntries(result.fields.map((f) => [f.field, f])),
  }
}

describe('profile-data.cjs', () => {
  it('assigns roles and fills the card from a CSV, including quoted commas and newlines', () => {
    const rows = ['id,name,email,plan,mrr,notes']
    const plans = ['trial', 'active', 'churned']
    for (let i = 1; i <= 30; i++)
      rows.push(
        `${i},"Doe, J${i}",u${i}@acme.com,${plans[i % 3]},${i * 2.5},"line\none"`,
      )
    const { byName, card } = profile(file('c.csv', rows.join('\n')))
    expect(byName.id.role).toBe('id')
    expect(byName.email.role).toBe('email')
    expect(byName.plan.role).toBe('status')
    expect(byName.mrr.role).toBe('currency')
    expect(card.facetedFilters).toEqual(['plan'])
    expect(card.rowIdCandidates).toEqual(['id'])
  })

  it('never prints raw emails or names', () => {
    const out = execFileSync(
      'node',
      [
        SCRIPT,
        file(
          'p.csv',
          'name,email\nAda Lovelace,ada@secret.org\nAlan Turing,alan@secret.org\n',
        ),
      ],
      { encoding: 'utf8' },
    )
    expect(out).not.toContain('ada@secret.org')
    expect(out).not.toContain('Lovelace')
  })

  it('never prints values of array or object fields', () => {
    const { byName } = profile(
      file(
        'n.ndjson',
        '{"id":1,"tags":["pii-a"],"meta":{"ssn":"123"}}\n{"id":2,"tags":[],"meta":{"ssn":"456"}}\n',
      ),
    )
    expect(byName.tags.role).toBe('tags')
    expect(byName.meta.role).toBe('nested')
    expect(
      JSON.stringify(byName.tags) + JSON.stringify(byName.meta),
    ).not.toMatch(/pii-a|123|456/)
  })

  it('flags mixed types and does not call a tiny numeric sample a status', () => {
    const { byName, card } = profile(
      file('m.json', '{"data":[{"qty":"3","n":3},{"qty":"x","n":4}]}'),
    )
    expect(byName.qty.role).toBe('mixed')
    expect(byName.n.role).toBe('number')
    expect((card.warnings as string[]).join(' ')).toMatch(/qty/)
  })

  it('switches source to server above ~10k rows', () => {
    const rows = ['id,v']
    for (let i = 0; i < 10500; i++) rows.push(`${i},${i}`)
    expect(profile(file('big.csv', rows.join('\n'))).card.source).toMatch(
      /^server/,
    )
  })

  it('reads schemas without values: SQL serial, TS string unions, Prisma', () => {
    const sql = profile(
      file(
        'o.sql',
        'CREATE TABLE o (\n  id SERIAL PRIMARY KEY,\n  total DECIMAL(10,2) NOT NULL,\n  status VARCHAR(20) NOT NULL\n);\n',
      ),
    )
    expect(sql.byName.id.type).toBe('number')
    expect(sql.byName.total.role).toBe('currency')
    const ts = profile(
      file(
        't.ts',
        'export interface T {\n  id: string\n  level?: "low" | "high"\n  closedAt: Date | null\n}\n',
      ),
    )
    expect(ts.byName.level.role).toBe('status')
    expect(ts.byName.closedAt.role).toBe('date')
    const prisma = profile(
      file('u.prisma', 'model U {\n  id Int @id\n  seenAt DateTime?\n}\n'),
    )
    expect(prisma.byName.seenAt.role).toBe('date')
    expect(String(prisma.card.source)).toMatch(/^unknown/)
  })

  it.each([
    ['missing.csv', /cannot read/],
    ['broken.json', /cannot parse/],
    ['empty.csv', /no rows found/],
  ])('fails cleanly on %s', (name, message) => {
    if (name === 'broken.json') file(name, 'not json')
    if (name === 'empty.csv') file(name, '')
    const run = spawnSync('node', [SCRIPT, join(dir, name)], {
      encoding: 'utf8',
    })
    expect(run.status).toBe(1)
    expect(run.stderr).toMatch(message)
    expect(run.stderr).not.toMatch(/\bat .*\.(c?js|mjs):\d+/)
  })

  it('prints usage and exits 2 with no file', () => {
    const run = spawnSync('node', [SCRIPT], { encoding: 'utf8' })
    expect(run.status).toBe(2)
    expect(run.stderr).toMatch(/usage/)
  })
})

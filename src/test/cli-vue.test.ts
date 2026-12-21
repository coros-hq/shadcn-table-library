import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import {
  componentsDir,
  framework,
  installedTables,
} from '../../packages/cli/lib/project.mjs'
import { baseName, storyUrl } from '../../packages/cli/lib/registry.mjs'

const app = mkdtempSync(join(tmpdir(), 'shad-table-vue-'))
writeFileSync(
  join(app, 'package.json'),
  JSON.stringify({ dependencies: { vue: '^3.5.0' } }),
)
writeFileSync(
  join(app, 'components.json'),
  JSON.stringify({
    $schema: 'https://shadcn-vue.com/schema.json',
    aliases: { components: '@/components' },
  }),
)
afterAll(() => rmSync(app, { recursive: true, force: true }))

describe('shad-table in a Vue project', () => {
  it('detects shadcn-vue', () => {
    expect(framework(app)).toBe('vue')
  })

  it('finds Nuxt 4’s app/components', () => {
    mkdirSync(join(app, 'app/components'), { recursive: true })
    expect(componentsDir(app)).toBe(join(app, 'app/components'))
  })

  it('finds tables shadcn-vue wrote outside app/components', () => {
    mkdirSync(join(app, 'components/tables/data-table'), { recursive: true })
    expect(installedTables(app).names).toEqual(['data-table'])
  })

  it('points at the Vue story items', () => {
    expect(storyUrl('data-table-vue', 'vue')).toMatch(
      /\/r\/stories\/data-table-story-vue\.json$/,
    )
    expect(storyUrl('data-table')).toMatch(/data-table-story\.json$/)
    expect(baseName('logs-table-vue')).toBe('logs-table')
  })
})

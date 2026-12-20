import { describe, expect, it } from 'vitest'
import { generateSvelte } from '../components/builder/generate-svelte'
import { generate } from '../components/builder/generate'
import { defaultState, featureBlocks } from '../components/builder/schema'

describe('Svelte builder source', () => {
  it('uses the same imported data and omits unused export dependencies', () => {
    const files = generate(defaultState, {
      rows: [
        {
          id: '1',
          name: "Ada's project",
          status: 'Todo',
          budget: null,
          due: '',
          done: false,
        },
      ],
    })
    const result = generateSvelte(defaultState, files)
    expect(result.find((f) => f.path.endsWith('/data.ts'))?.code).toBe(
      files.find((f) => f.path.endsWith('/data.ts'))?.code,
    )
    expect(result[0].code).not.toContain('exportTable')
    expect(result.some((f) => f.path.endsWith('/export.ts'))).toBe(false)
  })
  it('passes custom settings and supplies a table-core export helper', () => {
    const state = {
      ...defaultState,
      features: featureBlocks.map((f) => f.id),
      exporting: { ...defaultState.exporting, filename: 'monthly' },
      pager: { ...defaultState.pager, sizeSelect: true },
    }
    const result = generateSvelte(state, generate(state))
    const config = result.find((f) => f.path.endsWith('/config.ts'))?.code
    expect(config).toContain('"filename": "monthly"')
    expect(config).toContain('"sizeSelect": true')
    expect(result[0].code).toContain('exportTable(table')
    expect(result.find((f) => f.path.endsWith('/export.ts'))?.code).toContain(
      '@tanstack/table-core',
    )
    for (const file of result)
      expect(file.code).not.toContain('@tanstack/react-table')
  })
})

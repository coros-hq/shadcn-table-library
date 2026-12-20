import tableSource from '../svelte/builder/MyTable.svelte?raw'
import filtersSource from './filters.ts?raw'
import exportSource from './export.ts?raw'
import { capabilities } from './generate'
import { effectiveAlign, exportFilename, PAGE_SIZES } from './schema'
import type { GeneratedFile } from './generate'
import type { BuilderState } from './schema'

const dir = 'src/lib/components/my-table'

export function generateSvelte(
  state: BuilderState,
  files: GeneratedFile[],
): GeneratedFile[] {
  // Keep the sample data, import limit and string escaping identical in both tabs.
  const data = files.find((file) => file.path.endsWith('/data.ts'))!
  const { exporting, filters } = capabilities(state)
  const config = {
    ...state,
    columns: state.columns.map((column) => ({
      ...column,
      align: effectiveAlign(column),
    })),
    facets: filters ? state.facets : [],
    presets: filters ? state.presets : [],
    pageSizes: PAGE_SIZES,
    exporting: {
      ...state.exporting,
      filename: exportFilename(state.exporting),
    },
  }
  const source = exporting
    ? tableSource
    : tableSource
        .replace("  import { exportTable } from './export'\n", '')
        .replace(/\s*<!-- export:start -->[\s\S]*?<!-- export:end -->/, '')
  return [
    { path: `${dir}/MyTable.svelte`, code: source },
    {
      path: `${dir}/config.ts`,
      code: `import type { Field, FacetDef, Preset } from './filters'

type Column = Field & {
  align: 'left' | 'center' | 'right'
  pin?: 'left' | 'right'
  readOnly?: boolean
  rules?: {required?: boolean; min?: number; max?: number; integer?: boolean}
}

type Config = {
  columns: Column[]
  features: string[]
  facets: FacetDef[]
  presets: Preset[]
  actions: string[]
  exporting: {formats: ('csv' | 'excel')[]; filename: string}
  pager: {style: string; sizeSelect: boolean}
  pageSizes: number[]
  states: {emptyTitle: string; emptyDescription: string; loadingStyle: string; loadingRows: number; loadingMessage: string}
}

export const config: Config = ${JSON.stringify(config, null, 2)}
`,
    },
    { path: `${dir}/data.ts`, code: data.code },
    { path: `${dir}/filters.ts`, code: filtersSource },
    ...(exporting
      ? [
          {
            path: `${dir}/export.ts`,
            code: exportSource.replace(
              '@tanstack/react-table',
              '@tanstack/table-core',
            ),
          },
        ]
      : []),
  ]
}

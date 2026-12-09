import { createFileRoute } from '@tanstack/react-router'

import { BasicTableUsage } from '#/components/basic'
import basicIndexSource from '#/components/basic/index.tsx?raw'
import basicDataTableSource from '#/components/basic/data-table.tsx?raw'
import basicColumnsSource from '#/components/basic/columns.tsx?raw'
import dataTableFilterSource from '#/components/basic/data-table-filter.tsx?raw'
import vueBasicTableSource from '#/components/vue/basic/BasicTable.vue?raw'
import vueDataTableSource from '#/components/vue/basic/DataTable.vue?raw'
import vueDataTableFilterSource from '#/components/vue/basic/DataTableFilter.vue?raw'
import vueColumnsSource from '#/components/vue/basic/columns.ts?raw'
import svelteBasicTableSource from '#/components/svelte/basic/BasicTable.svelte?raw'
import svelteColumnsSource from '#/components/svelte/basic/columns.ts?raw'
import svelteDataTableSource from '#/components/svelte/basic/DataTable.svelte?raw'
import svelteDataTableFilterSource from '#/components/svelte/basic/DataTableFilter.svelte?raw'
import svelteStatusPillSource from '#/components/svelte/basic/StatusPill.svelte?raw'
import { ComponentPreview } from '#/components/docs/component-preview.tsx'
import { DocsLayout } from '#/components/docs/docs-layout.tsx'
import { CodeBlock } from '#/components/docs/code-block.tsx'
import { InstallCommand } from '#/components/docs/copy-install-command.tsx'

export const Route = createFileRoute('/data-table')({
  head: () => ({
    meta: [
      { title: 'Shadcn Data Table (TanStack Table Example) — ShadTable' },
      {
        name: 'description',
        content:
          'Sortable, filterable, paginated data table for shadcn/ui and TanStack Table with a composable filter toolbar. React and Vue code.',
      },
      {
        property: 'og:title',
        content: 'Shadcn Data Table (TanStack Table Example) — ShadTable',
      },
      {
        property: 'og:description',
        content:
          'A sortable, filterable, paginated table with a composable toolbar for column-specific filters, built on shadcn/ui and TanStack Table.',
      },
      {
        'script:ld+json': {
          '@context': 'https://schema.org',
          '@type': 'SoftwareSourceCode',
          name: 'Data Table',
          description:
            'A sortable, filterable, paginated table with a composable toolbar for column-specific filters, built on shadcn/ui and TanStack Table.',
          codeRepository: 'https://github.com/coros-hq/shadcn-table-library',
          programmingLanguage: 'TypeScript',
          url: 'https://www.shad-table.dev/data-table',
          isAccessibleForFree: true,
          author: {
            '@type': 'Organization',
            name: 'coros-hq',
            url: 'https://github.com/coros-hq',
          },
        },
      },
    ],
    links: [
      { rel: 'canonical', href: 'https://www.shad-table.dev/data-table' },
    ],
  }),
  component: Home,
})

const files = [
  { path: 'src/components/basic/index.tsx', code: basicIndexSource },
  { path: 'src/components/basic/columns.tsx', code: basicColumnsSource },
  { path: 'src/components/basic/data-table.tsx', code: basicDataTableSource },
  {
    path: 'src/components/basic/data-table-filter.tsx',
    code: dataTableFilterSource,
  },
]

const vueFiles = [
  {
    path: 'src/components/basic/BasicTable.vue',
    code: vueBasicTableSource,
  },
  { path: 'src/components/basic/columns.ts', code: vueColumnsSource },
  {
    path: 'src/components/basic/DataTable.vue',
    code: vueDataTableSource,
  },
  {
    path: 'src/components/basic/DataTableFilter.vue',
    code: vueDataTableFilterSource,
  },
]

const vueDeps = {
  npm: ['@lucide/vue'],
  shadcn: ['table', 'input', 'select', 'button'],
}

const svelteFiles = [
  {
    path: 'src/lib/components/basic/BasicTable.svelte',
    code: svelteBasicTableSource,
  },
  {
    path: 'src/lib/components/basic/columns.ts',
    code: svelteColumnsSource,
  },
  {
    path: 'src/lib/components/basic/DataTable.svelte',
    code: svelteDataTableSource,
  },
  {
    path: 'src/lib/components/basic/DataTableFilter.svelte',
    code: svelteDataTableFilterSource,
  },
  {
    path: 'src/lib/components/basic/StatusPill.svelte',
    code: svelteStatusPillSource,
  },
]

const svelteDeps = {
  npm: ['@lucide/svelte'],
  shadcn: ['button', 'input', 'select', 'table'],
  adapter: true,
}

const steps = [
  {
    title: 'The whole dataset lives on the client',
    description:
      "data is passed straight in as a prop — there's no server call. getFilteredRowModel, getSortedRowModel, and getPaginationRowModel all run in the browser against that full in-memory array.",
    file: 'src/components/basic/data-table.tsx',
    code: `const table = useReactTable({
  data,
  columns,
  getCoreRowModel: getCoreRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
  // ...
})`,
  },
  {
    title: 'Global search filters every column at once',
    description:
      "The search Input calls table.setGlobalFilter on every keystroke. TanStack Table matches that value against all columns' rendered text and getFilteredRowModel re-filters the in-memory rows — no debounce, no server round-trip.",
    file: 'src/components/basic/data-table.tsx',
    code: `<Input
  type="text"
  placeholder="Search…"
  onChange={(e) => table.setGlobalFilter(e.target.value)}
  className="filter-input w-64"
/>`,
  },
  {
    title: 'Per-column filters are just column.setFilterValue',
    description:
      "DataTableFilter is a thin Select wrapper around the column API — it reads column.getFilterValue() and writes back with column.setFilterValue(). BasicTableUsage composes one per filterable column through the table's filters render-prop.",
    file: 'src/components/basic/data-table-filter.tsx',
    code: `const filterValue = column?.getFilterValue() as string | undefined

<Select
  onValueChange={(val) => column?.setFilterValue(val)}
  value={filterValue}
>
  {/* ...options */}
</Select>`,
  },
  {
    title: 'Clicking a header sorts in place',
    description:
      'Each sortable TableHead wires its onClick to column.getToggleSortingHandler(). TanStack re-sorts the already-filtered rows via getSortedRowModel — sorting, filtering, and pagination all compose on the same in-memory row list.',
    file: 'src/components/basic/data-table.tsx',
    code: `<TableHead
  onClick={sortHandler}
  role={canSort ? 'button' : undefined}
  className={canSort ? 'cursor-pointer select-none' : undefined}
>
  {/* header content + sort icon */}
</TableHead>`,
  },
  {
    title: 'Page size is just table.setPageSize',
    description:
      'The page-size Select calls table.setPageSize directly, which recalculates pageIndex for you so the current scroll position stays sane. getPaginationRowModel then slices the filtered/sorted rows into pages, all without leaving the browser.',
    file: 'src/components/basic/data-table.tsx',
    code: `<Select
  value={pagination.pageSize.toString()}
  onValueChange={(val) => table.setPageSize(Number(val))}
>
  {/* ...page size options */}
</Select>`,
  },
]

function Home() {
  return (
    <DocsLayout>
      <section className="space-y-4">
        <div>
          <h1 className="text-3xl font-normal tracking-tight text-balance sm:text-4xl">
            Shadcn Data Table
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground text-balance">
            A sortable, filterable, paginated table with a composable toolbar
            for column-specific filters. Sorting, filtering, and pagination all
            happen entirely in the browser — the whole dataset is sent to the
            client once, and TanStack Table slices it locally.
          </p>
        </div>

        <InstallCommand name="data-table" />

        <ComponentPreview
          preview={<BasicTableUsage />}
          files={files}
          vueFiles={vueFiles}
          svelteFiles={svelteFiles}
          svelteDeps={svelteDeps}
          vueDeps={vueDeps}
        />

        <div className="space-y-4">
          <h2 className="text-xl font-medium tracking-tight">How it works</h2>
          <div className="divide-y rounded-lg border">
            {steps.map((step, i) => (
              <div key={step.title} className="p-4">
                <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <span className="text-muted-foreground">{i + 1}.</span>
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {step.description}
                </p>
                <CodeBlock
                  filename={step.file}
                  code={step.code}
                  className="mt-3"
                />
              </div>
            ))}
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          Looking for more data table layouts? See the{' '}
          <a
            href="https://shadcnstudio.com/blocks/datatable/datatable-advanced"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-foreground underline underline-offset-4"
          >
            data table blocks on Shadcn Studio
          </a>
          .
        </p>
      </section>
    </DocsLayout>
  )
}

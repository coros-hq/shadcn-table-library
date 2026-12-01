import { ComponentPreview } from '#/components/docs/component-preview.tsx'
import { DocsLayout } from '#/components/docs/docs-layout.tsx'
import { CodeBlock } from '#/components/docs/code-block.tsx'
import { InstallCommand } from '#/components/docs/copy-install-command.tsx'
import dataSource from './data.ts?raw'
import selectionSource from './selection.ts?raw'
import columnsSource from './columns.tsx?raw'
import barSource from './bulk-actions-bar.tsx?raw'
import dataTableSource from './data-table.tsx?raw'
import indexSource from './index.tsx?raw'
import { BulkActionsDemo } from './index'
import vueBulkActionsDemoVueSource from '#/components/vue/bulk-actions/BulkActionsDemo.vue?raw'
import vueBulkActionsTableVueSource from '#/components/vue/bulk-actions/BulkActionsTable.vue?raw'
import vueBulkActionsBarVueSource from '#/components/vue/bulk-actions/BulkActionsBar.vue?raw'
import vueSelectionTsSource from '#/components/vue/bulk-actions/selection.ts?raw'
import vueColumnsTsSource from '#/components/vue/bulk-actions/columns.ts?raw'
import vueDataTsSource from '#/components/vue/bulk-actions/data.ts?raw'
import svelteBulkActionsDemoSvelteSource from '#/components/svelte/bulk-actions/BulkActionsDemo.svelte?raw'
import svelteBulkActionsTableSvelteSource from '#/components/svelte/bulk-actions/BulkActionsTable.svelte?raw'
import svelteBulkActionsBarSvelteSource from '#/components/svelte/bulk-actions/BulkActionsBar.svelte?raw'
import svelteSelectionTsSource from '#/components/svelte/bulk-actions/selection.ts?raw'
import svelteColumnsTsSource from '#/components/svelte/bulk-actions/columns.ts?raw'
import svelteStylesTsSource from '#/components/svelte/bulk-actions/styles.ts?raw'
import svelteSelectCheckboxSvelteSource from '#/components/svelte/bulk-actions/SelectCheckbox.svelte?raw'
import svelteLeadCellSvelteSource from '#/components/svelte/bulk-actions/LeadCell.svelte?raw'
import svelteStatusBadgeSvelteSource from '#/components/svelte/bulk-actions/StatusBadge.svelte?raw'
import svelteOwnerCellSvelteSource from '#/components/svelte/bulk-actions/OwnerCell.svelte?raw'
import svelteTextCellSvelteSource from '#/components/svelte/bulk-actions/TextCell.svelte?raw'
import svelteDataTsSource from '#/components/svelte/bulk-actions/data.ts?raw'

const files = [
  { path: 'src/components/bulk-actions/data-table.tsx', code: dataTableSource },
  { path: 'src/components/bulk-actions/bulk-actions-bar.tsx', code: barSource },
  { path: 'src/components/bulk-actions/selection.ts', code: selectionSource },
  { path: 'src/components/bulk-actions/columns.tsx', code: columnsSource },
  { path: 'src/components/bulk-actions/data.ts', code: dataSource },
  { path: 'src/components/bulk-actions/index.tsx', code: indexSource },
]

const vueFiles = [
  {
    path: 'src/components/bulk-actions/BulkActionsDemo.vue',
    code: vueBulkActionsDemoVueSource,
  },
  {
    path: 'src/components/bulk-actions/BulkActionsTable.vue',
    code: vueBulkActionsTableVueSource,
  },
  {
    path: 'src/components/bulk-actions/BulkActionsBar.vue',
    code: vueBulkActionsBarVueSource,
  },
  {
    path: 'src/components/bulk-actions/selection.ts',
    code: vueSelectionTsSource,
  },
  { path: 'src/components/bulk-actions/columns.ts', code: vueColumnsTsSource },
  { path: 'src/components/bulk-actions/data.ts', code: vueDataTsSource },
]

const vueDeps = {
  npm: ['@lucide/vue'],
  shadcn: ['badge', 'button', 'checkbox', 'dropdown-menu', 'input', 'table'],
}

const svelteFiles = [
  {
    path: 'src/lib/components/bulk-actions/BulkActionsDemo.svelte',
    code: svelteBulkActionsDemoSvelteSource,
  },
  {
    path: 'src/lib/components/bulk-actions/BulkActionsTable.svelte',
    code: svelteBulkActionsTableSvelteSource,
  },
  {
    path: 'src/lib/components/bulk-actions/BulkActionsBar.svelte',
    code: svelteBulkActionsBarSvelteSource,
  },
  {
    path: 'src/lib/components/bulk-actions/selection.ts',
    code: svelteSelectionTsSource,
  },
  {
    path: 'src/lib/components/bulk-actions/columns.ts',
    code: svelteColumnsTsSource,
  },
  {
    path: 'src/lib/components/bulk-actions/styles.ts',
    code: svelteStylesTsSource,
  },
  {
    path: 'src/lib/components/bulk-actions/SelectCheckbox.svelte',
    code: svelteSelectCheckboxSvelteSource,
  },
  {
    path: 'src/lib/components/bulk-actions/LeadCell.svelte',
    code: svelteLeadCellSvelteSource,
  },
  {
    path: 'src/lib/components/bulk-actions/StatusBadge.svelte',
    code: svelteStatusBadgeSvelteSource,
  },
  {
    path: 'src/lib/components/bulk-actions/OwnerCell.svelte',
    code: svelteOwnerCellSvelteSource,
  },
  {
    path: 'src/lib/components/bulk-actions/TextCell.svelte',
    code: svelteTextCellSvelteSource,
  },
  { path: 'src/lib/components/bulk-actions/data.ts', code: svelteDataTsSource },
]

const svelteDeps = {
  npm: ['@lucide/svelte'],
  shadcn: ['badge', 'button', 'checkbox', 'dropdown-menu', 'input', 'table'],
  adapter: true,
}

const steps = [
  {
    title: 'A selection that can outgrow the page',
    description:
      'Only one page of leads is loaded, like a server-paginated list, so "all 1,240" cannot be a list of ids. The selection is either the ids you ticked, or everything the filter matches minus the rows you unticked afterwards. The count, the checkboxes and the actions all read from that one value.',
    file: 'src/components/bulk-actions/selection.ts',
    code: `export type Selection =
  | { mode: 'ids'; ids: ReadonlySet<string> }
  | { mode: 'all'; except: ReadonlySet<string> }`,
  },
  {
    title: 'TanStack still drives the checkboxes',
    description:
      'The table gets a rowSelection built for the rows on screen, so the header checkbox, its dash state and toggleAllPageRowsSelected work as usual. Whatever TanStack returns is mapped back onto the selection, which is how unticking a row in "all matching" mode adds it to the exceptions.',
    file: 'src/components/bulk-actions/data-table.tsx',
    code: `function onRowSelectionChange(updater) {
  const next = typeof updater === 'function' ? updater(rowSelection) : updater
  setSelection((current) => {
    const updated = page.rows.reduce(
      (acc, lead) => setSelected(acc, lead.id, !!next[lead.id]),
      current,
    )
    return selectedCount(updated, page.total) === 0 ? noSelection : updated
  })
}`,
  },
  {
    title: 'Changing the filter clears the selection',
    description:
      '"All matching" only means something for the filter it was made under, and ids picked under another filter could be acted on without being seen. Searching or switching status starts a fresh selection, as Gmail does.',
    file: 'src/components/bulk-actions/data-table.tsx',
    code: `function changeQuery(next: Partial<Query>) {
  setQuery((current) => ({ ...current, ...next }))
  setSelection(noSelection)
  setPageIndex(0)
}`,
  },
  {
    title: 'Undo instead of a confirm dialog',
    description:
      'Assign and status changes apply at once and remember the values they replaced. Delete only hides the rows; the real delete runs when the six-second undo window closes, or when the next action starts. Undo takes focus because the button you pressed is gone. The timer pauses while the pointer is over the bar or keyboard focus is in it, but not for that automatic focus, or a mouse user would never see the notice go.',
    file: 'src/components/bulk-actions/data-table.tsx',
    code: `setHidden((current) => new Set([...current, ...ids]))
runAction(
  \`Deleted \${plural(ids.size, 'lead')}\`,
  () => setHidden(without),
  () => {
    setLeads((current) => current.filter((lead) => !ids.has(lead.id)))
    setHidden(without)
  },
)`,
  },
  {
    title: 'A bar that follows you down the page',
    description:
      'The bar is fixed to the bottom of the viewport, not placed after the table, so it stays in reach wherever you scroll, even on a long list. Its full-width wrapper ignores the pointer, so only the bar itself blocks clicks on the rows behind it. It only appears when something is selected, and Escape clears the selection.',
    file: 'src/components/bulk-actions/bulk-actions-bar.tsx',
    code: `<div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center">
  <div role="toolbar" aria-label="Bulk actions" className="pointer-events-auto ...">`,
  },
]

export function BulkActionsTablePage() {
  return (
    <DocsLayout>
      <section className="space-y-4">
        <div>
          <h1 className="text-3xl font-normal tracking-tight text-balance sm:text-4xl">
            Shadcn Table with Bulk Actions Bar
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground text-balance">
            Tick a few rows and a toolbar floats up to assign an owner, change
            the status or delete them, with undo for each. Tick the whole page
            and the selection can grow to every row the filter matches, not just
            the ones loaded. Shown as a CRM lead list.
          </p>
        </div>

        <InstallCommand name="bulk-actions-table" />

        <ComponentPreview
          preview={<BulkActionsDemo />}
          files={files}
          vueFiles={vueFiles}
          vueDeps={vueDeps}
          svelteFiles={svelteFiles}
          svelteDeps={svelteDeps}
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
      </section>
    </DocsLayout>
  )
}

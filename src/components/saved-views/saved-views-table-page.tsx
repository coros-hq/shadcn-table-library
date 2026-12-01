import { ComponentPreview } from '#/components/docs/component-preview.tsx'
import { DocsLayout } from '#/components/docs/docs-layout.tsx'
import { CodeBlock } from '#/components/docs/code-block.tsx'
import { InstallCommand } from '#/components/docs/copy-install-command.tsx'
import dataSource from './data.ts?raw'
import viewsSource from './views.ts?raw'
import columnsSource from './columns.tsx?raw'
import tabsSource from './view-tabs.tsx?raw'
import dataTableSource from './data-table.tsx?raw'
import indexSource from './index.tsx?raw'
import { SavedViewsDemo } from './index'
import vueSavedViewsDemoVueSource from '#/components/vue/saved-views/SavedViewsDemo.vue?raw'
import vueSavedViewsTableVueSource from '#/components/vue/saved-views/SavedViewsTable.vue?raw'
import vueViewsTsSource from '#/components/vue/saved-views/views.ts?raw'
import vueViewTabsVueSource from '#/components/vue/saved-views/ViewTabs.vue?raw'
import vueSaveAsViewButtonVueSource from '#/components/vue/saved-views/SaveAsViewButton.vue?raw'
import vueColumnsTsSource from '#/components/vue/saved-views/columns.ts?raw'
import vueDataTsSource from '#/components/vue/saved-views/data.ts?raw'
import svelteSavedViewsDemoSvelteSource from '#/components/svelte/saved-views/SavedViewsDemo.svelte?raw'
import svelteSavedViewsTableSvelteSource from '#/components/svelte/saved-views/SavedViewsTable.svelte?raw'
import svelteViewsTsSource from '#/components/svelte/saved-views/views.ts?raw'
import svelteViewTabsSvelteSource from '#/components/svelte/saved-views/ViewTabs.svelte?raw'
import svelteSaveAsViewButtonSvelteSource from '#/components/svelte/saved-views/SaveAsViewButton.svelte?raw'
import svelteColumnsTsSource from '#/components/svelte/saved-views/columns.ts?raw'
import svelteSortHeaderSvelteSource from '#/components/svelte/saved-views/SortHeader.svelte?raw'
import sveltePriorityCellSvelteSource from '#/components/svelte/saved-views/PriorityCell.svelte?raw'
import svelteTextCellSvelteSource from '#/components/svelte/saved-views/TextCell.svelte?raw'
import svelteDataTsSource from '#/components/svelte/saved-views/data.ts?raw'

const files = [
  { path: 'src/components/saved-views/data-table.tsx', code: dataTableSource },
  { path: 'src/components/saved-views/views.ts', code: viewsSource },
  { path: 'src/components/saved-views/view-tabs.tsx', code: tabsSource },
  { path: 'src/components/saved-views/columns.tsx', code: columnsSource },
  { path: 'src/components/saved-views/data.ts', code: dataSource },
  { path: 'src/components/saved-views/index.tsx', code: indexSource },
]

const vueFiles = [
  {
    path: 'src/components/saved-views/SavedViewsDemo.vue',
    code: vueSavedViewsDemoVueSource,
  },
  {
    path: 'src/components/saved-views/SavedViewsTable.vue',
    code: vueSavedViewsTableVueSource,
  },
  { path: 'src/components/saved-views/views.ts', code: vueViewsTsSource },
  {
    path: 'src/components/saved-views/ViewTabs.vue',
    code: vueViewTabsVueSource,
  },
  {
    path: 'src/components/saved-views/SaveAsViewButton.vue',
    code: vueSaveAsViewButtonVueSource,
  },
  { path: 'src/components/saved-views/columns.ts', code: vueColumnsTsSource },
  { path: 'src/components/saved-views/data.ts', code: vueDataTsSource },
]

const vueDeps = {
  npm: ['@lucide/vue'],
  shadcn: ['button', 'dropdown-menu', 'input', 'popover', 'table'],
}

const svelteFiles = [
  {
    path: 'src/lib/components/saved-views/SavedViewsDemo.svelte',
    code: svelteSavedViewsDemoSvelteSource,
  },
  {
    path: 'src/lib/components/saved-views/SavedViewsTable.svelte',
    code: svelteSavedViewsTableSvelteSource,
  },
  {
    path: 'src/lib/components/saved-views/views.ts',
    code: svelteViewsTsSource,
  },
  {
    path: 'src/lib/components/saved-views/ViewTabs.svelte',
    code: svelteViewTabsSvelteSource,
  },
  {
    path: 'src/lib/components/saved-views/SaveAsViewButton.svelte',
    code: svelteSaveAsViewButtonSvelteSource,
  },
  {
    path: 'src/lib/components/saved-views/columns.ts',
    code: svelteColumnsTsSource,
  },
  {
    path: 'src/lib/components/saved-views/SortHeader.svelte',
    code: svelteSortHeaderSvelteSource,
  },
  {
    path: 'src/lib/components/saved-views/PriorityCell.svelte',
    code: sveltePriorityCellSvelteSource,
  },
  {
    path: 'src/lib/components/saved-views/TextCell.svelte',
    code: svelteTextCellSvelteSource,
  },
  { path: 'src/lib/components/saved-views/data.ts', code: svelteDataTsSource },
]

const svelteDeps = {
  npm: ['@lucide/svelte'],
  shadcn: ['button', 'dropdown-menu', 'input', 'popover', 'table'],
  adapter: true,
}

const steps = [
  {
    title: "A view is TanStack's own state, saved as JSON",
    description:
      'Filter State Shape shows how to keep filters in one value. A view goes one step further and keeps every slice the table needs to look the same again: columnFilters, sorting and columnVisibility exactly as TanStack stores them, plus density. Nothing is converted on the way in or out, so a view can be stored anywhere that takes JSON.',
    file: 'src/components/saved-views/views.ts',
    code: `export type ViewState = {
  columnFilters: ColumnFiltersState
  sorting: SortingState
  columnVisibility: VisibilityState
  density: Density
}`,
  },
  {
    title: 'Edits go into a draft per view',
    description:
      "The table reads the active view's draft if there is one, otherwise the saved state, and every change writes a draft for that view. Switching tabs never throws work away: go back and your edits are still there, with a dot on the tab until you save or reset.",
    file: 'src/components/saved-views/data-table.tsx',
    code: `const state = drafts[activeView.id] ?? activeView.state

function update(change: Partial<ViewState>) {
  setDrafts((current) => ({
    ...current,
    [activeView.id]: { ...state, ...change },
  }))
}`,
  },
  {
    title: '"Changed" means changed in effect',
    description:
      'Ticking a filter and unticking it again, or picking the same filters in another order, should not mark the view as changed. Each state is turned into a normalized string, with filters and values sorted, empty filters dropped and only hidden columns listed, and two states are compared by that string.',
    file: 'src/components/saved-views/views.ts',
    code: `export const isModified = (view: SavedView, draft: ViewState | undefined) =>
  draft !== undefined && fingerprint(draft) !== fingerprint(view.state)`,
  },
  {
    title: 'Save as view leaves the original alone',
    description:
      'Saving a new view copies the current draft into it and opens it, and the view you started from goes back to its saved state, which is what you expect after "Save as". Built-in views cannot be overwritten; your own views get Save and Delete. Custom views are kept in localStorage, read after mount so server rendering matches; in an app you would save them per user on the server.',
    file: 'src/components/saved-views/data-table.tsx',
    code: `function saveAsView(name: string) {
  const view: SavedView = { id: \`view-\${Date.now()}\`, name, state }
  changeViews([...views, view])
  dropDraft(activeView.id)
  setActiveId(view.id)
}`,
  },
  {
    title: 'Counts on every tab, from the same filter code',
    description:
      'Each tab shows how many issues it holds, including unsaved changes. The counts run the same matchesFilter function the columns use as their filterFn, so a tab never promises a different number than the table shows when you open it.',
    file: 'src/components/saved-views/views.ts',
    code: `export function countMatching(rows: Issue[], filters: ColumnFiltersState) {
  return rows.filter((row) =>
    filters.every((f) => matchesFilter(row[f.id as keyof Issue], f.value)),
  ).length
}`,
  },
]

export function SavedViewsTablePage() {
  return (
    <DocsLayout>
      <section className="space-y-4">
        <div>
          <h1 className="text-3xl font-normal tracking-tight text-balance sm:text-4xl">
            Shadcn Table with Saved Views
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground text-balance">
            Tabs like My open, High priority and Archived each remember their
            filters, sort, visible columns and density. Change anything and the
            tab shows it; reset, save, or keep it as a new view. The pattern
            Linear and Notion use, on TanStack Table state.
          </p>
        </div>

        <InstallCommand name="saved-views-table" />

        <ComponentPreview
          preview={<SavedViewsDemo />}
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

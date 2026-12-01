import { ComponentPreview } from '#/components/docs/component-preview.tsx'
import { DocsLayout } from '#/components/docs/docs-layout.tsx'
import { CodeBlock } from '#/components/docs/code-block.tsx'
import { InstallCommand } from '#/components/docs/copy-install-command.tsx'
import dataSource from './data.ts?raw'
import apiSource from './api.ts?raw'
import hooksSource from './use-projects.ts?raw'
import columnsSource from './columns.tsx?raw'
import dataTableSource from './data-table.tsx?raw'
import indexSource from './index.tsx?raw'
import { QueryMutationsDemo } from './index'
import vueQueryMutationsDemoVueSource from '#/components/vue/query-mutations/QueryMutationsDemo.vue?raw'
import vueProjectsTableVueSource from '#/components/vue/query-mutations/ProjectsTable.vue?raw'
import vueUseProjectsTsSource from '#/components/vue/query-mutations/use-projects.ts?raw'
import vueColumnsTsSource from '#/components/vue/query-mutations/columns.ts?raw'
import vueEditableTextVueSource from '#/components/vue/query-mutations/EditableText.vue?raw'
import vueStatusSelectVueSource from '#/components/vue/query-mutations/StatusSelect.vue?raw'
import vueSaveStatusVueSource from '#/components/vue/query-mutations/SaveStatus.vue?raw'
import vueApiTsSource from '#/components/vue/query-mutations/api.ts?raw'
import vueDataTsSource from '#/components/vue/query-mutations/data.ts?raw'
import svelteQueryMutationsDemoSvelteSource from '#/components/svelte/query-mutations/QueryMutationsDemo.svelte?raw'
import svelteProjectsTableSvelteSource from '#/components/svelte/query-mutations/ProjectsTable.svelte?raw'
import svelteUseProjectsSvelteTsSource from '#/components/svelte/query-mutations/use-projects.svelte.ts?raw'
import svelteColumnsTsSource from '#/components/svelte/query-mutations/columns.ts?raw'
import svelteEditableTextSvelteSource from '#/components/svelte/query-mutations/EditableText.svelte?raw'
import svelteStatusSelectSvelteSource from '#/components/svelte/query-mutations/StatusSelect.svelte?raw'
import svelteSaveStatusSvelteSource from '#/components/svelte/query-mutations/SaveStatus.svelte?raw'
import svelteHeaderTextSvelteSource from '#/components/svelte/query-mutations/HeaderText.svelte?raw'
import svelteApiTsSource from '#/components/svelte/query-mutations/api.ts?raw'
import svelteDataTsSource from '#/components/svelte/query-mutations/data.ts?raw'

const files = [
  { path: 'src/components/query-mutations/use-projects.ts', code: hooksSource },
  {
    path: 'src/components/query-mutations/data-table.tsx',
    code: dataTableSource,
  },
  { path: 'src/components/query-mutations/columns.tsx', code: columnsSource },
  { path: 'src/components/query-mutations/api.ts', code: apiSource },
  { path: 'src/components/query-mutations/data.ts', code: dataSource },
  { path: 'src/components/query-mutations/index.tsx', code: indexSource },
]

const vueFiles = [
  {
    path: 'src/components/query-mutations/QueryMutationsDemo.vue',
    code: vueQueryMutationsDemoVueSource,
  },
  {
    path: 'src/components/query-mutations/ProjectsTable.vue',
    code: vueProjectsTableVueSource,
  },
  {
    path: 'src/components/query-mutations/use-projects.ts',
    code: vueUseProjectsTsSource,
  },
  {
    path: 'src/components/query-mutations/columns.ts',
    code: vueColumnsTsSource,
  },
  {
    path: 'src/components/query-mutations/EditableText.vue',
    code: vueEditableTextVueSource,
  },
  {
    path: 'src/components/query-mutations/StatusSelect.vue',
    code: vueStatusSelectVueSource,
  },
  {
    path: 'src/components/query-mutations/SaveStatus.vue',
    code: vueSaveStatusVueSource,
  },
  { path: 'src/components/query-mutations/api.ts', code: vueApiTsSource },
  { path: 'src/components/query-mutations/data.ts', code: vueDataTsSource },
]

const vueDeps = {
  npm: ['@tanstack/vue-query@^5', '@lucide/vue'],
  shadcn: ['button', 'input', 'label', 'select', 'skeleton', 'switch', 'table'],
}

const svelteFiles = [
  {
    path: 'src/lib/components/query-mutations/QueryMutationsDemo.svelte',
    code: svelteQueryMutationsDemoSvelteSource,
  },
  {
    path: 'src/lib/components/query-mutations/ProjectsTable.svelte',
    code: svelteProjectsTableSvelteSource,
  },
  {
    path: 'src/lib/components/query-mutations/use-projects.svelte.ts',
    code: svelteUseProjectsSvelteTsSource,
  },
  {
    path: 'src/lib/components/query-mutations/columns.ts',
    code: svelteColumnsTsSource,
  },
  {
    path: 'src/lib/components/query-mutations/EditableText.svelte',
    code: svelteEditableTextSvelteSource,
  },
  {
    path: 'src/lib/components/query-mutations/StatusSelect.svelte',
    code: svelteStatusSelectSvelteSource,
  },
  {
    path: 'src/lib/components/query-mutations/SaveStatus.svelte',
    code: svelteSaveStatusSvelteSource,
  },
  {
    path: 'src/lib/components/query-mutations/HeaderText.svelte',
    code: svelteHeaderTextSvelteSource,
  },
  {
    path: 'src/lib/components/query-mutations/api.ts',
    code: svelteApiTsSource,
  },
  {
    path: 'src/lib/components/query-mutations/data.ts',
    code: svelteDataTsSource,
  },
]

const svelteDeps = {
  npm: ['@tanstack/svelte-query@^6', '@lucide/svelte'],
  shadcn: ['button', 'input', 'label', 'select', 'skeleton', 'switch', 'table'],
  adapter: true,
}

const steps = [
  {
    title: 'The query cache is the table data',
    description:
      'useQuery loads the projects and its data goes straight into useReactTable. There is no copy in component state to keep in sync: an optimistic write, a rollback or a refetch all change the cache, and the table re-renders from it.',
    file: 'src/components/query-mutations/data-table.tsx',
    code: `const projects = useProjects(api)

const table = useReactTable({
  data: projects.data ?? [],
  columns,
  getRowId: (row) => row.id,
  getCoreRowModel: getCoreRowModel(),
  meta,
})`,
  },
  {
    title: 'Optimistic edits, rolled back one row at a time',
    description:
      'onMutate cancels any refetch in flight, so it cannot land on top of the edit, then writes the change into the cache and keeps the row as it was. If the save fails, only that row is restored, and only the fields that no newer edit has changed since. Restoring a snapshot of the whole list would also undo edits to other rows that are still saving.',
    file: 'src/components/query-mutations/use-projects.ts',
    code: `onMutate: async ({ id, patch }) => {
  await client.cancelQueries({ queryKey: projectsKey })
  const previous = client
    .getQueryData<Project[]>(projectsKey)
    ?.find((project) => project.id === id)
  setProject(client, id, (project) => ({ ...project, ...patch }))
  return { previous }
},`,
  },
  {
    title: 'Invalidate once, after the last save',
    description:
      'The server has the last word (here it tidies names and bumps a version), so its reply replaces the row. The list is refetched after a save settles, but only when no other save is still running: refetching earlier would bring back old values over edits that have not been confirmed yet.',
    file: 'src/components/query-mutations/use-projects.ts',
    code: `onSettled: () => {
  if (pendingSaves(client) === 1) {
    return client.invalidateQueries({ queryKey: projectsKey })
  }
},`,
  },
  {
    title: 'Per-row "Saving…" from the mutation cache',
    description:
      'useMutationState reads every save from the mutation cache, so no state is kept by hand. The latest save for each row decides what it shows: a spinner while pending, or the error with a Retry that sends the same change again. Try a budget over $50,000, or turn on "Make saves fail".',
    file: 'src/components/query-mutations/use-projects.ts',
    code: `const mutations = useMutationState({
  filters: { mutationKey: updateKey },
  select: (m) => toSave(m),
})`,
  },
]

export function QueryMutationsTablePage() {
  return (
    <DocsLayout>
      <section className="space-y-4">
        <div>
          <h1 className="text-3xl font-normal tracking-tight text-balance sm:text-4xl">
            Shadcn Table with TanStack Query Mutations
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground text-balance">
            Edit a name, status or budget and the table changes at once while
            the save runs in the background. Each row shows its own Saving…
            state, a rejected save puts that row back and offers Retry, and the
            list is refetched once every save has landed.
          </p>
        </div>

        <InstallCommand name="query-mutations-table" />

        <ComponentPreview
          preview={<QueryMutationsDemo />}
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

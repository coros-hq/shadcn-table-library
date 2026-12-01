<script lang="ts">
  import { getCoreRowModel } from '@tanstack/table-core'
  import Check from '@lucide/svelte/icons/check'
  import Loader2 from '@lucide/svelte/icons/loader-circle'
  import { Button } from '$lib/components/ui/button/index.js'
  import {
    createSvelteTable,
    FlexRender,
  } from '$lib/components/ui/data-table/index.js'
  import { Label } from '$lib/components/ui/label/index.js'
  import { Skeleton } from '$lib/components/ui/skeleton/index.js'
  import { Switch } from '$lib/components/ui/switch/index.js'
  import * as Table from '$lib/components/ui/table/index.js'
  import { cn } from '$lib/utils.js'
  import type { ProjectsApi } from './api'
  import { columns } from './columns'
  import type { ProjectsMeta } from './columns'
  import {
    useProjects,
    useRowSaves,
    useUpdateProject,
  } from './use-projects.svelte'

  let { api }: { api: ProjectsApi } = $props()

  // The api is created once by the demo and never swapped
  // svelte-ignore state_referenced_locally
  const projects = useProjects(api)
  // svelte-ignore state_referenced_locally
  const update = useUpdateProject(api)
  const saves = useRowSaves()
  let failing = $state(false)

  const meta: ProjectsMeta = $derived({
    update: (id, patch) => update.mutate({ id, patch }),
    retry: (vars) => update.mutate(vars),
    saves: saves.current,
  })

  const table = createSvelteTable({
    get data() {
      return projects.data ?? []
    },
    columns,
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
    get meta() {
      return meta
    },
  })

  const saving = $derived(
    [...saves.current.values()].filter((s) => s.state === 'saving').length,
  )
</script>

<div class="space-y-3">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div class="flex items-center gap-2">
      <Switch
        id="fail-saves"
        checked={failing}
        onCheckedChange={(next) => {
          failing = next
          api.setFailing(next)
        }}
      />
      <Label for="fail-saves" class="font-normal">Make saves fail</Label>
    </div>
    <p
      class="flex items-center gap-1.5 text-sm text-muted-foreground"
      aria-live="polite"
    >
      {#if saving > 0}
        <Loader2 class="size-3.5 animate-spin motion-reduce:animate-none" />
        Saving {saving} {saving === 1 ? 'change' : 'changes'}…
      {:else if projects.isFetching && !projects.isPending}
        <Loader2 class="size-3.5 animate-spin motion-reduce:animate-none" />
        Refreshing from server…
      {:else if projects.isSuccess}
        <Check class="size-3.5" />
        Up to date
      {/if}
    </p>
  </div>

  <div class="overflow-hidden rounded-md border">
    <Table.Root>
      <Table.Header>
        {#each table.getHeaderGroups() as headerGroup (headerGroup.id)}
          <Table.Row>
            {#each headerGroup.headers as header (header.id)}
              <Table.Head>
                <FlexRender
                  content={header.column.columnDef.header}
                  context={header.getContext()}
                />
              </Table.Head>
            {/each}
          </Table.Row>
        {/each}
      </Table.Header>
      <Table.Body>
        {#if projects.isPending}
          {#each { length: 5 }, i (i)}
            <Table.Row>
              {#each columns, j (j)}
                <Table.Cell class="h-12">
                  {#if j < 3}<Skeleton class="h-4 w-24" />{/if}
                </Table.Cell>
              {/each}
            </Table.Row>
          {/each}
        {:else if projects.isError}
          <Table.Row>
            <Table.Cell colspan={columns.length} class="h-24 text-center">
              <span class="text-muted-foreground">Couldn't load projects.</span>
              <Button
                type="button"
                variant="link"
                size="sm"
                onclick={() => projects.refetch()}
              >
                Try again
              </Button>
            </Table.Cell>
          </Table.Row>
        {:else}
          {#each table.getRowModel().rows as row (row.id)}
            {@const save = saves.current.get(row.id)}
            <Table.Row
              data-saving={save?.state === 'saving' || undefined}
              class={cn(
                save?.state === 'error' &&
                  'bg-destructive/5 hover:bg-destructive/10',
              )}
            >
              {#each row.getVisibleCells() as cell (cell.id)}
                <Table.Cell class="py-1.5">
                  <FlexRender
                    content={cell.column.columnDef.cell}
                    context={cell.getContext()}
                  />
                </Table.Cell>
              {/each}
            </Table.Row>
          {/each}
        {/if}
      </Table.Body>
    </Table.Root>
  </div>
</div>

<script lang="ts">
  import { getCoreRowModel } from '@tanstack/table-core'
  import type {
    ColumnDef,
    RowSelectionState,
    Updater,
  } from '@tanstack/table-core'
  import ChevronLeft from '@lucide/svelte/icons/chevron-left'
  import ChevronRight from '@lucide/svelte/icons/chevron-right'
  import Search from '@lucide/svelte/icons/search'
  import { Button } from '$lib/components/ui/button/index.js'
  import {
    createSvelteTable,
    FlexRender,
  } from '$lib/components/ui/data-table/index.js'
  import { Input } from '$lib/components/ui/input/index.js'
  import * as Table from '$lib/components/ui/table/index.js'
  import { cn } from '$lib/utils.js'
  import BulkActionsBar from './BulkActionsBar.svelte'
  import type { Notice } from './BulkActionsBar.svelte'
  import { statuses } from './data'
  import type { Lead, LeadStatus } from './data'
  import {
    applyPatch,
    fetchPage,
    isSelected,
    noSelection,
    plural,
    resolveSelection,
    restore,
    selectAllMatching,
    selectedCount,
    setSelected,
  } from './selection'
  import type { Patch, Query, Selection } from './selection'
  import { statusLabel } from './styles'

  const PAGE_SIZE = 10
  const UNDO_MS = 6000

  const filters: { value: Query['status']; label: string }[] = [
    { value: 'all', label: 'All' },
    ...statuses,
  ]

  let { columns, data }: { columns: ColumnDef<Lead, any>[]; data: Lead[] } =
    $props()

  // Replaced, never mutated, so raw state is enough. `data` is only the
  // starting point: edits live here from then on
  // svelte-ignore state_referenced_locally
  let leads = $state.raw<Lead[]>(data)
  // Deleted, but kept until the undo window closes
  let hidden = $state.raw<ReadonlySet<string>>(new Set())
  let query = $state.raw<Query>({ status: 'all', search: '' })
  let pageIndex = $state(0)
  let selection = $state.raw<Selection>(noSelection)
  let notice = $state.raw<Notice | null>(null)
  let held = $state(false)
  let commit: (() => void) | null = null

  const visible = $derived(leads.filter((lead) => !hidden.has(lead.id)))

  const page = $derived.by(() => {
    const first = fetchPage(visible, query, pageIndex, PAGE_SIZE)
    const pageCount = Math.max(1, Math.ceil(first.total / PAGE_SIZE))
    // Deleting the last rows of the last page would leave it empty
    const index = Math.min(pageIndex, pageCount - 1)
    const result =
      index === pageIndex ? first : fetchPage(visible, query, index, PAGE_SIZE)
    return { ...result, index, pageCount }
  })

  const count = $derived(selectedCount(selection, page.total))

  const rowSelection: RowSelectionState = $derived(
    Object.fromEntries(
      page.rows
        .filter((lead) => isSelected(selection, lead.id))
        .map((lead) => [lead.id, true]),
    ),
  )

  // TanStack only knows about this page, so map its answer back onto the selection
  function onRowSelectionChange(updater: Updater<RowSelectionState>) {
    const next = typeof updater === 'function' ? updater(rowSelection) : updater
    const updated = page.rows.reduce(
      (acc, lead) => setSelected(acc, lead.id, !!next[lead.id]),
      selection,
    )
    selection = selectedCount(updated, page.total) === 0 ? noSelection : updated
  }

  const table = createSvelteTable({
    get data() {
      return page.rows
    },
    get columns() {
      return columns
    },
    getRowId: (row) => row.id,
    state: {
      get rowSelection() {
        return rowSelection
      },
      get pagination() {
        return { pageIndex: page.index, pageSize: PAGE_SIZE }
      },
    },
    onRowSelectionChange,
    manualPagination: true,
    get pageCount() {
      return page.pageCount
    },
    getCoreRowModel: getCoreRowModel(),
  })

  function finish() {
    commit?.()
    commit = null
    notice = null
  }

  // The bar can disappear under the pointer, so pointerleave never fires
  $effect(() => {
    if (!notice && count === 0) held = false
  })

  $effect(() => {
    if (!notice || held) return
    const timer = setTimeout(finish, UNDO_MS)
    return () => clearTimeout(timer)
  })

  function runAction(
    message: string,
    undo: () => void,
    onCommit: (() => void) | null = null,
  ) {
    // Only the latest action can be undone, so settle the one before it
    finish()
    commit = onCommit
    selection = noSelection
    notice = {
      message,
      undo: () => {
        undo()
        commit = null
        notice = null
      },
    }
  }

  function patchSelected(patch: Patch) {
    const ids = resolveSelection(visible, query, selection)
    const result = applyPatch(leads, ids, patch)
    leads = result.leads
    return { ids, previous: result.previous }
  }

  function assign(owner: string | null) {
    const { ids, previous } = patchSelected({ owner })
    runAction(
      owner
        ? `Assigned ${plural(ids.size, 'lead')} to ${owner}`
        : `Unassigned ${plural(ids.size, 'lead')}`,
      () => (leads = restore(leads, previous)),
    )
  }

  function changeStatus(status: LeadStatus) {
    const { ids, previous } = patchSelected({ status })
    runAction(
      `Moved ${plural(ids.size, 'lead')} to ${statusLabel(status)}`,
      () => (leads = restore(leads, previous)),
    )
  }

  function deleteSelected() {
    const ids = resolveSelection(visible, query, selection)
    const without = (set: ReadonlySet<string>) =>
      new Set([...set].filter((id) => !ids.has(id)))
    hidden = new Set([...hidden, ...ids])
    runAction(
      `Deleted ${plural(ids.size, 'lead')}`,
      () => (hidden = without(hidden)),
      () => {
        // This is where the real DELETE request goes
        leads = leads.filter((lead) => !ids.has(lead.id))
        hidden = without(hidden)
      },
    )
  }

  function changeQuery(next: Partial<Query>) {
    // A selection belongs to the list it was made in; a new filter starts over
    query = { ...query, ...next }
    selection = noSelection
    pageIndex = 0
  }

  function onkeydown(event: KeyboardEvent) {
    const target = event.target as HTMLElement
    if (event.key === 'Escape' && count > 0 && !target.closest('[role="menu"]'))
      selection = noSelection
  }

  const format = (n: number) => n.toLocaleString('en-US')
  const from = $derived(page.total === 0 ? 0 : page.index * PAGE_SIZE + 1)
  const to = $derived(Math.min((page.index + 1) * PAGE_SIZE, page.total))
</script>

<!-- Escape anywhere in the table clears the selection -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="space-y-3" {onkeydown}>
  <div class="flex flex-wrap items-center gap-2">
    <div class="relative w-full sm:w-64">
      <Search
        aria-hidden="true"
        class="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        value={query.search}
        oninput={(event) =>
          changeQuery({ search: event.currentTarget.value })}
        placeholder="Search name or company"
        aria-label="Search leads"
        class="h-8 pl-8"
      />
    </div>
    <div
      class="inline-flex rounded-md border bg-background p-0.5"
      role="group"
      aria-label="Filter by status"
    >
      {#each filters as filter (filter.value)}
        <button
          type="button"
          aria-pressed={query.status === filter.value}
          onclick={() => changeQuery({ status: filter.value })}
          class={cn(
            'rounded-sm px-2.5 py-0.5 text-sm transition-colors',
            query.status === filter.value
              ? 'bg-muted text-foreground'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {filter.label}
        </button>
      {/each}
    </div>
  </div>

  <div class="overflow-hidden rounded-md border">
    <Table.Root>
      <Table.Header>
        {#each table.getHeaderGroups() as headerGroup (headerGroup.id)}
          <Table.Row>
            {#each headerGroup.headers as header (header.id)}
              <Table.Head class={cn(header.column.id === 'select' && 'w-10')}>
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
        {#each table.getRowModel().rows as row (row.id)}
          <Table.Row data-state={row.getIsSelected() ? 'selected' : undefined}>
            {#each row.getVisibleCells() as cell (cell.id)}
              <Table.Cell>
                <FlexRender
                  content={cell.column.columnDef.cell}
                  context={cell.getContext()}
                />
              </Table.Cell>
            {/each}
          </Table.Row>
        {:else}
          <Table.Row>
            <Table.Cell
              colspan={columns.length}
              class="h-24 text-center text-muted-foreground"
            >
              No leads match this filter.
            </Table.Cell>
          </Table.Row>
        {/each}
      </Table.Body>
    </Table.Root>
  </div>

  <div class="flex items-center justify-end gap-2">
    <p class="mr-auto text-sm text-muted-foreground tabular-nums">
      {format(from)}–{format(to)} of {format(page.total)}
    </p>
    <Button
      type="button"
      variant="outline"
      size="icon"
      class="size-8"
      aria-label="Previous page"
      disabled={page.index === 0}
      onclick={() => (pageIndex = page.index - 1)}
    >
      <ChevronLeft class="size-4" />
    </Button>
    <Button
      type="button"
      variant="outline"
      size="icon"
      class="size-8"
      aria-label="Next page"
      disabled={page.index >= page.pageCount - 1}
      onclick={() => (pageIndex = page.index + 1)}
    >
      <ChevronRight class="size-4" />
    </Button>
  </div>

  <BulkActionsBar
    {count}
    total={page.total}
    allMatching={selection.mode === 'all'}
    {notice}
    onhold={(value) => (held = value)}
    onselectall={() => (selection = selectAllMatching)}
    onclear={() => (selection = noSelection)}
    onassign={assign}
    onstatus={changeStatus}
    ondelete={deleteSelected}
  />
</div>

<script lang="ts">
  import { onMount } from 'svelte'
  import {
    getCoreRowModel,
    getFilteredRowModel,
    getSortedRowModel,
  } from '@tanstack/table-core'
  import type { Updater } from '@tanstack/table-core'
  import Columns3 from '@lucide/svelte/icons/columns-3'
  import ListFilter from '@lucide/svelte/icons/list-filter'
  import X from '@lucide/svelte/icons/x'
  import { Button } from '$lib/components/ui/button/index.js'
  import {
    createSvelteTable,
    FlexRender,
  } from '$lib/components/ui/data-table/index.js'
  import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js'
  import * as Table from '$lib/components/ui/table/index.js'
  import { cn } from '$lib/utils.js'
  import { columnLabels, columns } from './columns'
  import { assignees, priorities, statuses } from './data'
  import type { Issue } from './data'
  import SaveAsViewButton from './SaveAsViewButton.svelte'
  import ViewTabs from './ViewTabs.svelte'
  import {
    builtInViews,
    countMatching,
    isModified,
    loadCustomViews,
    storeCustomViews,
  } from './views'
  import type { Density, SavedView, ViewState } from './views'

  const listFilters = [
    { id: 'status', label: 'Status', options: statuses },
    { id: 'priority', label: 'Priority', options: priorities },
    { id: 'assignee', label: 'Assignee', options: assignees },
  ]

  const archivedChoices = [
    { label: 'Hide', value: false },
    { label: 'Only', value: true },
    { label: 'Include', value: undefined },
  ]

  const densities: Density[] = ['comfortable', 'compact']

  const resolve = <T,>(updater: Updater<T>, current: T): T =>
    typeof updater === 'function'
      ? (updater as (old: T) => T)(current)
      : updater

  let { data }: { data: Issue[] } = $props()

  const panelId = $props.id()
  // Replaced, never mutated, so raw state is enough
  let views = $state.raw<SavedView[]>(builtInViews)
  let activeId = $state(builtInViews[0].id)
  // Unsaved edits per view, so switching tabs never loses them
  let drafts = $state.raw<Record<string, ViewState>>({})

  // Read after mount: localStorage doesn't exist during server rendering
  onMount(() => {
    views = [...builtInViews, ...loadCustomViews()]
  })

  const activeView = $derived(
    views.find((view) => view.id === activeId) ?? views[0],
  )
  const viewState: ViewState = $derived(
    drafts[activeView.id] ?? activeView.state,
  )
  const modified = $derived(isModified(activeView, drafts[activeView.id]))

  function update(change: Partial<ViewState>) {
    drafts = { ...drafts, [activeView.id]: { ...viewState, ...change } }
  }

  function changeViews(next: SavedView[]) {
    views = next
    storeCustomViews(next)
  }

  function dropDraft(id: string) {
    const { [id]: _, ...rest } = drafts
    drafts = rest
  }

  function saveView() {
    changeViews(
      views.map((view) =>
        view.id === activeView.id ? { ...view, state: viewState } : view,
      ),
    )
    dropDraft(activeView.id)
  }

  function saveAsView(name: string) {
    const view: SavedView = { id: `view-${Date.now()}`, name, state: viewState }
    changeViews([...views, view])
    // The view you started from goes back to how it was saved
    dropDraft(activeView.id)
    activeId = view.id
  }

  function deleteView(id: string) {
    changeViews(views.filter((view) => view.id !== id))
    dropDraft(id)
    activeId = builtInViews[0].id
  }

  const table = createSvelteTable({
    get data() {
      return data
    },
    columns,
    getRowId: (row) => row.id,
    state: {
      get columnFilters() {
        return viewState.columnFilters
      },
      get sorting() {
        return viewState.sorting
      },
      get columnVisibility() {
        return { ...viewState.columnVisibility, archived: false }
      },
    },
    onColumnFiltersChange: (u) =>
      update({ columnFilters: resolve(u, viewState.columnFilters) }),
    onSortingChange: (u) => update({ sorting: resolve(u, viewState.sorting) }),
    onColumnVisibilityChange: (u) => {
      const { archived: _, ...visibility } = resolve(
        u,
        viewState.columnVisibility,
      )
      update({ columnVisibility: visibility })
    },
    enableMultiSort: true,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  const modifiedIds = $derived(
    new Set(
      views
        .filter((view) => isModified(view, drafts[view.id]))
        .map((view) => view.id),
    ),
  )

  const counts = $derived(
    new Map(
      views.map((view) => [
        view.id,
        countMatching(data, (drafts[view.id] ?? view.state).columnFilters),
      ]),
    ),
  )

  const listValue = (id: string) =>
    (table.getColumn(id)?.getFilterValue() as string[] | undefined) ?? []
  const archived = $derived(
    table.getColumn('archived')?.getFilterValue() as boolean | undefined,
  )
  const chips = $derived(listFilters.filter((f) => listValue(f.id).length > 0))

  function toggleOption(id: string, option: string, on: boolean) {
    const selected = listValue(id)
    const next = on
      ? [...selected, option]
      : selected.filter((v) => v !== option)
    table.getColumn(id)?.setFilterValue(next.length ? next : undefined)
  }

  const ariaSort = (sorted: false | 'asc' | 'desc') =>
    sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined
</script>

<div class="space-y-3">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
    <ViewTabs
      {views}
      activeId={activeView.id}
      modified={modifiedIds}
      {counts}
      {panelId}
      onselect={(id) => (activeId = id)}
      ondelete={deleteView}
    />
    <div class="flex items-center gap-2">
      {#if modified}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onclick={() => dropDraft(activeView.id)}
        >
          Reset
        </Button>
        {#if !activeView.builtIn}
          <Button type="button" size="sm" onclick={saveView}>Save</Button>
        {/if}
      {/if}
      <SaveAsViewButton
        takenNames={views.map((view) => view.name)}
        onsave={saveAsView}
      />
    </div>
  </div>

  <div class="flex flex-wrap items-center gap-2">
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        {#snippet child({ props })}
          <Button {...props} type="button" variant="outline" size="sm">
            <ListFilter />
            Filter
          </Button>
        {/snippet}
      </DropdownMenu.Trigger>
      <DropdownMenu.Content align="start" class="w-48">
        {#each listFilters as filter (filter.id)}
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger>{filter.label}</DropdownMenu.SubTrigger>
            <DropdownMenu.SubContent>
              {#each filter.options as option (option)}
                <DropdownMenu.CheckboxItem
                  checked={listValue(filter.id).includes(option)}
                  onCheckedChange={(on) => toggleOption(filter.id, option, on)}
                >
                  {option}
                </DropdownMenu.CheckboxItem>
              {/each}
            </DropdownMenu.SubContent>
          </DropdownMenu.Sub>
        {/each}
        <DropdownMenu.Separator />
        <DropdownMenu.Label class="text-xs text-muted-foreground">
          Archived issues
        </DropdownMenu.Label>
        {#each archivedChoices as choice (choice.label)}
          <DropdownMenu.CheckboxItem
            checked={archived === choice.value}
            onCheckedChange={() =>
              table.getColumn('archived')?.setFilterValue(choice.value)}
          >
            {choice.label}
          </DropdownMenu.CheckboxItem>
        {/each}
      </DropdownMenu.Content>
    </DropdownMenu.Root>

    {#each chips as filter (filter.id)}
      <span
        class="flex h-8 items-center gap-1 rounded-md border pr-1 pl-2.5 text-sm"
      >
        <span class="text-muted-foreground">{filter.label}:</span>
        {listValue(filter.id).join(', ')}
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label="Clear {filter.label} filter"
          onclick={() => table.getColumn(filter.id)?.setFilterValue(undefined)}
        >
          <X />
        </Button>
      </span>
    {/each}

    <div class="ml-auto flex items-center gap-2">
      <div
        class="inline-flex rounded-md border bg-background p-0.5"
        role="group"
        aria-label="Density"
      >
        {#each densities as value (value)}
          <button
            type="button"
            aria-pressed={viewState.density === value}
            onclick={() => update({ density: value })}
            class={cn(
              'rounded-sm px-2.5 py-0.5 text-sm transition-colors',
              viewState.density === value
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {value === 'compact' ? 'Compact' : 'Comfortable'}
          </button>
        {/each}
      </div>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger>
          {#snippet child({ props })}
            <Button {...props} type="button" variant="outline" size="sm">
              <Columns3 />
              Columns
            </Button>
          {/snippet}
        </DropdownMenu.Trigger>
        <DropdownMenu.Content align="end">
          {#each table
            .getAllLeafColumns()
            .filter((column) => column.getCanHide()) as column (column.id)}
            <DropdownMenu.CheckboxItem
              checked={column.getIsVisible()}
              onCheckedChange={(on) => column.toggleVisibility(on)}
            >
              {columnLabels[column.id]}
            </DropdownMenu.CheckboxItem>
          {/each}
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </div>
  </div>

  <div
    id={panelId}
    role="tabpanel"
    aria-labelledby="view-tab-{activeView.id}"
    class="overflow-hidden rounded-md border"
  >
    <Table.Root>
      <Table.Header>
        {#each table.getHeaderGroups() as headerGroup (headerGroup.id)}
          <Table.Row>
            {#each headerGroup.headers as header (header.id)}
              <Table.Head aria-sort={ariaSort(header.column.getIsSorted())}>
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
          <Table.Row>
            {#each row.getVisibleCells() as cell (cell.id)}
              <Table.Cell
                class={cn(viewState.density === 'compact' && 'py-1')}
              >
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
              colspan={table.getVisibleLeafColumns().length}
              class="h-24 text-center text-muted-foreground"
            >
              No issues in this view.
            </Table.Cell>
          </Table.Row>
        {/each}
      </Table.Body>
    </Table.Root>
  </div>
</div>

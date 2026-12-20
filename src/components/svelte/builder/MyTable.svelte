<script lang="ts">
  import {
    getCoreRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    type Column,
  } from '@tanstack/table-core'
  import { createSvelteTable } from '$lib/components/ui/data-table/data-table.svelte.js'
  import { config } from './config'
  import { rows } from './data'
  import {
    applyFacets,
    applyRules,
    emptyFacet,
    type FacetValue,
  } from './filters'
  import { exportTable } from './export'

  type Item = Record<string, string | number | boolean | null> & { id: string }
  let { loading = false }: { loading?: boolean } = $props()
  const {
    columns,
    features,
    facets,
    presets,
    states,
    actions,
    pager,
    pageSizes,
  } = config
  const has = (feature: string) => features.includes(feature)
  const showActions = has('rowActions') && actions.length > 0
  let items = $state.raw<Item[]>(rows)
  let query = $state('')
  let active = $state<string[]>([])
  const initialValues = () =>
    Object.fromEntries(
      facets.map((f) => [f.fieldId, { ...emptyFacet, values: [] }]),
    )
  let values = $state<Record<string, FacetValue>>(initialValues())
  const filtered = $derived.by(() => {
    const matching = applyRules(
      items,
      columns,
      presets.filter((p) => active.includes(p.id)).map((p) => p.rule),
    )
    const result = applyFacets(matching, facets, values)
    const text = query.trim().toLowerCase()
    return text
      ? result.filter((item) =>
          columns.some((c) =>
            String(item[c.id] ?? '')
              .toLowerCase()
              .includes(text),
          ),
        )
      : result
  })

  const pinned = (side: string) =>
    has('pinning') ? columns.filter((c) => c.pin === side).map((c) => c.id) : []
  const table = createSvelteTable<Item>({
    get data() {
      return filtered
    },
    columns: columns.map((c) => ({
      id: c.id,
      header: c.name,
      accessorFn: (item) => item[c.id],
    })),
    getRowId: (item) => item.id,
    initialState: {
      pagination: { pageIndex: 0, pageSize: pageSizes[0] },
      columnPinning: { left: pinned('left'), right: pinned('right') },
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: has('sorting') ? getSortedRowModel() : undefined,
    getPaginationRowModel: has('pagination')
      ? getPaginationRowModel()
      : undefined,
  })
  const visible = $derived([
    ...table.getLeftVisibleLeafColumns(),
    ...table.getCenterVisibleLeafColumns(),
    ...table.getRightVisibleLeafColumns(),
  ])
  const spec = (id: string) => columns.find((c) => c.id === id)!
  function layout(column: Column<Item, unknown>) {
    const side = column.getIsPinned()
    const offset =
      side === 'right' ? column.getAfter('right') : column.getStart('left')
    return (
      'width:' +
      column.getSize() +
      'px;text-align:' +
      spec(column.id).align +
      (side
        ? ';position:sticky;background:var(--background);' +
          side +
          ':' +
          offset +
          'px'
        : '')
    )
  }
  function update(item: Item, key: string, value: Item[string]) {
    items = items.map((row) =>
      row.id === item.id ? { ...row, [key]: value } : row,
    )
  }
  function run(action: string, item: Item) {
    if (action === 'copy') navigator.clipboard.writeText(item.id)
    if (action === 'duplicate')
      items = [...items, { ...item, id: crypto.randomUUID() }]
    if (action === 'delete') {
      table.getRow(item.id).toggleSelected(false)
      items = items.filter((row) => row.id !== item.id)
    }
  }
</script>

<div class="mb-3 flex flex-wrap items-center gap-2 text-sm">
  {#if has('search')}<input
      type="search"
      aria-label="Search"
      placeholder="Search…"
      bind:value={query}
    />{/if}
  {#each facets as { fieldId, kind }}
    {@const field = spec(fieldId)}
    {@const value = values[fieldId]}
    {#if kind === 'text'}
      <input
        placeholder={field.name}
        aria-label={field.name}
        bind:value={value.text}
      />
    {:else if kind === 'options' || kind === 'boolean'}
      {@const options =
        kind === 'boolean'
          ? ['yes', 'no']
          : (field.options ??
            Array.from(new Set(items.map((item) => String(item[fieldId])))))}
      <details>
        <summary>{field.name} ({value.values.length})</summary>
        {#each options as option}
          <label>
            <input
              type="checkbox"
              checked={value.values.includes(option)}
              onchange={(e) =>
                (value.values = e.currentTarget.checked
                  ? kind === 'boolean'
                    ? [option]
                    : [...value.values, option]
                  : value.values.filter((v) => v !== option))}
            />
            {option}
          </label>
        {/each}
      </details>
    {:else}
      {#each ['min', 'max'] as bound}
        <label>
          {field.name}
          {bound}
          <input
            type={kind === 'range' ? 'number' : 'date'}
            value={bound === 'min' ? value.min : value.max}
            oninput={(e) => {
              if (bound === 'min') value.min = e.currentTarget.value
              else value.max = e.currentTarget.value
            }}
          />
        </label>
      {/each}
    {/if}
  {/each}
  {#each presets as preset}
    <button
      aria-pressed={active.includes(preset.id)}
      onclick={() =>
        (active = active.includes(preset.id)
          ? active.filter((id) => id !== preset.id)
          : [...active, preset.id])}
    >
      {preset.label}
    </button>
  {/each}
  {#if has('filters')}<button
      onclick={() => {
        values = initialValues()
        active = []
        query = ''
      }}
    >
      Reset filters
    </button>{/if}
  {#if has('columnVisibility') || has('pinning')}
    <details>
      <summary>Columns</summary>
      {#each table.getAllLeafColumns() as col}
        <label>
          {#if has('columnVisibility')}<input
              type="checkbox"
              checked={col.getIsVisible()}
              disabled={visible.length === 1 && col.getIsVisible()}
              onchange={col.getToggleVisibilityHandler()}
            />{/if}
          {spec(col.id).name}
          {#if has('pinning')}
            <select
              aria-label={'Pin ' + spec(col.id).name}
              value={col.getIsPinned() || ''}
              onchange={(e) =>
                col.pin(
                  (e.currentTarget.value || false) as 'left' | 'right' | false,
                )}
            >
              <option value="">Unpinned</option><option value="left">
                Left
              </option><option value="right">Right</option>
            </select>
          {/if}
        </label>
      {/each}
    </details>
  {/if}
  <!-- export:start -->
  {#each config.exporting.formats as format}
    <button
      onclick={() => exportTable(table, format, config.exporting.filename)}
    >
      Export {format === 'csv' ? 'CSV' : 'Excel'}
    </button>
  {/each}
  <!-- export:end -->
</div>

<div class="overflow-auto rounded-lg border">
  <table
    class="table-fixed text-sm"
    style:width={visible.length * 150 +
      (has('selection') ? 44 : 0) +
      (showActions ? 230 : 0) +
      'px'}
  >
    <thead>
      <tr>
        {#if has('selection')}<th class="w-11">
            <input
              type="checkbox"
              aria-label="Select page"
              checked={table.getIsAllPageRowsSelected()}
              indeterminate={table.getIsSomePageRowsSelected()}
              onchange={table.getToggleAllPageRowsSelectedHandler()}
            />
          </th>{/if}
        {#each visible as col (col.id)}
          <th style={layout(col)}>
            {#if has('sorting')}<button onclick={col.getToggleSortingHandler()}>
                {spec(col.id).name}
                {col.getIsSorted() === 'asc'
                  ? '↑'
                  : col.getIsSorted()
                    ? '↓'
                    : '↕'}
              </button>
            {:else}{spec(col.id).name}{/if}
          </th>
        {/each}
        {#if showActions}<th>Actions</th>{/if}
      </tr>
    </thead>
    <tbody>
      {#if loading}
        <tr>
          <td colspan={columns.length + 2} aria-live="polite">
            {#if states.loadingStyle === 'spinner'}<span
                class="inline-block size-4 animate-spin rounded-full border-2 border-t-transparent"
              ></span>
              {states.loadingMessage}
            {:else}<span class="sr-only">
                {states.loadingMessage}
              </span>{#each Array(states.loadingRows) as _}<div
                  class="my-3 h-6 animate-pulse rounded bg-muted"
                ></div>{/each}{/if}
          </td>
        </tr>
      {:else}
        {#each table.getRowModel().rows as row (row.id)}
          {@const item = row.original}
          <tr class="border-t" class:bg-muted={row.getIsSelected()}>
            {#if has('selection')}<td>
                <input
                  type="checkbox"
                  aria-label={'Select ' + row.id}
                  checked={row.getIsSelected()}
                  onchange={row.getToggleSelectedHandler()}
                />
              </td>{/if}
            {#each visible as col (col.id)}
              {@const c = spec(col.id)}
              {@const value = item[c.id]}
              {@const editable = has('editing') && !c.readOnly}
              <td style={layout(col)} class="truncate">
                {#if c.type === 'checkbox'}
                  <input
                    type="checkbox"
                    aria-label={c.name}
                    checked={!!value}
                    disabled={!editable}
                    onchange={(e) =>
                      update(item, c.id, e.currentTarget.checked)}
                  />
                {:else if editable && c.type === 'select'}
                  <select
                    aria-label={c.name}
                    value={value ?? ''}
                    onchange={(e) => update(item, c.id, e.currentTarget.value)}
                  >
                    {#each c.options ?? [] as option}<option>
                        {option}
                      </option>{/each}
                  </select>
                {:else if editable}
                  <input
                    aria-label={c.name}
                    type={c.type}
                    value={value ?? ''}
                    required={c.type === 'number' || c.rules?.required}
                    min={c.rules?.min}
                    max={c.rules?.max}
                    minlength={c.type === 'text' ? c.rules?.min : undefined}
                    maxlength={c.type === 'text' ? c.rules?.max : undefined}
                    step={c.rules?.integer ? 1 : 'any'}
                    onchange={(e) => {
                      const input = e.currentTarget
                      if (c.type === 'text') input.value = input.value.trim()
                      if (!input.reportValidity()) {
                        input.value = String(value ?? '')
                        return
                      }
                      update(
                        item,
                        c.id,
                        c.type === 'number' ? input.valueAsNumber : input.value,
                      )
                    }}
                  />
                {:else}{value ?? '—'}{/if}
              </td>
            {/each}
            {#if showActions}<td>
                {#each actions as action}<button
                    onclick={() => run(action, item)}
                  >
                    {action === 'copy' ? 'Copy ID' : action}
                  </button>{/each}
              </td>{/if}
          </tr>
        {:else}
          <tr>
            <td class="text-center" colspan={columns.length + 2}>
              <strong>{states.emptyTitle}</strong>
              <p>{states.emptyDescription}</p>
            </td>
          </tr>
        {/each}
      {/if}
    </tbody>
  </table>
</div>
{#if has('pagination')}
  <div class="mt-3 flex items-center justify-end gap-2 text-sm">
    {#if pager.sizeSelect}
      <label>
        Rows per page <select
          value={table.getState().pagination.pageSize}
          onchange={(e) => table.setPageSize(Number(e.currentTarget.value))}
        >
          {#each pageSizes as size}<option value={size}>{size}</option>{/each}
        </select>
      </label>
    {/if}
    Page {table.getState().pagination.pageIndex + 1} of {Math.max(
      1,
      table.getPageCount(),
    )}
    <button
      aria-label="Previous"
      disabled={!table.getCanPreviousPage()}
      onclick={() => table.previousPage()}
    >
      {pager.style === 'text' ? 'Previous' : '←'}
    </button>
    <button
      aria-label="Next"
      disabled={!table.getCanNextPage()}
      onclick={() => table.nextPage()}
    >
      {pager.style === 'text' ? 'Next' : '→'}
    </button>
  </div>
{/if}

<style>
  td,
  th {
    padding: 0.5rem;
  }
  button,
  summary,
  select,
  input:not([type='checkbox']) {
    border: 1px solid var(--border);
    border-radius: 0.4rem;
    padding: 0.35rem 0.5rem;
    max-width: 100%;
  }
  summary,
  button {
    cursor: pointer;
  }
  label {
    display: block;
  }
  button:hover,
  button[aria-pressed='true'] {
    background: var(--muted);
  }
  button:disabled {
    opacity: 0.45;
  }
</style>

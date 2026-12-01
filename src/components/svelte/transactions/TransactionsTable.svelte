<script lang="ts">
  import {
    getCoreRowModel,
    getFilteredRowModel,
    getSortedRowModel,
  } from '@tanstack/table-core'
  import type { Row, SortingState } from '@tanstack/table-core'
  import ArrowDownUp from '@lucide/svelte/icons/arrow-down-up'
  import Search from '@lucide/svelte/icons/search'
  import { Button } from '$lib/components/ui/button/index.js'
  import {
    createSvelteTable,
    FlexRender,
  } from '$lib/components/ui/data-table/index.js'
  import { Input } from '$lib/components/ui/input/index.js'
  import { Label } from '$lib/components/ui/label/index.js'
  import { Switch } from '$lib/components/ui/switch/index.js'
  import * as Table from '$lib/components/ui/table/index.js'
  import { cn } from '$lib/utils.js'
  import { columns } from './columns'
  import type { Direction } from './columns'
  import type { Transaction } from './data'
  import { buildLedger, dayLabel, money, summarize } from './ledger'
  import type { LedgerRow } from './ledger'

  const directions: { value: Direction | 'all'; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'in', label: 'Money in' },
    { value: 'out', label: 'Money out' },
  ]

  // The two helper columns are for sorting and filtering, never shown
  const hidden = { posted: false, direction: false }

  type Props = {
    data: Transaction[]
    openingBalance: number
    /** The statement's "today", for the Today and Yesterday labels */
    today: string
  }

  let { data, openingBalance, today }: Props = $props()

  let includePending = $state(false)
  let search = $state('')
  let direction = $state<Direction | 'all'>('all')
  let sorting = $state.raw<SortingState>([{ id: 'posted', desc: true }])

  const ledger = $derived(buildLedger(data, openingBalance, includePending))
  const summary = $derived(summarize(data, openingBalance))

  // Derived: a new array on every read counts as a filter change, and
  // TanStack answers a filter change by resetting the page, which renders again
  const columnFilters = $derived(
    direction === 'all' ? [] : [{ id: 'direction', value: direction }],
  )

  const table = createSvelteTable({
    get data() {
      return ledger.rows
    },
    columns,
    getRowId: (row) => row.id,
    state: {
      get sorting() {
        return sorting
      },
      get globalFilter() {
        return search
      },
      get columnFilters() {
        return columnFilters
      },
      columnVisibility: hidden,
    },
    onSortingChange: (u) => (sorting = typeof u === 'function' ? u(sorting) : u),
    onGlobalFilterChange: (u) =>
      (search = typeof u === 'function' ? u(search) : u),
    // Search matches the description and category only
    getColumnCanGlobalFilter: (column) => column.id === 'description',
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  const newestFirst = $derived(sorting[0]?.desc ?? true)

  /** Rows in their current order, split wherever the date changes */
  const groups = $derived.by(() => {
    const result: { date: string; rows: Row<LedgerRow>[] }[] = []
    for (const row of table.getRowModel().rows) {
      const last = result.at(-1)
      if (last?.date === row.original.date) last.rows.push(row)
      else result.push({ date: row.original.date, rows: [row] })
    }
    return result
  })

  const stats = $derived([
    { label: 'Opening balance', value: money(summary.opening) },
    {
      label: 'Money in',
      value: `+${money(summary.moneyIn)}`,
      tone: 'text-success',
    },
    { label: 'Money out', value: money(summary.moneyOut) },
    { label: 'Current balance', value: money(summary.current) },
    {
      label: 'Pending',
      value: money(summary.pending),
      tone: 'text-muted-foreground',
    },
    { label: 'Available', value: money(summary.available) },
  ])
</script>

<div class="space-y-3">
  <dl
    class="grid grid-cols-2 gap-px overflow-hidden rounded-md border bg-border sm:grid-cols-3 lg:grid-cols-6"
  >
    {#each stats as stat (stat.label)}
      <div class="bg-background px-3 py-2">
        <dt class="text-xs text-muted-foreground">{stat.label}</dt>
        <dd class={cn('text-sm font-medium tabular-nums', stat.tone)}>
          {stat.value}
        </dd>
      </div>
    {/each}
  </dl>

  <div class="flex flex-wrap items-center gap-2">
    <div class="relative w-full sm:w-60">
      <Search
        aria-hidden="true"
        class="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        bind:value={search}
        placeholder="Search transactions"
        aria-label="Search transactions"
        class="h-8 pl-8"
      />
    </div>
    <div
      class="inline-flex rounded-md border bg-background p-0.5"
      role="group"
      aria-label="Show"
    >
      {#each directions as d (d.value)}
        <button
          type="button"
          aria-pressed={direction === d.value}
          onclick={() => (direction = d.value)}
          class={cn(
            'rounded-sm px-2.5 py-0.5 text-sm transition-colors',
            direction === d.value
              ? 'bg-muted text-foreground'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {d.label}
        </button>
      {/each}
    </div>
    <Button
      type="button"
      variant="outline"
      size="sm"
      onclick={() => (sorting = [{ id: 'posted', desc: !newestFirst }])}
    >
      <ArrowDownUp />
      {newestFirst ? 'Newest first' : 'Oldest first'}
    </Button>
    <div class="ml-auto flex items-center gap-2">
      <Switch id="include-pending" bind:checked={includePending} />
      <Label for="include-pending" class="font-normal">
        Count pending in balance
      </Label>
    </div>
  </div>

  <div class="overflow-hidden rounded-md border">
    <Table.Root>
      <Table.Header>
        {#each table.getHeaderGroups() as headerGroup (headerGroup.id)}
          <Table.Row>
            {#each headerGroup.headers as header (header.id)}
              <Table.Head
                class={cn(
                  ['debit', 'credit', 'balance'].includes(header.id) && 'w-32',
                  header.id === 'status' && 'w-28',
                )}
              >
                <FlexRender
                  content={header.column.columnDef.header}
                  context={header.getContext()}
                />
              </Table.Head>
            {/each}
          </Table.Row>
        {/each}
      </Table.Header>
      <!-- One tbody per day, headed by a row that labels the group -->
      {#each groups as group (group.date)}
        {@const day = ledger.days.get(group.date)!}
        <Table.Body class="border-b last:border-b-0">
          <Table.Row class="bg-muted/50 hover:bg-muted/50">
            <Table.Head
              scope="rowgroup"
              colspan={2}
              class="h-8 text-xs font-medium"
            >
              {dayLabel(group.date, today)}
            </Table.Head>
            <Table.Cell
              class="py-1 text-right text-xs text-muted-foreground tabular-nums"
            >
              {day.debits ? money(day.debits) : ''}
            </Table.Cell>
            <Table.Cell
              class="py-1 text-right text-xs text-muted-foreground tabular-nums"
            >
              {day.credits ? `+${money(day.credits)}` : ''}
            </Table.Cell>
            <Table.Cell class="py-1 text-right text-xs font-medium tabular-nums">
              <span class="sr-only">End of day balance </span>
              {money(day.closing)}
            </Table.Cell>
          </Table.Row>
          {#each group.rows as row (row.id)}
            <Table.Row data-status={row.original.status}>
              {#each row.getVisibleCells() as cell (cell.id)}
                <Table.Cell
                  class={cn(cell.column.id === 'description' && 'w-full max-w-0')}
                >
                  <FlexRender
                    content={cell.column.columnDef.cell}
                    context={cell.getContext()}
                  />
                </Table.Cell>
              {/each}
            </Table.Row>
          {/each}
        </Table.Body>
      {:else}
        <Table.Body>
          <Table.Row>
            <Table.Cell
              colspan={table.getVisibleLeafColumns().length}
              class="h-24 text-center text-muted-foreground"
            >
              No transactions match.
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      {/each}
    </Table.Root>
  </div>
  <p class="text-xs text-muted-foreground">
    Day rows show that day’s debits, credits and closing balance. Pending
    transactions {includePending
      ? 'are counted in the running balance.'
      : 'are listed but left out of the balance until they clear.'}
  </p>
</div>

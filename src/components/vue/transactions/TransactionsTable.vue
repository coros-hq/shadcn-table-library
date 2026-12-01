<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  FlexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useVueTable,
} from '@tanstack/vue-table'
import type { Row, SortingState } from '@tanstack/vue-table'
import { ArrowDownUp, Search } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn, valueUpdater } from '@/lib/utils'
import type { Transaction } from './data'
import { columns } from './columns'
import type { Direction } from './columns'
import { buildLedger, dayLabel, money, summarize } from './ledger'
import type { LedgerRow } from './ledger'

const directions: { value: Direction | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'in', label: 'Money in' },
  { value: 'out', label: 'Money out' },
]

// The two helper columns are for sorting and filtering, never shown
const hidden = { posted: false, direction: false }

const props = defineProps<{
  data: Transaction[]
  openingBalance: number
  /** The statement's "today", for the Today and Yesterday labels */
  today: string
}>()

const includePending = ref(false)
const search = ref('')
const direction = ref<Direction | 'all'>('all')
const sorting = ref<SortingState>([{ id: 'posted', desc: true }])

const ledger = computed(() =>
  buildLedger(props.data, props.openingBalance, includePending.value),
)
const summary = computed(() => summarize(props.data, props.openingBalance))

// Computed: a new array on every read counts as a filter change, and
// TanStack answers a filter change by resetting the page, which renders again
const columnFilters = computed(() =>
  direction.value === 'all'
    ? []
    : [{ id: 'direction', value: direction.value }],
)

const table = useVueTable({
  get data() {
    return ledger.value.rows
  },
  columns,
  getRowId: (row) => row.id,
  state: {
    get sorting() {
      return sorting.value
    },
    get globalFilter() {
      return search.value
    },
    get columnFilters() {
      return columnFilters.value
    },
    columnVisibility: hidden,
  },
  onSortingChange: (u) => valueUpdater(u, sorting),
  onGlobalFilterChange: (u) => valueUpdater(u, search),
  // Search matches the description and category only
  getColumnCanGlobalFilter: (column) => column.id === 'description',
  getCoreRowModel: getCoreRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  getSortedRowModel: getSortedRowModel(),
})

const newestFirst = computed(() => sorting.value[0]?.desc ?? true)

/** Rows in their current order, split wherever the date changes */
const groups = computed(() => {
  const result: { date: string; rows: Row<LedgerRow>[] }[] = []
  for (const row of table.getRowModel().rows) {
    const last = result.at(-1)
    if (last?.date === row.original.date) last.rows.push(row)
    else result.push({ date: row.original.date, rows: [row] })
  }
  return result
})

const stats = computed(() => [
  { label: 'Opening balance', value: money(summary.value.opening) },
  {
    label: 'Money in',
    value: `+${money(summary.value.moneyIn)}`,
    tone: 'text-success',
  },
  { label: 'Money out', value: money(summary.value.moneyOut) },
  { label: 'Current balance', value: money(summary.value.current) },
  {
    label: 'Pending',
    value: money(summary.value.pending),
    tone: 'text-muted-foreground',
  },
  { label: 'Available', value: money(summary.value.available) },
])

const day = (date: string) => ledger.value.days.get(date)!
</script>

<template>
  <div class="space-y-3">
    <dl
      class="grid grid-cols-2 gap-px overflow-hidden rounded-md border bg-border sm:grid-cols-3 lg:grid-cols-6"
    >
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="bg-background px-3 py-2"
      >
        <dt class="text-xs text-muted-foreground">{{ stat.label }}</dt>
        <dd :class="cn('text-sm font-medium tabular-nums', stat.tone)">
          {{ stat.value }}
        </dd>
      </div>
    </dl>

    <div class="flex flex-wrap items-center gap-2">
      <div class="relative w-full sm:w-60">
        <Search
          aria-hidden="true"
          class="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          v-model="search"
          type="search"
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
        <button
          v-for="d in directions"
          :key="d.value"
          type="button"
          :aria-pressed="direction === d.value"
          :class="
            cn(
              'rounded-sm px-2.5 py-0.5 text-sm transition-colors',
              direction === d.value
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )
          "
          @click="direction = d.value"
        >
          {{ d.label }}
        </button>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        @click="sorting = [{ id: 'posted', desc: !newestFirst }]"
      >
        <ArrowDownUp />
        {{ newestFirst ? 'Newest first' : 'Oldest first' }}
      </Button>
      <div class="ml-auto flex items-center gap-2">
        <Switch id="include-pending" v-model="includePending" />
        <Label for="include-pending" class="font-normal">
          Count pending in balance
        </Label>
      </div>
    </div>

    <div class="overflow-hidden rounded-md border">
      <Table>
        <TableHeader>
          <TableRow
            v-for="headerGroup in table.getHeaderGroups()"
            :key="headerGroup.id"
          >
            <TableHead
              v-for="header in headerGroup.headers"
              :key="header.id"
              :class="
                cn(
                  ['debit', 'credit', 'balance'].includes(header.id) && 'w-32',
                  header.id === 'status' && 'w-28',
                )
              "
            >
              <FlexRender
                :render="header.column.columnDef.header"
                :props="header.getContext()"
              />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody v-if="groups.length === 0">
          <TableRow>
            <TableCell
              :colspan="table.getVisibleLeafColumns().length"
              class="h-24 text-center text-muted-foreground"
            >
              No transactions match.
            </TableCell>
          </TableRow>
        </TableBody>
        <!-- One tbody per day, headed by a row that labels the group -->
        <template v-else>
          <TableBody
            v-for="group in groups"
            :key="group.date"
            class="border-b last:border-b-0"
          >
            <TableRow class="bg-muted/50 hover:bg-muted/50">
              <TableHead
                scope="rowgroup"
                :colspan="2"
                class="h-8 text-xs font-medium"
              >
                {{ dayLabel(group.date, today) }}
              </TableHead>
              <TableCell
                class="py-1 text-right text-xs text-muted-foreground tabular-nums"
              >
                {{
                  day(group.date).debits ? money(day(group.date).debits) : ''
                }}
              </TableCell>
              <TableCell
                class="py-1 text-right text-xs text-muted-foreground tabular-nums"
              >
                {{
                  day(group.date).credits
                    ? `+${money(day(group.date).credits)}`
                    : ''
                }}
              </TableCell>
              <TableCell
                class="py-1 text-right text-xs font-medium tabular-nums"
              >
                <span class="sr-only">End of day balance </span>
                {{ money(day(group.date).closing) }}
              </TableCell>
            </TableRow>
            <TableRow
              v-for="row in group.rows"
              :key="row.id"
              :data-status="row.original.status"
            >
              <TableCell
                v-for="cell in row.getVisibleCells()"
                :key="cell.id"
                :class="
                  cn(cell.column.id === 'description' && 'w-full max-w-0')
                "
              >
                <FlexRender
                  :render="cell.column.columnDef.cell"
                  :props="cell.getContext()"
                />
              </TableCell>
            </TableRow>
          </TableBody>
        </template>
      </Table>
    </div>
    <p class="text-xs text-muted-foreground">
      Day rows show that day’s debits, credits and closing balance. Pending
      transactions
      {{
        includePending
          ? 'are counted in the running balance.'
          : 'are listed but left out of the balance until they clear.'
      }}
    </p>
  </div>
</template>

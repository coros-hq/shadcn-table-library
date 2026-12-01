<script setup lang="ts">
import { computed, ref, shallowRef, watch, watchEffect } from 'vue'
import { FlexRender, getCoreRowModel, useVueTable } from '@tanstack/vue-table'
import type { ColumnDef, RowSelectionState, Updater } from '@tanstack/vue-table'
import { ChevronLeft, ChevronRight, Search } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { statuses } from './data'
import type { Lead, LeadStatus } from './data'
import { statusLabel } from './columns'
import BulkActionsBar from './BulkActionsBar.vue'
import type { Notice } from './BulkActionsBar.vue'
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

const PAGE_SIZE = 10
const UNDO_MS = 6000

const filters: { value: Query['status']; label: string }[] = [
  { value: 'all', label: 'All' },
  ...statuses,
]

const props = defineProps<{
  columns: ColumnDef<Lead, any>[]
  data: Lead[]
}>()

// Replaced, never mutated, so shallow refs are enough
const leads = shallowRef<Lead[]>(props.data)
// Deleted, but kept until the undo window closes
const hidden = shallowRef<ReadonlySet<string>>(new Set())
const query = ref<Query>({ status: 'all', search: '' })
const pageIndex = ref(0)
const selection = shallowRef<Selection>(noSelection)
const notice = shallowRef<Notice | null>(null)
const held = ref(false)
let commit: (() => void) | null = null

const visible = computed(() =>
  leads.value.filter((lead) => !hidden.value.has(lead.id)),
)

const page = computed(() => {
  const first = fetchPage(
    visible.value,
    query.value,
    pageIndex.value,
    PAGE_SIZE,
  )
  const pageCount = Math.max(1, Math.ceil(first.total / PAGE_SIZE))
  // Deleting the last rows of the last page would leave it empty
  const index = Math.min(pageIndex.value, pageCount - 1)
  const result =
    index === pageIndex.value
      ? first
      : fetchPage(visible.value, query.value, index, PAGE_SIZE)
  return { ...result, index, pageCount }
})

const count = computed(() => selectedCount(selection.value, page.value.total))

const rowSelection = computed<RowSelectionState>(() =>
  Object.fromEntries(
    page.value.rows
      .filter((lead) => isSelected(selection.value, lead.id))
      .map((lead) => [lead.id, true]),
  ),
)

// TanStack only knows about this page, so map its answer back onto the selection
function onRowSelectionChange(updater: Updater<RowSelectionState>) {
  const next =
    typeof updater === 'function' ? updater(rowSelection.value) : updater
  const updated = page.value.rows.reduce(
    (acc, lead) => setSelected(acc, lead.id, !!next[lead.id]),
    selection.value,
  )
  selection.value =
    selectedCount(updated, page.value.total) === 0 ? noSelection : updated
}

const table = useVueTable({
  get data() {
    return page.value.rows
  },
  get columns() {
    return props.columns
  },
  getRowId: (row) => row.id,
  state: {
    get rowSelection() {
      return rowSelection.value
    },
    get pagination() {
      return { pageIndex: page.value.index, pageSize: PAGE_SIZE }
    },
  },
  onRowSelectionChange,
  manualPagination: true,
  get pageCount() {
    return page.value.pageCount
  },
  getCoreRowModel: getCoreRowModel(),
})

function finish() {
  commit?.()
  commit = null
  notice.value = null
}

// The bar can disappear under the pointer, so pointerleave never fires
watch([notice, count], () => {
  if (!notice.value && count.value === 0) held.value = false
})

watchEffect((onCleanup) => {
  if (!notice.value || held.value) return
  const timer = setTimeout(finish, UNDO_MS)
  onCleanup(() => clearTimeout(timer))
})

function runAction(
  message: string,
  undo: () => void,
  onCommit: (() => void) | null = null,
) {
  // Only the latest action can be undone, so settle the one before it
  finish()
  commit = onCommit
  selection.value = noSelection
  notice.value = {
    message,
    undo: () => {
      undo()
      commit = null
      notice.value = null
    },
  }
}

function patchSelected(patch: Patch) {
  const ids = resolveSelection(visible.value, query.value, selection.value)
  const result = applyPatch(leads.value, ids, patch)
  leads.value = result.leads
  return { ids, previous: result.previous }
}

function assign(owner: string | null) {
  const { ids, previous } = patchSelected({ owner })
  runAction(
    owner
      ? `Assigned ${plural(ids.size, 'lead')} to ${owner}`
      : `Unassigned ${plural(ids.size, 'lead')}`,
    () => (leads.value = restore(leads.value, previous)),
  )
}

function changeStatus(status: LeadStatus) {
  const { ids, previous } = patchSelected({ status })
  runAction(
    `Moved ${plural(ids.size, 'lead')} to ${statusLabel(status)}`,
    () => (leads.value = restore(leads.value, previous)),
  )
}

function deleteSelected() {
  const ids = resolveSelection(visible.value, query.value, selection.value)
  const without = (set: ReadonlySet<string>) =>
    new Set([...set].filter((id) => !ids.has(id)))
  hidden.value = new Set([...hidden.value, ...ids])
  runAction(
    `Deleted ${plural(ids.size, 'lead')}`,
    () => (hidden.value = without(hidden.value)),
    () => {
      // This is where the real DELETE request goes
      leads.value = leads.value.filter((lead) => !ids.has(lead.id))
      hidden.value = without(hidden.value)
    },
  )
}

function changeQuery(next: Partial<Query>) {
  // A selection belongs to the list it was made in; a new filter starts over
  query.value = { ...query.value, ...next }
  selection.value = noSelection
  pageIndex.value = 0
}

function onKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement
  if (
    event.key === 'Escape' &&
    count.value > 0 &&
    !target.closest('[role="menu"]')
  )
    selection.value = noSelection
}

const format = (n: number) => n.toLocaleString('en-US')
const from = computed(() =>
  page.value.total === 0 ? 0 : page.value.index * PAGE_SIZE + 1,
)
const to = computed(() =>
  Math.min((page.value.index + 1) * PAGE_SIZE, page.value.total),
)
</script>

<template>
  <div class="space-y-3" @keydown="onKeydown">
    <div class="flex flex-wrap items-center gap-2">
      <div class="relative w-full sm:w-64">
        <Search
          aria-hidden="true"
          class="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          :model-value="query.search"
          placeholder="Search name or company"
          aria-label="Search leads"
          class="h-8 pl-8"
          @update:model-value="(v) => changeQuery({ search: String(v) })"
        />
      </div>
      <div
        class="inline-flex rounded-md border bg-background p-0.5"
        role="group"
        aria-label="Filter by status"
      >
        <button
          v-for="filter in filters"
          :key="filter.value"
          type="button"
          :aria-pressed="query.status === filter.value"
          :class="
            cn(
              'rounded-sm px-2.5 py-0.5 text-sm transition-colors',
              query.status === filter.value
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )
          "
          @click="changeQuery({ status: filter.value })"
        >
          {{ filter.label }}
        </button>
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
              :class="cn(header.column.id === 'select' && 'w-10')"
            >
              <FlexRender
                :render="header.column.columnDef.header"
                :props="header.getContext()"
              />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="table.getRowModel().rows.length">
            <TableRow
              v-for="row in table.getRowModel().rows"
              :key="row.id"
              :data-state="row.getIsSelected() ? 'selected' : undefined"
            >
              <TableCell v-for="cell in row.getVisibleCells()" :key="cell.id">
                <FlexRender
                  :render="cell.column.columnDef.cell"
                  :props="cell.getContext()"
                />
              </TableCell>
            </TableRow>
          </template>
          <TableRow v-else>
            <TableCell
              :colspan="columns.length"
              class="h-24 text-center text-muted-foreground"
            >
              No leads match this filter.
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <div class="flex items-center justify-end gap-2">
      <p class="mr-auto text-sm text-muted-foreground tabular-nums">
        {{ format(from) }}–{{ format(to) }} of {{ format(page.total) }}
      </p>
      <Button
        type="button"
        variant="outline"
        size="icon"
        class="size-8"
        aria-label="Previous page"
        :disabled="page.index === 0"
        @click="pageIndex = page.index - 1"
      >
        <ChevronLeft class="size-4" />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon"
        class="size-8"
        aria-label="Next page"
        :disabled="page.index >= page.pageCount - 1"
        @click="pageIndex = page.index + 1"
      >
        <ChevronRight class="size-4" />
      </Button>
    </div>

    <BulkActionsBar
      :count="count"
      :total="page.total"
      :all-matching="selection.mode === 'all'"
      :notice="notice"
      @hold="(value) => (held = value)"
      @select-all-matching="selection = selectAllMatching"
      @clear="selection = noSelection"
      @assign="assign"
      @status="changeStatus"
      @delete="deleteSelected"
    />
  </div>
</template>

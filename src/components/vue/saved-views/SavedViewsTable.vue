<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, useId } from 'vue'
import {
  FlexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useVueTable,
} from '@tanstack/vue-table'
import type { Updater } from '@tanstack/vue-table'
import { Columns3, ListFilter, X } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { assignees, priorities, statuses } from './data'
import type { Issue } from './data'
import { columnLabels, columns } from './columns'
import SaveAsViewButton from './SaveAsViewButton.vue'
import ViewTabs from './ViewTabs.vue'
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
  typeof updater === 'function' ? (updater as (old: T) => T)(current) : updater

const props = defineProps<{ data: Issue[] }>()

const panelId = useId()
// Replaced, never mutated, so shallow refs are enough
const views = shallowRef<SavedView[]>(builtInViews)
const activeId = ref(builtInViews[0].id)
// Unsaved edits per view, so switching tabs never loses them
const drafts = shallowRef<Record<string, ViewState>>({})

// Read after mount: localStorage doesn't exist during server rendering
onMounted(() => {
  views.value = [...builtInViews, ...loadCustomViews()]
})

const activeView = computed(
  () =>
    views.value.find((view) => view.id === activeId.value) ?? views.value[0],
)
const state = computed(
  () => drafts.value[activeView.value.id] ?? activeView.value.state,
)
const modified = computed(() =>
  isModified(activeView.value, drafts.value[activeView.value.id]),
)

function update(change: Partial<ViewState>) {
  drafts.value = {
    ...drafts.value,
    [activeView.value.id]: { ...state.value, ...change },
  }
}

function changeViews(next: SavedView[]) {
  views.value = next
  storeCustomViews(next)
}

function dropDraft(id: string) {
  const { [id]: _, ...rest } = drafts.value
  drafts.value = rest
}

function saveView() {
  changeViews(
    views.value.map((view) =>
      view.id === activeView.value.id ? { ...view, state: state.value } : view,
    ),
  )
  dropDraft(activeView.value.id)
}

function saveAsView(name: string) {
  const view: SavedView = { id: `view-${Date.now()}`, name, state: state.value }
  changeViews([...views.value, view])
  // The view you started from goes back to how it was saved
  dropDraft(activeView.value.id)
  activeId.value = view.id
}

function deleteView(id: string) {
  changeViews(views.value.filter((view) => view.id !== id))
  dropDraft(id)
  activeId.value = builtInViews[0].id
}

const table = useVueTable({
  get data() {
    return props.data
  },
  columns,
  getRowId: (row) => row.id,
  state: {
    get columnFilters() {
      return state.value.columnFilters
    },
    get sorting() {
      return state.value.sorting
    },
    get columnVisibility() {
      return { ...state.value.columnVisibility, archived: false }
    },
  },
  onColumnFiltersChange: (u) =>
    update({ columnFilters: resolve(u, state.value.columnFilters) }),
  onSortingChange: (u) => update({ sorting: resolve(u, state.value.sorting) }),
  onColumnVisibilityChange: (u) => {
    const { archived: _, ...visibility } = resolve(
      u,
      state.value.columnVisibility,
    )
    update({ columnVisibility: visibility })
  },
  enableMultiSort: true,
  getCoreRowModel: getCoreRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  getSortedRowModel: getSortedRowModel(),
})

const modifiedIds = computed(
  () =>
    new Set(
      views.value
        .filter((view) => isModified(view, drafts.value[view.id]))
        .map((view) => view.id),
    ),
)

const counts = computed(
  () =>
    new Map(
      views.value.map((view) => [
        view.id,
        countMatching(
          props.data,
          (drafts.value[view.id] ?? view.state).columnFilters,
        ),
      ]),
    ),
)

const listValue = (id: string) =>
  (table.getColumn(id)?.getFilterValue() as string[] | undefined) ?? []
const archived = computed(
  () => table.getColumn('archived')?.getFilterValue() as boolean | undefined,
)
const chips = computed(() =>
  listFilters.filter((f) => listValue(f.id).length > 0),
)

function toggleOption(id: string, option: string, on: boolean) {
  const selected = listValue(id)
  const next = on ? [...selected, option] : selected.filter((v) => v !== option)
  table.getColumn(id)?.setFilterValue(next.length ? next : undefined)
}

const hideableColumns = table
  .getAllLeafColumns()
  .filter((column) => column.getCanHide())
</script>

<template>
  <div class="space-y-3">
    <div
      class="flex flex-wrap items-center justify-between gap-2 border-b pb-2"
    >
      <ViewTabs
        :views="views"
        :active-id="activeView.id"
        :modified="modifiedIds"
        :counts="counts"
        :panel-id="panelId"
        @select="(id) => (activeId = id)"
        @delete="deleteView"
      />
      <div class="flex items-center gap-2">
        <template v-if="modified">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            @click="dropDraft(activeView.id)"
          >
            Reset
          </Button>
          <Button
            v-if="!activeView.builtIn"
            type="button"
            size="sm"
            @click="saveView"
          >
            Save
          </Button>
        </template>
        <SaveAsViewButton
          :taken-names="views.map((view) => view.name)"
          @save="saveAsView"
        />
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button type="button" variant="outline" size="sm">
            <ListFilter />
            Filter
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" class="w-48">
          <DropdownMenuSub v-for="filter in listFilters" :key="filter.id">
            <DropdownMenuSubTrigger>{{ filter.label }}</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuCheckboxItem
                v-for="option in filter.options"
                :key="option"
                :model-value="listValue(filter.id).includes(option)"
                @select="(event: Event) => event.preventDefault()"
                @update:model-value="
                  (on) => toggleOption(filter.id, option, on)
                "
              >
                {{ option }}
              </DropdownMenuCheckboxItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuLabel class="text-xs text-muted-foreground">
            Archived issues
          </DropdownMenuLabel>
          <DropdownMenuCheckboxItem
            v-for="choice in archivedChoices"
            :key="choice.label"
            :model-value="archived === choice.value"
            @select="(event: Event) => event.preventDefault()"
            @update:model-value="
              () => table.getColumn('archived')?.setFilterValue(choice.value)
            "
          >
            {{ choice.label }}
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <span
        v-for="filter in chips"
        :key="filter.id"
        class="flex h-8 items-center gap-1 rounded-md border pr-1 pl-2.5 text-sm"
      >
        <span class="text-muted-foreground">{{ filter.label }}:</span>
        {{ listValue(filter.id).join(', ') }}
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          :aria-label="`Clear ${filter.label} filter`"
          @click="table.getColumn(filter.id)?.setFilterValue(undefined)"
        >
          <X />
        </Button>
      </span>

      <div class="ml-auto flex items-center gap-2">
        <div
          class="inline-flex rounded-md border bg-background p-0.5"
          role="group"
          aria-label="Density"
        >
          <button
            v-for="value in densities"
            :key="value"
            type="button"
            :aria-pressed="state.density === value"
            :class="
              cn(
                'rounded-sm px-2.5 py-0.5 text-sm transition-colors',
                state.density === value
                  ? 'bg-muted text-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              )
            "
            @click="update({ density: value })"
          >
            {{ value === 'compact' ? 'Compact' : 'Comfortable' }}
          </button>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button type="button" variant="outline" size="sm">
              <Columns3 />
              Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuCheckboxItem
              v-for="column in hideableColumns"
              :key="column.id"
              :model-value="column.getIsVisible()"
              @select="(event: Event) => event.preventDefault()"
              @update:model-value="(on) => column.toggleVisibility(on)"
            >
              {{ columnLabels[column.id] }}
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>

    <div
      :id="panelId"
      role="tabpanel"
      :aria-labelledby="`view-tab-${activeView.id}`"
      class="overflow-hidden rounded-md border"
    >
      <Table>
        <TableHeader>
          <TableRow
            v-for="headerGroup in table.getHeaderGroups()"
            :key="headerGroup.id"
          >
            <TableHead
              v-for="header in headerGroup.headers"
              :key="header.id"
              :aria-sort="
                header.column.getIsSorted() === 'asc'
                  ? 'ascending'
                  : header.column.getIsSorted() === 'desc'
                    ? 'descending'
                    : undefined
              "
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
            <TableRow v-for="row in table.getRowModel().rows" :key="row.id">
              <TableCell
                v-for="cell in row.getVisibleCells()"
                :key="cell.id"
                :class="cn(state.density === 'compact' && 'py-1')"
              >
                <FlexRender
                  :render="cell.column.columnDef.cell"
                  :props="cell.getContext()"
                />
              </TableCell>
            </TableRow>
          </template>
          <TableRow v-else>
            <TableCell
              :colspan="table.getVisibleLeafColumns().length"
              class="h-24 text-center text-muted-foreground"
            >
              No issues in this view.
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  </div>
</template>

import { h } from 'vue'
import type {
  Column,
  ColumnDef,
  FilterFn,
  SortingFn,
} from '@tanstack/vue-table'
import { ArrowDown, ArrowUp } from '@lucide/vue'
import { cn } from '@/lib/utils'
import { priorities, statuses } from './data'
import type { Issue } from './data'
import { matchesFilter } from './views'

const filterFn: FilterFn<Issue> = (row, columnId, value) =>
  matchesFilter(row.getValue(columnId), value)

const rankSort =
  (order: string[]): SortingFn<Issue> =>
  (a, b, id) =>
    order.indexOf(a.getValue(id)) - order.indexOf(b.getValue(id))

const priorityDot: Record<string, string> = {
  Urgent: 'bg-destructive',
  High: 'bg-warning',
  Medium: 'bg-info',
  Low: 'bg-muted-foreground/40',
}

const date = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

function sortHeader(column: Column<Issue>, label: string) {
  const sorted = column.getIsSorted()
  return h(
    'button',
    {
      type: 'button',
      onClick: column.getToggleSortingHandler(),
      class:
        '-mx-1 inline-flex items-center gap-1 rounded px-1 hover:text-foreground',
    },
    [
      label,
      sorted === 'asc' ? h(ArrowUp, { class: 'size-3.5' }) : null,
      sorted === 'desc' ? h(ArrowDown, { class: 'size-3.5' }) : null,
      h(
        'span',
        { class: 'sr-only' },
        sorted
          ? `, sorted ${sorted === 'asc' ? 'ascending' : 'descending'}`
          : '',
      ),
    ],
  )
}

/** Labels for the column visibility menu */
export const columnLabels: Record<string, string> = {
  status: 'Status',
  priority: 'Priority',
  assignee: 'Assignee',
  estimate: 'Estimate',
  updated: 'Updated',
}

export const columns: ColumnDef<Issue>[] = [
  {
    accessorKey: 'id',
    header: 'ID',
    enableHiding: false,
    enableSorting: false,
    cell: ({ row }) =>
      h(
        'span',
        { class: 'whitespace-nowrap text-muted-foreground tabular-nums' },
        row.original.id,
      ),
  },
  {
    accessorKey: 'title',
    header: ({ column }) => sortHeader(column, 'Title'),
    enableHiding: false,
    cell: ({ row }) => h('span', { class: 'font-medium' }, row.original.title),
  },
  {
    accessorKey: 'status',
    header: ({ column }) => sortHeader(column, 'Status'),
    filterFn,
    sortingFn: rankSort(statuses),
  },
  {
    accessorKey: 'priority',
    header: ({ column }) => sortHeader(column, 'Priority'),
    filterFn,
    sortingFn: rankSort(priorities),
    cell: ({ row }) =>
      h('span', { class: 'flex items-center gap-1.5 whitespace-nowrap' }, [
        h('span', {
          'aria-hidden': 'true',
          class: cn('size-2 rounded-full', priorityDot[row.original.priority]),
        }),
        row.original.priority,
      ]),
  },
  {
    accessorKey: 'assignee',
    header: ({ column }) => sortHeader(column, 'Assignee'),
    filterFn,
    cell: ({ row }) =>
      h('span', { class: 'whitespace-nowrap' }, row.original.assignee),
  },
  {
    accessorKey: 'estimate',
    header: ({ column }) =>
      h('div', { class: 'text-right' }, [sortHeader(column, 'Estimate')]),
    cell: ({ row }) =>
      h(
        'div',
        { class: 'text-right tabular-nums' },
        String(row.original.estimate),
      ),
  },
  {
    accessorKey: 'updated',
    header: ({ column }) => sortHeader(column, 'Updated'),
    cell: ({ row }) =>
      h(
        'span',
        { class: 'whitespace-nowrap tabular-nums text-muted-foreground' },
        date.format(new Date(row.original.updated)),
      ),
  },
  {
    // Filter-only: views use it, the table never shows it
    accessorKey: 'archived',
    filterFn,
    enableHiding: false,
    enableSorting: false,
  },
]

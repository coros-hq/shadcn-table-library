import type { ColumnDef, FilterFn, SortingFn } from '@tanstack/table-core'
import { renderComponent } from '$lib/components/ui/data-table/index.js'
import { priorities, statuses } from './data'
import type { Issue } from './data'
import PriorityCell from './PriorityCell.svelte'
import SortHeader from './SortHeader.svelte'
import TextCell from './TextCell.svelte'
import { matchesFilter } from './views'

const filterFn: FilterFn<Issue> = (row, columnId, value) =>
  matchesFilter(row.getValue(columnId), value)

const rankSort =
  (order: string[]): SortingFn<Issue> =>
  (a, b, id) =>
    order.indexOf(a.getValue(id)) - order.indexOf(b.getValue(id))

const date = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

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
      renderComponent(TextCell, {
        text: row.original.id,
        class: 'whitespace-nowrap text-muted-foreground tabular-nums',
      }),
  },
  {
    accessorKey: 'title',
    header: ({ column }) =>
      renderComponent(SortHeader, { column, label: 'Title' }),
    enableHiding: false,
    cell: ({ row }) =>
      renderComponent(TextCell, {
        text: row.original.title,
        class: 'font-medium',
      }),
  },
  {
    accessorKey: 'status',
    header: ({ column }) =>
      renderComponent(SortHeader, { column, label: 'Status' }),
    filterFn,
    sortingFn: rankSort(statuses),
  },
  {
    accessorKey: 'priority',
    header: ({ column }) =>
      renderComponent(SortHeader, { column, label: 'Priority' }),
    filterFn,
    sortingFn: rankSort(priorities),
    cell: ({ row }) =>
      renderComponent(PriorityCell, { priority: row.original.priority }),
  },
  {
    accessorKey: 'assignee',
    header: ({ column }) =>
      renderComponent(SortHeader, { column, label: 'Assignee' }),
    filterFn,
    cell: ({ row }) =>
      renderComponent(TextCell, {
        text: row.original.assignee,
        class: 'whitespace-nowrap',
      }),
  },
  {
    accessorKey: 'estimate',
    header: ({ column }) =>
      renderComponent(SortHeader, {
        column,
        label: 'Estimate',
        align: 'right',
      }),
    cell: ({ row }) =>
      renderComponent(TextCell, {
        text: String(row.original.estimate),
        class: 'block text-right tabular-nums',
      }),
  },
  {
    accessorKey: 'updated',
    header: ({ column }) =>
      renderComponent(SortHeader, { column, label: 'Updated' }),
    cell: ({ row }) =>
      renderComponent(TextCell, {
        text: date.format(new Date(row.original.updated)),
        class: 'whitespace-nowrap tabular-nums text-muted-foreground',
      }),
  },
  {
    // Filter-only: views use it, the table never shows it
    accessorKey: 'archived',
    filterFn,
    enableHiding: false,
    enableSorting: false,
  },
]

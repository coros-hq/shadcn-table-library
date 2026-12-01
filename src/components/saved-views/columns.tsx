'use client'

import { ArrowDown, ArrowUp } from 'lucide-react'
import type {
  Column,
  ColumnDef,
  FilterFn,
  SortingFn,
} from '@tanstack/react-table'

import { cn } from '#/lib/utils'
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

function SortHeader({
  column,
  label,
  className,
}: {
  column: Column<Issue>
  label: string
  className?: string
}) {
  const sorted = column.getIsSorted()
  return (
    <button
      type="button"
      onClick={column.getToggleSortingHandler()}
      className={cn(
        '-mx-1 inline-flex items-center gap-1 rounded px-1 hover:text-foreground',
        className,
      )}
    >
      {label}
      {sorted === 'asc' && <ArrowUp className="size-3.5" />}
      {sorted === 'desc' && <ArrowDown className="size-3.5" />}
      <span className="sr-only">
        {sorted
          ? `, sorted ${sorted === 'asc' ? 'ascending' : 'descending'}`
          : ''}
      </span>
    </button>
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
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted-foreground tabular-nums">
        {row.original.id}
      </span>
    ),
  },
  {
    accessorKey: 'title',
    header: ({ column }) => <SortHeader column={column} label="Title" />,
    enableHiding: false,
    cell: ({ row }) => (
      <span className="font-medium">{row.original.title}</span>
    ),
  },
  {
    accessorKey: 'status',
    header: ({ column }) => <SortHeader column={column} label="Status" />,
    filterFn,
    sortingFn: rankSort(statuses),
  },
  {
    accessorKey: 'priority',
    header: ({ column }) => <SortHeader column={column} label="Priority" />,
    filterFn,
    sortingFn: rankSort(priorities),
    cell: ({ row }) => (
      <span className="flex items-center gap-1.5 whitespace-nowrap">
        <span
          aria-hidden
          className={cn(
            'size-2 rounded-full',
            priorityDot[row.original.priority],
          )}
        />
        {row.original.priority}
      </span>
    ),
  },
  {
    accessorKey: 'assignee',
    header: ({ column }) => <SortHeader column={column} label="Assignee" />,
    filterFn,
    cell: ({ row }) => (
      <span className="whitespace-nowrap">{row.original.assignee}</span>
    ),
  },
  {
    accessorKey: 'estimate',
    header: ({ column }) => (
      <div className="text-right">
        <SortHeader column={column} label="Estimate" />
      </div>
    ),
    cell: ({ row }) => (
      <div className="text-right tabular-nums">{row.original.estimate}</div>
    ),
  },
  {
    accessorKey: 'updated',
    header: ({ column }) => <SortHeader column={column} label="Updated" />,
    cell: ({ row }) => (
      <span className="whitespace-nowrap tabular-nums text-muted-foreground">
        {date.format(new Date(row.original.updated))}
      </span>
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

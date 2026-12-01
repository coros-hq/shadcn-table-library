import type { ColumnDef, Table } from '@tanstack/react-table'

import { cn } from '#/lib/utils'
import { firstName, personById, priorityLabel, statusLabel } from './data'
import type { Priority, Status, Task } from './data'
import { formatAgo } from './presence'

export interface CollabMeta {
  /** The room clock, in ms */
  now: number
}

const getMeta = (table: Table<Task>) =>
  table.options.meta as unknown as CollabMeta

const statusDot: Record<Status, string> = {
  todo: 'bg-muted-foreground/40',
  'in-progress': 'bg-info',
  'in-review': 'bg-warning',
  blocked: 'bg-destructive',
  done: 'bg-success',
}

export function StatusLabel({ status }: { status: Status }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden
        className={cn('size-2 shrink-0 rounded-full', statusDot[status])}
      />
      {statusLabel(status)}
    </span>
  )
}

export function PriorityLabel({ priority }: { priority: Priority }) {
  return (
    <span
      className={cn(
        priority === 'urgent' && 'font-medium text-destructive',
        priority === 'low' && 'text-muted-foreground',
      )}
    >
      {priorityLabel(priority)}
    </span>
  )
}

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')

export const columns: ColumnDef<Task>[] = [
  {
    accessorKey: 'title',
    header: 'Task',
    cell: ({ row }) => (
      <div className="flex min-w-48 flex-col gap-0.5">
        <span className="font-medium">{row.original.title}</span>
        <span className="font-mono text-xs text-muted-foreground">
          {row.original.id}
        </span>
      </div>
    ),
  },
  {
    accessorKey: 'owner',
    header: 'Owner',
    cell: ({ row }) => (
      <span className="inline-flex items-center gap-2 whitespace-nowrap">
        <span
          aria-hidden
          className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-medium text-muted-foreground"
        >
          {initials(row.original.owner)}
        </span>
        {row.original.owner}
      </span>
    ),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => (
      <span className="whitespace-nowrap">
        <StatusLabel status={row.original.status} />
      </span>
    ),
  },
  {
    accessorKey: 'priority',
    header: 'Priority',
    cell: ({ row }) => <PriorityLabel priority={row.original.priority} />,
  },
  {
    accessorKey: 'estimate',
    header: () => <span className="block text-right">Estimate</span>,
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">
        {row.original.estimate}
        <span className="text-muted-foreground"> pts</span>
      </span>
    ),
  },
  {
    id: 'updated',
    header: 'Last edit',
    cell: ({ row, table }) => {
      const person = personById(row.original.updatedBy)
      const ago = formatAgo(getMeta(table).now - row.original.updatedAt)
      return (
        <span className="inline-flex items-center gap-2 whitespace-nowrap text-muted-foreground">
          <span
            aria-hidden
            className="size-2 shrink-0 rounded-full"
            style={{ backgroundColor: person.color }}
          />
          <span>
            <span className="text-foreground">{firstName(person)}</span>
            {' · '}
            <span className="tabular-nums">{ago}</span>
          </span>
        </span>
      )
    },
  },
]

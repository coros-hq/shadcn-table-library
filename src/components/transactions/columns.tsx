'use client'

import type { ColumnDef } from '@tanstack/react-table'
import { Check, Clock } from 'lucide-react'

import { cn } from '#/lib/utils'
import { money } from './ledger'
import type { LedgerRow } from './ledger'

export type Direction = 'in' | 'out'

const Amount = ({
  cents,
  row,
  credit,
}: {
  cents: number
  row: LedgerRow
  credit?: boolean
}) => (
  <span
    className={cn(
      'block text-right whitespace-nowrap tabular-nums',
      credit && 'text-success',
      row.status === 'pending' && 'text-muted-foreground',
    )}
  >
    {credit ? '+' : ''}
    {money(cents)}
  </span>
)

export const columns: ColumnDef<LedgerRow>[] = [
  {
    // Not shown: sorting by posting order keeps each day's rows together
    id: 'posted',
    accessorFn: (row) => row.seq,
    enableHiding: false,
  },
  {
    // Not shown: what the Money in / Money out filter reads
    id: 'direction',
    accessorFn: (row): Direction => (row.amount < 0 ? 'out' : 'in'),
    filterFn: 'equalsString',
  },
  {
    id: 'description',
    accessorFn: (row) => `${row.description} ${row.category}`,
    header: 'Description',
    cell: ({ row }) => (
      <div className="min-w-0">
        <div className="truncate font-medium">{row.original.description}</div>
        <div className="truncate text-xs text-muted-foreground">
          {row.original.category}
        </div>
      </div>
    ),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) =>
      row.original.status === 'pending' ? (
        <span className="inline-flex items-center gap-1 rounded-md border border-dashed border-warning/60 px-1.5 py-0.5 text-xs text-warning">
          <Clock aria-hidden className="size-3" />
          Pending
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Check aria-hidden className="size-3" />
          Cleared
        </span>
      ),
  },
  {
    id: 'debit',
    header: () => <span className="block text-right">Debit</span>,
    cell: ({ row }) =>
      row.original.amount < 0 ? (
        <Amount cents={-row.original.amount} row={row.original} />
      ) : null,
  },
  {
    id: 'credit',
    header: () => <span className="block text-right">Credit</span>,
    cell: ({ row }) =>
      row.original.amount > 0 ? (
        <Amount cents={row.original.amount} row={row.original} credit />
      ) : null,
  },
  {
    id: 'balance',
    header: () => <span className="block text-right">Balance</span>,
    cell: ({ row }) => {
      const balance = row.original.balance
      return balance === null ? (
        <span
          className="block text-right text-muted-foreground"
          title="Pending: not in the balance until it clears"
        >
          —<span className="sr-only">not in the balance until it clears</span>
        </span>
      ) : (
        <span
          className={cn(
            'block text-right whitespace-nowrap tabular-nums',
            balance < 0 && 'text-destructive',
          )}
        >
          {money(balance)}
        </span>
      )
    },
  },
]

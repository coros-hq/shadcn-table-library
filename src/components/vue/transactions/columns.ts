import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { Check, Clock } from '@lucide/vue'
import { cn } from '@/lib/utils'
import { money } from './ledger'
import type { LedgerRow } from './ledger'

export type Direction = 'in' | 'out'

const amount = (cents: number, row: LedgerRow, credit = false) =>
  h(
    'span',
    {
      class: cn(
        'block text-right whitespace-nowrap tabular-nums',
        credit && 'text-success',
        row.status === 'pending' && 'text-muted-foreground',
      ),
    },
    `${credit ? '+' : ''}${money(cents)}`,
  )

const rightHeader = (label: string) => () =>
  h('span', { class: 'block text-right' }, label)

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
    cell: ({ row }) =>
      h('div', { class: 'min-w-0' }, [
        h('div', { class: 'truncate font-medium' }, row.original.description),
        h(
          'div',
          { class: 'truncate text-xs text-muted-foreground' },
          row.original.category,
        ),
      ]),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) =>
      row.original.status === 'pending'
        ? h(
            'span',
            {
              class:
                'inline-flex items-center gap-1 rounded-md border border-dashed border-warning/60 px-1.5 py-0.5 text-xs text-warning',
            },
            [h(Clock, { 'aria-hidden': 'true', class: 'size-3' }), 'Pending'],
          )
        : h(
            'span',
            {
              class:
                'inline-flex items-center gap-1 text-xs text-muted-foreground',
            },
            [h(Check, { 'aria-hidden': 'true', class: 'size-3' }), 'Cleared'],
          ),
  },
  {
    id: 'debit',
    header: rightHeader('Debit'),
    cell: ({ row }) =>
      row.original.amount < 0
        ? amount(-row.original.amount, row.original)
        : null,
  },
  {
    id: 'credit',
    header: rightHeader('Credit'),
    cell: ({ row }) =>
      row.original.amount > 0
        ? amount(row.original.amount, row.original, true)
        : null,
  },
  {
    id: 'balance',
    header: rightHeader('Balance'),
    cell: ({ row }) => {
      const balance = row.original.balance
      return balance === null
        ? h(
            'span',
            {
              class: 'block text-right text-muted-foreground',
              title: 'Pending: not in the balance until it clears',
            },
            [
              '—',
              h(
                'span',
                { class: 'sr-only' },
                'not in the balance until it clears',
              ),
            ],
          )
        : h(
            'span',
            {
              class: cn(
                'block text-right whitespace-nowrap tabular-nums',
                balance < 0 && 'text-destructive',
              ),
            },
            money(balance),
          )
    },
  },
]

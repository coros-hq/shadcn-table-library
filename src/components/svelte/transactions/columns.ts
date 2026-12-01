import type { ColumnDef } from '@tanstack/table-core'
import { renderComponent } from '$lib/components/ui/data-table/index.js'
import AmountCell from './AmountCell.svelte'
import BalanceCell from './BalanceCell.svelte'
import DescriptionCell from './DescriptionCell.svelte'
import type { LedgerRow } from './ledger'
import RightHeader from './RightHeader.svelte'
import StatusCell from './StatusCell.svelte'

export type Direction = 'in' | 'out'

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
    cell: ({ row }) => renderComponent(DescriptionCell, { row: row.original }),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) =>
      renderComponent(StatusCell, { status: row.original.status }),
  },
  {
    id: 'debit',
    header: () => renderComponent(RightHeader, { label: 'Debit' }),
    cell: ({ row }) =>
      row.original.amount < 0
        ? renderComponent(AmountCell, {
            cents: -row.original.amount,
            row: row.original,
          })
        : null,
  },
  {
    id: 'credit',
    header: () => renderComponent(RightHeader, { label: 'Credit' }),
    cell: ({ row }) =>
      row.original.amount > 0
        ? renderComponent(AmountCell, {
            cents: row.original.amount,
            row: row.original,
            credit: true,
          })
        : null,
  },
  {
    id: 'balance',
    header: () => renderComponent(RightHeader, { label: 'Balance' }),
    cell: ({ row }) =>
      renderComponent(BalanceCell, { balance: row.original.balance }),
  },
]

import type { ColumnDef } from '@tanstack/table-core'
import { renderComponent } from '$lib/components/ui/data-table/index.js'
import type { Lead } from './data'
import LeadCell from './LeadCell.svelte'
import OwnerCell from './OwnerCell.svelte'
import SelectCheckbox from './SelectCheckbox.svelte'
import StatusBadge from './StatusBadge.svelte'
import TextCell from './TextCell.svelte'

const date = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

export const columns: ColumnDef<Lead>[] = [
  {
    id: 'select',
    header: ({ table }) =>
      renderComponent(SelectCheckbox, {
        checked: table.getIsAllPageRowsSelected(),
        indeterminate:
          !table.getIsAllPageRowsSelected() &&
          table.getIsSomePageRowsSelected(),
        onchange: (value) => table.toggleAllPageRowsSelected(value),
        label: 'Select all leads on this page',
      }),
    cell: ({ row }) =>
      renderComponent(SelectCheckbox, {
        checked: row.getIsSelected(),
        onchange: (value) => row.toggleSelected(value),
        label: `Select ${row.original.name}`,
      }),
  },
  {
    accessorKey: 'name',
    header: 'Lead',
    cell: ({ row }) => renderComponent(LeadCell, { lead: row.original }),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) =>
      renderComponent(StatusBadge, { status: row.original.status }),
  },
  {
    accessorKey: 'owner',
    header: 'Owner',
    cell: ({ row }) =>
      renderComponent(OwnerCell, { owner: row.original.owner }),
  },
  { accessorKey: 'source', header: 'Source' },
  {
    accessorKey: 'created',
    header: 'Created',
    cell: ({ row }) =>
      renderComponent(TextCell, {
        text: date.format(new Date(row.original.created)),
        class: 'whitespace-nowrap tabular-nums text-muted-foreground',
      }),
  },
]

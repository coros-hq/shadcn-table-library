import { createRawSnippet } from 'svelte'
import {
  renderComponent,
  renderSnippet,
  type ColumnDef,
} from '@tanstack/svelte-table'
import type { V9Features } from '$lib/table-v9-features'
import AmountCell from './AmountCell.svelte'
import DateCell from './DateCell.svelte'
import DetailsCell from './DetailsCell.svelte'
import ItemCell from './ItemCell.svelte'
import OpenChevron from './OpenChevron.svelte'
import StatusBadge from './StatusBadge.svelte'
import type { OrderStatus, ShipmentStatus, TreeRow } from './data'

export const statusStyle: Record<OrderStatus | ShipmentStatus, string> = {
  Processing: 'bg-warning/10 text-warning',
  Shipped: 'bg-info/10 text-info',
  Delivered: 'bg-success/10 text-success',
  'Label created': 'bg-muted text-muted-foreground',
  'In transit': 'bg-info/10 text-info',
  'Out for delivery': 'bg-info/10 text-info',
}

export const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

export const day = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
})

export const columns: ColumnDef<V9Features, TreeRow>[] = [
  {
    id: 'item',
    header: 'Item',
    cell: ({ row }) =>
      renderComponent(ItemCell, {
        item: row.original,
        depth: row.depth,
        canExpand: row.getCanExpand(),
        expanded: row.getIsExpanded(),
        onToggle: row.getToggleExpandedHandler(),
      }),
  },
  {
    id: 'details',
    header: 'Details',
    cell: ({ row }) => renderComponent(DetailsCell, { item: row.original }),
  },
  {
    id: 'status',
    header: 'Status',
    cell: ({ row }) =>
      renderComponent(StatusBadge, { status: row.original.status }),
  },
  {
    id: 'amount',
    header: () =>
      renderSnippet(
        createRawSnippet(() => ({
          render: () => `<div class="text-right">Amount</div>`,
        })),
      ),
    cell: ({ row }) => renderComponent(AmountCell, { item: row.original }),
  },
  {
    id: 'date',
    header: 'Date',
    cell: ({ row }) => renderComponent(DateCell, { item: row.original }),
  },
  {
    id: 'open',
    header: () =>
      renderSnippet(
        createRawSnippet(() => ({
          render: () => `<span class="sr-only">Details</span>`,
        })),
      ),
    cell: ({ row }) =>
      row.original.kind === 'shipment'
        ? renderComponent(OpenChevron, {})
        : null,
    size: 32,
  },
]

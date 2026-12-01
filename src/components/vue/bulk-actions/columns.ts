import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import { statuses } from './data'
import type { Lead, LeadStatus } from './data'

export const statusStyle: Record<LeadStatus, string> = {
  new: 'border-info/40 text-info',
  contacted: 'border-warning/50 text-warning',
  qualified: 'border-success/40 text-success',
  lost: 'text-muted-foreground',
}

export const statusDot: Record<LeadStatus, string> = {
  new: 'bg-info',
  contacted: 'bg-warning',
  qualified: 'bg-success',
  lost: 'bg-muted-foreground/50',
}

export const statusLabel = (status: LeadStatus) =>
  statuses.find((s) => s.value === status)?.label ?? status

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')

const date = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

export const columns: ColumnDef<Lead>[] = [
  {
    id: 'select',
    header: ({ table }) =>
      h(Checkbox, {
        modelValue: table.getIsAllPageRowsSelected()
          ? true
          : table.getIsSomePageRowsSelected()
            ? 'indeterminate'
            : false,
        'onUpdate:modelValue': (value: boolean | 'indeterminate') =>
          table.toggleAllPageRowsSelected(!!value),
        'aria-label': 'Select all leads on this page',
      }),
    cell: ({ row }) =>
      h(Checkbox, {
        modelValue: row.getIsSelected(),
        'onUpdate:modelValue': (value: boolean | 'indeterminate') =>
          row.toggleSelected(!!value),
        'aria-label': `Select ${row.original.name}`,
      }),
  },
  {
    accessorKey: 'name',
    header: 'Lead',
    cell: ({ row }) =>
      h('div', { class: 'min-w-0' }, [
        h('div', { class: 'truncate font-medium' }, row.original.name),
        h(
          'div',
          { class: 'truncate text-xs text-muted-foreground' },
          row.original.company,
        ),
      ]),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) =>
      h(
        Badge,
        { variant: 'outline', class: statusStyle[row.original.status] },
        () => statusLabel(row.original.status),
      ),
  },
  {
    accessorKey: 'owner',
    header: 'Owner',
    cell: ({ row }) => {
      const owner = row.original.owner
      return h(
        'span',
        {
          class: cn(
            'flex items-center gap-2 whitespace-nowrap',
            !owner && 'text-muted-foreground',
          ),
        },
        [
          h(
            'span',
            {
              'aria-hidden': 'true',
              class: cn(
                'flex size-6 items-center justify-center rounded-full border text-[10px] font-medium',
                owner ? 'bg-muted' : 'border-dashed',
              ),
            },
            owner ? initials(owner) : '',
          ),
          owner ?? 'Unassigned',
        ],
      )
    },
  },
  { accessorKey: 'source', header: 'Source' },
  {
    accessorKey: 'created',
    header: 'Created',
    cell: ({ row }) =>
      h(
        'span',
        { class: 'whitespace-nowrap tabular-nums text-muted-foreground' },
        date.format(new Date(row.original.created)),
      ),
  },
]

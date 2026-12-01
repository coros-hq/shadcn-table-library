import type { ColumnDef, Table } from '@tanstack/table-core'
import { renderComponent } from '$lib/components/ui/data-table/index.js'
import type { Project, ProjectPatch } from './data'
import EditableText from './EditableText.svelte'
import HeaderText from './HeaderText.svelte'
import SaveStatus from './SaveStatus.svelte'
import StatusSelect from './StatusSelect.svelte'
import type { RowSave, UpdateVars } from './use-projects.svelte'

export interface ProjectsMeta {
  update: (id: string, patch: ProjectPatch) => void
  retry: (vars: UpdateVars) => void
  saves: Map<string, RowSave>
}

const getMeta = (table: Table<Project>) =>
  table.options.meta as unknown as ProjectsMeta

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export const columns: ColumnDef<Project>[] = [
  {
    accessorKey: 'name',
    header: 'Project',
    cell: ({ row, table }) =>
      renderComponent(EditableText, {
        value: row.original.name,
        label: `Name of ${row.original.name}`,
        parse: (raw: string) => (raw.trim() ? raw : null),
        onsave: (name: string | number) =>
          getMeta(table).update(row.original.id, { name: String(name) }),
        class: '-ml-3 min-w-44 font-medium',
      }),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row, table }) =>
      renderComponent(StatusSelect, {
        value: row.original.status,
        label: `Status of ${row.original.name}`,
        onchange: (status) =>
          getMeta(table).update(row.original.id, { status }),
      }),
  },
  {
    accessorKey: 'budget',
    header: () =>
      renderComponent(HeaderText, {
        text: 'Budget',
        class: 'block pr-3 text-right',
      }),
    cell: ({ row, table }) =>
      renderComponent(EditableText, {
        value: row.original.budget,
        label: `Budget of ${row.original.name}`,
        format: (value: number) => usd.format(value),
        parse: (raw: string) => {
          const n = Number(raw.replace(/[$,\s]/g, ''))
          return raw.trim() && Number.isInteger(n) && n >= 0 ? n : null
        },
        onsave: (budget: string | number) =>
          getMeta(table).update(row.original.id, { budget: Number(budget) }),
        class: 'ml-auto w-28 text-right tabular-nums',
      }),
  },
  {
    id: 'save',
    header: () =>
      renderComponent(HeaderText, { text: 'Save status', class: 'sr-only' }),
    cell: ({ row, table }) => {
      const meta = getMeta(table)
      return renderComponent(SaveStatus, {
        save: meta.saves.get(row.original.id),
        onretry: meta.retry,
      })
    },
  },
]

import { h } from 'vue'
import type { ColumnDef, Table } from '@tanstack/vue-table'
import type { Project, ProjectPatch } from './data'
import EditableText from './EditableText.vue'
import SaveStatus from './SaveStatus.vue'
import StatusSelect from './StatusSelect.vue'
import type { RowSave, UpdateVars } from './use-projects'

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
      h(EditableText, {
        value: row.original.name,
        label: `Name of ${row.original.name}`,
        parse: (raw: string) => (raw.trim() ? raw : null),
        onSave: (name: string | number) =>
          getMeta(table).update(row.original.id, { name: String(name) }),
        class: '-ml-3 min-w-44 font-medium',
      }),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row, table }) =>
      h(StatusSelect, {
        value: row.original.status,
        label: `Status of ${row.original.name}`,
        onChange: (status) =>
          getMeta(table).update(row.original.id, { status }),
      }),
  },
  {
    accessorKey: 'budget',
    header: () => h('div', { class: 'pr-3 text-right' }, 'Budget'),
    cell: ({ row, table }) =>
      h(EditableText, {
        value: row.original.budget,
        label: `Budget of ${row.original.name}`,
        format: (value: number) => usd.format(value),
        parse: (raw: string) => {
          const n = Number(raw.replace(/[$,\s]/g, ''))
          return raw.trim() && Number.isInteger(n) && n >= 0 ? n : null
        },
        onSave: (budget: string | number) =>
          getMeta(table).update(row.original.id, { budget: Number(budget) }),
        class: 'ml-auto w-28 text-right tabular-nums',
      }),
  },
  {
    id: 'save',
    header: () => h('span', { class: 'sr-only' }, 'Save status'),
    cell: ({ row, table }) => {
      const meta = getMeta(table)
      return h('div', { 'aria-live': 'polite', class: 'w-80 text-sm' }, [
        h(SaveStatus, {
          save: meta.saves.get(row.original.id),
          onRetry: meta.retry,
        }),
      ])
    },
  },
]

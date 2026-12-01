<script setup lang="ts">
import { FlexRender, getCoreRowModel, useVueTable } from '@tanstack/vue-table'
import { cn } from '@/lib/utils'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { columns } from './columns'
import type { DraftMeta, Row } from './types'

const props = defineProps<{
  rows: Row[]
  meta: DraftMeta
  /** Ids of rows that were just saved, highlighted for a moment */
  fresh: Set<string>
}>()

const table = useVueTable({
  get data() {
    return props.rows
  },
  columns,
  // Stable ids keep each input, and the focus in it, across keystrokes
  getRowId: (row) => row.id,
  getCoreRowModel: getCoreRowModel(),
  get meta() {
    return props.meta
  },
})

// Fixed widths, so each draft control fills its column and the saved values
// above it line up with the text inside the control
const widths: Record<string, string> = {
  date: 'w-36',
  category: 'w-40',
  amount: 'w-32',
  actions: 'w-36',
}

// A control's padding plus its border: saved text and headers sit this far
// in, so they start where the text in a draft control does
const inset = 'px-[17px]'

// The left edge says what state a draft row is in
function edge(row: Row) {
  if (row.kind !== 'draft') return null
  if (Object.keys(props.meta.shownErrors(row.id)).length)
    return 'shadow-[inset_3px_0_0_var(--destructive)]'
  if (props.meta.duplicates.has(row.id))
    return 'shadow-[inset_3px_0_0_var(--warning)]'
  return 'shadow-[inset_3px_0_0_var(--info)]'
}
</script>

<template>
  <Table class="min-w-[680px] table-fixed">
    <TableHeader>
      <TableRow
        v-for="group in table.getHeaderGroups()"
        :key="group.id"
        class="hover:bg-transparent"
      >
        <TableHead
          v-for="header in group.headers"
          :key="header.id"
          :class="
            cn(
              widths[header.column.id],
              header.column.id !== 'actions' && inset,
            )
          "
        >
          <FlexRender
            :render="header.column.columnDef.header"
            :props="header.getContext()"
          />
        </TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow
        v-for="row in table.getRowModel().rows"
        :key="row.id"
        :data-kind="row.original.kind"
        :class="
          cn(
            'transition-colors duration-1000',
            row.original.kind === 'draft' &&
              'bg-info/[0.06] hover:bg-info/10',
            fresh.has(row.id) && 'bg-success/10',
          )
        "
      >
        <TableCell
          v-for="(cell, i) in row.getVisibleCells()"
          :key="cell.id"
          :class="
            cn(
              row.original.kind === 'draft'
                ? 'py-1.5 align-top'
                : 'h-11 truncate',
              row.original.kind !== 'draft' &&
                cell.column.id !== 'actions' &&
                inset,
              i === 0 && edge(row.original),
            )
          "
        >
          <FlexRender
            :render="cell.column.columnDef.cell"
            :props="cell.getContext()"
          />
        </TableCell>
      </TableRow>
    </TableBody>
    <TableFooter class="bg-transparent font-normal">
      <TableRow class="hover:bg-transparent">
        <TableCell :colspan="columns.length" class="px-2 py-1.5">
          <slot name="footer" />
        </TableCell>
      </TableRow>
    </TableFooter>
  </Table>
</template>

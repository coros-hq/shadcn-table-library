import type { ReactNode } from 'react'
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'

import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '#/components/ui/table'
import { cn } from '#/lib/utils'
import { columns } from './columns'
import type { DraftMeta, Row } from './columns'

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

export function DraftRowsTable({
  rows,
  meta,
  fresh,
  footer,
}: {
  rows: Row[]
  meta: DraftMeta
  /** Ids of rows that were just saved, highlighted for a moment */
  fresh: Set<string>
  /** The "Add row" line under the last row */
  footer: ReactNode
}) {
  const table = useReactTable({
    data: rows,
    columns,
    // Stable ids keep each input, and the focus in it, across keystrokes
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
    meta,
  })

  return (
    <Table className="min-w-[680px] table-fixed">
      <TableHeader>
        {table.getHeaderGroups().map((group) => (
          <TableRow key={group.id} className="hover:bg-transparent">
            {group.headers.map((header) => (
              <TableHead
                key={header.id}
                className={cn(
                  widths[header.column.id],
                  header.column.id !== 'actions' && inset,
                )}
              >
                {flexRender(
                  header.column.columnDef.header,
                  header.getContext(),
                )}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => {
          const draft = row.original.kind === 'draft'
          // The left edge says what state a draft row is in
          const edge = !draft
            ? null
            : Object.keys(meta.shownErrors(row.id)).length
              ? 'shadow-[inset_3px_0_0_var(--destructive)]'
              : meta.duplicates.has(row.id)
                ? 'shadow-[inset_3px_0_0_var(--warning)]'
                : 'shadow-[inset_3px_0_0_var(--info)]'
          return (
            <TableRow
              key={row.id}
              data-kind={row.original.kind}
              className={cn(
                'transition-colors duration-1000',
                draft && 'bg-info/[0.06] hover:bg-info/10',
                fresh.has(row.id) && 'bg-success/10',
              )}
            >
              {row.getVisibleCells().map((cell, i) => (
                <TableCell
                  key={cell.id}
                  className={cn(
                    draft ? 'py-1.5 align-top' : 'h-11 truncate',
                    !draft && cell.column.id !== 'actions' && inset,
                    i === 0 && edge,
                  )}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          )
        })}
      </TableBody>
      <TableFooter className="bg-transparent font-normal">
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={columns.length} className="px-2 py-1.5">
            {footer}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}

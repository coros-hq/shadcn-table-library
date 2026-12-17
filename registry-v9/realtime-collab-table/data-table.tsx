import { useEffect, useRef } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '#/components/ui/table'
import { cn } from '#/lib/utils'
import { CellEditor } from './cell-editor'
import { columns } from './columns'
import type { CollabMeta } from './columns'
import { fields, firstName, personById } from './data'
import type { Field, Task } from './data'
import { PeerCursors } from './peer-cursors'
import { cellKey, isFresh, sameCell } from './presence'
import type { CellRef, Room } from './presence'

const isField = (id: string): id is Field => fields.includes(id as Field)

export function CollabTable({
  room,
  selected,
  editing,
  onSelect,
  onEdit,
  onCommit,
  onCancel,
}: {
  room: Room
  /** Your selected cell */
  selected: CellRef | null
  /** Whether you are editing it */
  editing: boolean
  onSelect: (cell: CellRef) => void
  /** Asks to edit a cell; the demo refuses while someone else types in it */
  onEdit: (cell: CellRef) => void
  onCommit: (value: Task[Field]) => void
  onCancel: () => void
}) {
  const frame = useRef<HTMLDivElement>(null)
  // Put focus back on the cell after an edit, so the keyboard carries on
  const refocus = useRef(false)

  const table = useReactTable({
    data: room.tasks,
    columns,
    // Rows keep their identity while other people's edits stream in
    getRowId: (task) => task.id,
    getCoreRowModel: getCoreRowModel(),
    meta: { now: room.now } satisfies CollabMeta,
  })

  const rows = table.getRowModel().rows
  // The cell that takes Tab into the grid
  const entry: CellRef = selected ?? {
    rowId: rows[0]?.id ?? '',
    field: fields[0],
  }

  useEffect(() => {
    if (editing) {
      refocus.current = true
      return
    }
    const root = frame.current
    if (!root || !selected) return
    const inside = root.contains(document.activeElement)
    if (!inside && !refocus.current) return
    refocus.current = false
    root
      .querySelector<HTMLElement>(`[data-cell="${cellKey(selected)}"]`)
      ?.focus()
  }, [selected, editing])

  const onKeyDown = (e: KeyboardEvent) => {
    if (editing || !selected) return
    const row = rows.findIndex((r) => r.id === selected.rowId)
    const col = fields.indexOf(selected.field)
    const move = (r: number, c: number) => {
      e.preventDefault()
      const target = rows[Math.min(rows.length - 1, Math.max(0, r))]
      onSelect({
        rowId: target.id,
        field: fields[Math.min(fields.length - 1, Math.max(0, c))],
      })
    }
    switch (e.key) {
      case 'ArrowUp':
        return move(row - 1, col)
      case 'ArrowDown':
        return move(row + 1, col)
      case 'ArrowLeft':
        return move(row, col - 1)
      case 'ArrowRight':
        return move(row, col + 1)
      case 'Home':
        return move(e.ctrlKey ? 0 : row, 0)
      case 'End':
        return move(e.ctrlKey ? rows.length - 1 : row, fields.length - 1)
      case 'Enter':
      case 'F2':
        e.preventDefault()
        return onEdit(selected)
    }
  }

  return (
    <div ref={frame} className="relative overflow-hidden rounded-md border">
      <Table
        role="grid"
        aria-label="Launch plan, shared with 3 people"
        onKeyDown={onKeyDown}
      >
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-transparent">
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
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
          {rows.map((row) => {
            const task = row.original
            const fresh = isFresh(task, room.now)
            const editor = personById(task.updatedBy)
            return (
              <TableRow
                key={row.id}
                data-fresh={fresh || undefined}
                className="transition-colors duration-1000 motion-reduce:transition-none"
                // Someone else just changed this row: it lights up in their color
                style={
                  fresh
                    ? {
                        backgroundColor: `color-mix(in oklch, ${editor.color} 12%, transparent)`,
                      }
                    : undefined
                }
              >
                {row.getVisibleCells().map((cell) => {
                  const field = cell.column.id
                  if (!isField(field)) {
                    return (
                      <TableCell key={cell.id} className="py-2.5">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    )
                  }

                  const ref = { rowId: row.id, field }
                  const mine = sameCell(selected, ref)
                  const here = room.peers.filter((p) => sameCell(p.cell, ref))
                  const typing = here.find((p) => p.typing > 0)
                  const first = here[0] ? personById(here[0].id) : null
                  // Their selection is an inset ring in their color; yours
                  // is an outline that sits inside it when you share a cell
                  const ring: CSSProperties | undefined = first
                    ? {
                        boxShadow: `inset 0 0 0 ${mine ? 4 : 2}px ${first.color}`,
                      }
                    : undefined

                  return (
                    <TableCell
                      key={cell.id}
                      role="gridcell"
                      data-cell={cellKey(ref)}
                      aria-selected={mine}
                      tabIndex={sameCell(entry, ref) ? 0 : -1}
                      onClick={() => onSelect(ref)}
                      onDoubleClick={() => onEdit(ref)}
                      style={ring}
                      className={cn(
                        'relative cursor-default py-2.5',
                        !mine && 'outline-none',
                        mine &&
                          'outline-2 -outline-offset-2 outline-foreground outline-solid',
                        mine && editing && 'py-1.5',
                      )}
                    >
                      {mine && editing ? (
                        <CellEditor
                          task={task}
                          field={field}
                          onCommit={onCommit}
                          onCancel={onCancel}
                        />
                      ) : (
                        <div
                          className={cn(
                            'transition-opacity motion-reduce:transition-none',
                            typing && 'opacity-50',
                          )}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </div>
                      )}
                      {here.length ? (
                        <>
                          <span
                            aria-hidden
                            className="absolute -top-2 left-1 z-10 flex gap-0.5"
                          >
                            {here.map((p) => {
                              const person = personById(p.id)
                              return (
                                <span
                                  key={p.id}
                                  className="rounded-sm px-1 text-[10px] leading-4 font-medium whitespace-nowrap text-white"
                                  style={{ backgroundColor: person.color }}
                                >
                                  {firstName(person)}
                                  {p.typing ? ' is editing…' : null}
                                </span>
                              )
                            })}
                          </span>
                          <span className="sr-only">
                            {` (${here
                              .map(
                                (p) =>
                                  `${personById(p.id).name} ${p.typing ? 'is editing' : 'is here'}`,
                              )
                              .join(', ')})`}
                          </span>
                        </>
                      ) : null}
                    </TableCell>
                  )
                })}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      <PeerCursors container={frame} peers={room.peers} tasks={room.tasks} />
    </div>
  )
}

'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import type {
  ColumnDef,
  RowSelectionState,
  Updater,
} from '@tanstack/react-table'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '#/components/ui/table'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { cn } from '#/lib/utils'
import { statuses } from './data'
import type { Lead, LeadStatus } from './data'
import { statusLabel } from './columns'
import { BulkActionsBar } from './bulk-actions-bar'
import type { Notice } from './bulk-actions-bar'
import {
  applyPatch,
  fetchPage,
  isSelected,
  noSelection,
  plural,
  resolveSelection,
  restore,
  selectAllMatching,
  selectedCount,
  setSelected,
} from './selection'
import type { Query, Selection } from './selection'

const PAGE_SIZE = 10
const UNDO_MS = 6000

const filters: { value: Query['status']; label: string }[] = [
  { value: 'all', label: 'All' },
  ...statuses,
]

interface BulkActionsTableProps {
  columns: ColumnDef<Lead, any>[]
  data: Lead[]
}

export function BulkActionsTable({ columns, data }: BulkActionsTableProps) {
  const [leads, setLeads] = useState(data)
  // Deleted, but kept until the undo window closes
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set())
  const [query, setQuery] = useState<Query>({ status: 'all', search: '' })
  const [pageIndex, setPageIndex] = useState(0)
  const [selection, setSelection] = useState<Selection>(noSelection)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [held, setHeld] = useState(false)
  const commitRef = useRef<(() => void) | null>(null)

  const visible = useMemo(
    () => leads.filter((lead) => !hidden.has(lead.id)),
    [leads, hidden],
  )

  const page = useMemo(() => {
    const first = fetchPage(visible, query, pageIndex, PAGE_SIZE)
    const pageCount = Math.max(1, Math.ceil(first.total / PAGE_SIZE))
    // Deleting the last rows of the last page would leave it empty
    const index = Math.min(pageIndex, pageCount - 1)
    const result =
      index === pageIndex ? first : fetchPage(visible, query, index, PAGE_SIZE)
    return { ...result, index, pageCount }
  }, [visible, query, pageIndex])

  const count = selectedCount(selection, page.total)

  const rowSelection = useMemo<RowSelectionState>(
    () =>
      Object.fromEntries(
        page.rows
          .filter((lead) => isSelected(selection, lead.id))
          .map((lead) => [lead.id, true]),
      ),
    [page.rows, selection],
  )

  // TanStack only knows about this page, so map its answer back onto the selection
  function onRowSelectionChange(updater: Updater<RowSelectionState>) {
    const next = typeof updater === 'function' ? updater(rowSelection) : updater
    setSelection((current) => {
      const updated = page.rows.reduce(
        (acc, lead) => setSelected(acc, lead.id, !!next[lead.id]),
        current,
      )
      return selectedCount(updated, page.total) === 0 ? noSelection : updated
    })
  }

  const table = useReactTable({
    data: page.rows,
    columns,
    getRowId: (row) => row.id,
    state: {
      rowSelection,
      pagination: { pageIndex: page.index, pageSize: PAGE_SIZE },
    },
    onRowSelectionChange,
    manualPagination: true,
    pageCount: page.pageCount,
    getCoreRowModel: getCoreRowModel(),
  })

  const finish = useCallback(() => {
    commitRef.current?.()
    commitRef.current = null
    setNotice(null)
  }, [])

  // The bar can disappear under the pointer, so pointerleave never fires
  useEffect(() => {
    if (!notice && count === 0) setHeld(false)
  }, [notice, count])

  useEffect(() => {
    if (!notice || held) return
    const timer = setTimeout(finish, UNDO_MS)
    return () => clearTimeout(timer)
  }, [notice, held, finish])

  function runAction(
    message: string,
    undo: () => void,
    commit: (() => void) | null = null,
  ) {
    // Only the latest action can be undone, so settle the one before it
    finish()
    commitRef.current = commit
    setSelection(noSelection)
    setNotice({
      message,
      undo: () => {
        undo()
        commitRef.current = null
        setNotice(null)
      },
    })
  }

  function patchSelected(patch: Parameters<typeof applyPatch>[2]) {
    const ids = resolveSelection(visible, query, selection)
    const result = applyPatch(leads, ids, patch)
    setLeads(result.leads)
    return { ids, previous: result.previous }
  }

  function assign(owner: string | null) {
    const { ids, previous } = patchSelected({ owner })
    runAction(
      owner
        ? `Assigned ${plural(ids.size, 'lead')} to ${owner}`
        : `Unassigned ${plural(ids.size, 'lead')}`,
      () => setLeads((current) => restore(current, previous)),
    )
  }

  function changeStatus(status: LeadStatus) {
    const { ids, previous } = patchSelected({ status })
    runAction(
      `Moved ${plural(ids.size, 'lead')} to ${statusLabel(status)}`,
      () => setLeads((current) => restore(current, previous)),
    )
  }

  function deleteSelected() {
    const ids = resolveSelection(visible, query, selection)
    const without = (set: ReadonlySet<string>) =>
      new Set([...set].filter((id) => !ids.has(id)))
    setHidden((current) => new Set([...current, ...ids]))
    runAction(
      `Deleted ${plural(ids.size, 'lead')}`,
      () => setHidden(without),
      () => {
        // This is where the real DELETE request goes
        setLeads((current) => current.filter((lead) => !ids.has(lead.id)))
        setHidden(without)
      },
    )
  }

  function changeQuery(next: Partial<Query>) {
    // A selection belongs to the list it was made in; a new filter starts over
    setQuery((current) => ({ ...current, ...next }))
    setSelection(noSelection)
    setPageIndex(0)
  }

  const from = page.total === 0 ? 0 : page.index * PAGE_SIZE + 1
  const to = Math.min((page.index + 1) * PAGE_SIZE, page.total)

  return (
    <div
      className="space-y-3"
      onKeyDown={(event) => {
        const target = event.target as HTMLElement
        if (
          event.key === 'Escape' &&
          count > 0 &&
          !target.closest('[role="menu"]')
        ) {
          setSelection(noSelection)
        }
      }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-64">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query.search}
            onChange={(event) => changeQuery({ search: event.target.value })}
            placeholder="Search name or company"
            aria-label="Search leads"
            className="h-8 pl-8"
          />
        </div>
        <div
          className="inline-flex rounded-md border bg-background p-0.5"
          role="group"
          aria-label="Filter by status"
        >
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              aria-pressed={query.status === filter.value}
              onClick={() => changeQuery({ status: filter.value })}
              className={cn(
                'rounded-sm px-2.5 py-0.5 text-sm transition-colors',
                query.status === filter.value
                  ? 'bg-muted text-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className={cn(header.column.id === 'select' && 'w-10')}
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
            {table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  No leads match this filter.
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? 'selected' : undefined}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-end gap-2">
        <p className="mr-auto text-sm text-muted-foreground tabular-nums">
          {from.toLocaleString('en-US')}–{to.toLocaleString('en-US')} of{' '}
          {page.total.toLocaleString('en-US')}
        </p>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-8"
          aria-label="Previous page"
          onClick={() => setPageIndex(page.index - 1)}
          disabled={page.index === 0}
        >
          <ChevronLeft className="size-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-8"
          aria-label="Next page"
          onClick={() => setPageIndex(page.index + 1)}
          disabled={page.index >= page.pageCount - 1}
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>

      <BulkActionsBar
        count={count}
        total={page.total}
        allMatching={selection.mode === 'all'}
        notice={notice}
        onHoldChange={setHeld}
        onSelectAllMatching={() => setSelection(selectAllMatching)}
        onClear={() => setSelection(noSelection)}
        onAssign={assign}
        onStatus={changeStatus}
        onDelete={deleteSelected}
      />
    </div>
  )
}

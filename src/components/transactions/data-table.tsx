'use client'

import { useMemo, useState } from 'react'
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import type { Row, SortingState } from '@tanstack/react-table'
import { ArrowDownUp, Search } from 'lucide-react'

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
import { Label } from '#/components/ui/label'
import { Switch } from '#/components/ui/switch'
import { cn } from '#/lib/utils'
import type { Transaction } from './data'
import { columns } from './columns'
import type { Direction } from './columns'
import { buildLedger, dayLabel, money, summarize } from './ledger'
import type { LedgerRow } from './ledger'

const directions: { value: Direction | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'in', label: 'Money in' },
  { value: 'out', label: 'Money out' },
]

// The two helper columns are for sorting and filtering, never shown
const hidden = { posted: false, direction: false }

interface TransactionsTableProps {
  data: Transaction[]
  openingBalance: number
  /** The statement's "today", for the Today and Yesterday labels */
  today: string
}

/** Rows in their current order, split wherever the date changes */
function byDay(rows: Row<LedgerRow>[]) {
  const groups: { date: string; rows: Row<LedgerRow>[] }[] = []
  for (const row of rows) {
    const last = groups.at(-1)
    if (last?.date === row.original.date) last.rows.push(row)
    else groups.push({ date: row.original.date, rows: [row] })
  }
  return groups
}

export function TransactionsTable({
  data,
  openingBalance,
  today,
}: TransactionsTableProps) {
  const [includePending, setIncludePending] = useState(false)
  const [search, setSearch] = useState('')
  const [direction, setDirection] = useState<Direction | 'all'>('all')
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'posted', desc: true },
  ])

  const ledger = useMemo(
    () => buildLedger(data, openingBalance, includePending),
    [data, openingBalance, includePending],
  )
  const summary = useMemo(
    () => summarize(data, openingBalance),
    [data, openingBalance],
  )

  // Memoized: a new array each render counts as a filter change, and TanStack
  // answers a filter change by resetting the page, which renders again
  const columnFilters = useMemo(
    () => (direction === 'all' ? [] : [{ id: 'direction', value: direction }]),
    [direction],
  )

  const table = useReactTable({
    data: ledger.rows,
    columns,
    getRowId: (row) => row.id,
    state: {
      sorting,
      globalFilter: search,
      columnFilters,
      columnVisibility: hidden,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setSearch,
    // Search matches the description and category only
    getColumnCanGlobalFilter: (column) => column.id === 'description',
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  const newestFirst = sorting[0]?.desc ?? true
  const groups = byDay(table.getRowModel().rows)
  const columnCount = table.getVisibleLeafColumns().length

  const stats = [
    { label: 'Opening balance', value: money(summary.opening) },
    {
      label: 'Money in',
      value: `+${money(summary.moneyIn)}`,
      tone: 'text-success',
    },
    { label: 'Money out', value: money(summary.moneyOut) },
    { label: 'Current balance', value: money(summary.current) },
    {
      label: 'Pending',
      value: money(summary.pending),
      tone: 'text-muted-foreground',
    },
    { label: 'Available', value: money(summary.available) },
  ]

  return (
    <div className="space-y-3">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border bg-border sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-background px-3 py-2">
            <dt className="text-xs text-muted-foreground">{stat.label}</dt>
            <dd className={cn('text-sm font-medium tabular-nums', stat.tone)}>
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-60">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search transactions"
            aria-label="Search transactions"
            className="h-8 pl-8"
          />
        </div>
        <div
          className="inline-flex rounded-md border bg-background p-0.5"
          role="group"
          aria-label="Show"
        >
          {directions.map((d) => (
            <button
              key={d.value}
              type="button"
              aria-pressed={direction === d.value}
              onClick={() => setDirection(d.value)}
              className={cn(
                'rounded-sm px-2.5 py-0.5 text-sm transition-colors',
                direction === d.value
                  ? 'bg-muted text-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {d.label}
            </button>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSorting([{ id: 'posted', desc: !newestFirst }])}
        >
          <ArrowDownUp />
          {newestFirst ? 'Newest first' : 'Oldest first'}
        </Button>
        <div className="ml-auto flex items-center gap-2">
          <Switch
            id="include-pending"
            checked={includePending}
            onCheckedChange={setIncludePending}
          />
          <Label htmlFor="include-pending" className="font-normal">
            Count pending in balance
          </Label>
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
                    className={cn(
                      ['debit', 'credit', 'balance'].includes(header.id) &&
                        'w-32',
                      header.id === 'status' && 'w-28',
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
          {groups.length === 0 ? (
            <TableBody>
              <TableRow>
                <TableCell
                  colSpan={columnCount}
                  className="h-24 text-center text-muted-foreground"
                >
                  No transactions match.
                </TableCell>
              </TableRow>
            </TableBody>
          ) : (
            groups.map((group) => {
              const day = ledger.days.get(group.date)!
              return (
                // One tbody per day, headed by a row that labels the group
                <TableBody
                  key={group.date}
                  className="border-b last:border-b-0"
                >
                  <TableRow className="bg-muted/50 hover:bg-muted/50">
                    <TableHead
                      scope="rowgroup"
                      colSpan={2}
                      className="h-8 text-xs font-medium"
                    >
                      {dayLabel(group.date, today)}
                    </TableHead>
                    <TableCell className="py-1 text-right text-xs text-muted-foreground tabular-nums">
                      {day.debits ? money(day.debits) : ''}
                    </TableCell>
                    <TableCell className="py-1 text-right text-xs text-muted-foreground tabular-nums">
                      {day.credits ? `+${money(day.credits)}` : ''}
                    </TableCell>
                    <TableCell className="py-1 text-right text-xs font-medium tabular-nums">
                      <span className="sr-only">End of day balance </span>
                      {money(day.closing)}
                    </TableCell>
                  </TableRow>
                  {group.rows.map((row) => (
                    <TableRow key={row.id} data-status={row.original.status}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={cn(
                            cell.column.id === 'description' &&
                              'max-w-0 w-full',
                          )}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              )
            })
          )}
        </Table>
      </div>
      <p className="text-xs text-muted-foreground">
        Day rows show that day’s debits, credits and closing balance. Pending
        transactions{' '}
        {includePending
          ? 'are counted in the running balance.'
          : 'are listed but left out of the balance until they clear.'}
      </p>
    </div>
  )
}

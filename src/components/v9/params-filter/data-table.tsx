'use client'

import { useMemo } from 'react'
import {
  flexRender,
  useTable,
} from '@tanstack/react-table-v9'
import type { ColumnDef, RowData } from '@tanstack/react-table-v9'
import { X } from 'lucide-react'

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { v9Features } from '#/lib/table-v9-features.ts'
import type { V9Features } from '#/lib/table-v9-features.ts'

interface DataTableProps<TData extends RowData & { role: string }> {
  columns: ColumnDef<V9Features, TData, any>[]
  data: TData[]
  roleOptions: string[]
  search: string
  onSearchChange: (value: string) => void
  role: string
  onRoleChange: (value: string) => void
}

/**
 * Filter state (search/role) is fully controlled by the caller — this
 * component doesn't know or care whether it's backed by nuqs, native
 * URLSearchParams, plain useState, or anything else. See
 * `use-nuqs-filters.ts` and `use-native-filters.ts` for two drop-in ways
 * to supply that state.
 */
export function ParamsDataTable<TData extends RowData & { role: string }>({
  columns,
  data,
  roleOptions,
  search,
  onSearchChange,
  role,
  onRoleChange,
}: DataTableProps<TData>) {
  const filteredData = useMemo(() => {
    return data.filter((row) => {
      const matchesSearch = search
        ? Object.values(row as Record<string, unknown>).some((value) =>
            String(value).toLowerCase().includes(search.toLowerCase()),
          )
        : true
      const matchesRole = role ? row.role === role : true
      return matchesSearch && matchesRole
    })
  }, [data, search, role])

  const table = useTable({
    features: v9Features,
    data: filteredData,
    columns,
  })

  const hasFilters = Boolean(search || role)

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <Input
          type="text"
          placeholder="Search…"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full sm:w-64"
        />
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={role || 'all'}
            onValueChange={(value) => onRoleChange(value === 'all' ? '' : value)}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              {roleOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {hasFilters ? (
            <Button
              variant="link"
              className="underline"
              onClick={() => {
                onSearchChange('')
                onRoleChange('')
              }}
            >
              Clear Filters <X className="h-3 w-3" />
            </Button>
          ) : null}
        </div>
      </div>

      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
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
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

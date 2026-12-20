'use client'

import type { Table } from '@tanstack/react-table'
import { Download, FileSpreadsheet, FileText } from 'lucide-react'

import { Button } from '#/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'

import { exportTable } from './export'
import type { ExportFormat } from './export'

export {
  toCsv,
  toExcelHtml,
  exportData,
  exportTable,
  downloadFile,
  type ExportFormat,
} from './export'

const formatLabel: Record<ExportFormat, string> = {
  csv: 'CSV',
  excel: 'Excel',
}

export function ExportMenu<TData>({
  table,
  formats,
  filename,
}: {
  table: Table<TData>
  formats: ExportFormat[]
  filename: string
}) {
  // One format needs no menu
  if (formats.length === 1) {
    return (
      <Button
        variant="outline"
        size="sm"
        className="h-9"
        onClick={() => exportTable(table, formats[0], filename)}
      >
        <Download className="size-4" />
        Export {formatLabel[formats[0]]}
      </Button>
    )
  }

  const selected = table.getSelectedRowModel().rows.length
  const count = selected || table.getPrePaginationRowModel().rows.length

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-9">
          <Download className="size-4" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
          {count} {selected ? 'selected ' : ''}row{count === 1 ? '' : 's'}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {formats.map((format) => (
          <DropdownMenuItem
            key={format}
            onSelect={() => exportTable(table, format, filename)}
          >
            {format === 'csv' ? <FileText /> : <FileSpreadsheet />}
            {formatLabel[format]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

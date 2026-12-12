'use client'

import { useState } from 'react'
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { Check, Loader2 } from 'lucide-react'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '#/components/ui/table'
import { Button } from '#/components/ui/button'
import { Label } from '#/components/ui/label'
import { Skeleton } from '#/components/ui/skeleton'
import { Switch } from '#/components/ui/switch'
import { cn } from '#/lib/utils'
import type { ProjectsApi } from './api'
import { columns } from './columns'
import type { ProjectsMeta } from './columns'
import { useProjects, useRowSaves, useUpdateProject } from './use-projects'

export function ProjectsTable({ api }: { api: ProjectsApi }) {
  const projects = useProjects(api)
  const update = useUpdateProject(api)
  const saves = useRowSaves()
  const [failing, setFailing] = useState(false)

  const meta: ProjectsMeta = {
    update: (id, patch) => update.mutate({ id, patch }),
    retry: (vars) => update.mutate(vars),
    saves,
  }

  const table = useReactTable({
    data: projects.data ?? [],
    columns,
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
    meta,
  })

  const saving = [...saves.values()].filter((s) => s.state === 'saving').length

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Switch
            id="fail-saves"
            checked={failing}
            onCheckedChange={(next) => {
              setFailing(next)
              api.setFailing(next)
            }}
          />
          <Label htmlFor="fail-saves" className="font-normal">
            Make saves fail
          </Label>
        </div>
        <p
          className="flex items-center gap-1.5 text-sm text-muted-foreground"
          aria-live="polite"
        >
          {saving > 0 ? (
            <>
              <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" />
              Saving {saving} {saving === 1 ? 'change' : 'changes'}…
            </>
          ) : projects.isFetching && !projects.isPending ? (
            <>
              <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" />
              Refreshing from server…
            </>
          ) : projects.isSuccess ? (
            <>
              <Check className="size-3.5" />
              Up to date
            </>
          ) : null}
        </p>
      </div>

      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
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
            {projects.isPending ? (
              Array.from({ length: 5 }, (_row, i) => (
                <TableRow key={i}>
                  {columns.map((_, j) => (
                    <TableCell key={j} className="h-12">
                      {j < 3 && <Skeleton className="h-4 w-24" />}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : projects.isError ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  <span className="text-muted-foreground">
                    Couldn't load projects.
                  </span>{' '}
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    onClick={() => projects.refetch()}
                  >
                    Try again
                  </Button>
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => {
                const save = saves.get(row.id)
                return (
                  <TableRow
                    key={row.id}
                    data-saving={save?.state === 'saving' || undefined}
                    className={cn(
                      save?.state === 'error' &&
                        'bg-destructive/5 hover:bg-destructive/10',
                    )}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="py-1.5">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

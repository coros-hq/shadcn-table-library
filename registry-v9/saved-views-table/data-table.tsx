'use client'

import { useEffect, useId, useMemo, useState } from 'react'
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import type { Updater } from '@tanstack/react-table'
import { Columns3, ListFilter, X } from 'lucide-react'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '#/components/ui/table'
import { Button } from '#/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import { cn } from '#/lib/utils'
import { assignees, priorities, statuses } from './data'
import type { Issue } from './data'
import { columnLabels, columns } from './columns'
import {
  builtInViews,
  countMatching,
  isModified,
  loadCustomViews,
  storeCustomViews,
} from './views'
import type { Density, SavedView, ViewState } from './views'
import { SaveAsViewButton, ViewTabs } from './view-tabs'

const listFilters = [
  { id: 'status', label: 'Status', options: statuses },
  { id: 'priority', label: 'Priority', options: priorities },
  { id: 'assignee', label: 'Assignee', options: assignees },
]

const archivedChoices = [
  { label: 'Hide', value: false },
  { label: 'Only', value: true },
  { label: 'Include', value: undefined },
]

const resolve = <T,>(updater: Updater<T>, current: T): T =>
  typeof updater === 'function' ? (updater as (old: T) => T)(current) : updater

export function SavedViewsTable({ data }: { data: Issue[] }) {
  const panelId = useId()
  const [views, setViews] = useState<SavedView[]>(builtInViews)
  const [activeId, setActiveId] = useState(builtInViews[0].id)
  // Unsaved edits per view, so switching tabs never loses them
  const [drafts, setDrafts] = useState<Record<string, ViewState>>({})

  // Read after mount: localStorage doesn't exist during server rendering
  useEffect(() => {
    setViews([...builtInViews, ...loadCustomViews()])
  }, [])

  const activeView = views.find((view) => view.id === activeId) ?? views[0]
  const state = drafts[activeView.id] ?? activeView.state
  const modified = isModified(activeView, drafts[activeView.id])

  function update(change: Partial<ViewState>) {
    setDrafts((current) => ({
      ...current,
      [activeView.id]: { ...state, ...change },
    }))
  }

  function changeViews(next: SavedView[]) {
    setViews(next)
    storeCustomViews(next)
  }

  function dropDraft(id: string) {
    setDrafts(({ [id]: _, ...rest }) => rest)
  }

  function saveView() {
    changeViews(
      views.map((view) =>
        view.id === activeView.id ? { ...view, state } : view,
      ),
    )
    dropDraft(activeView.id)
  }

  function saveAsView(name: string) {
    const view: SavedView = { id: `view-${Date.now()}`, name, state }
    changeViews([...views, view])
    // The view you started from goes back to how it was saved
    dropDraft(activeView.id)
    setActiveId(view.id)
  }

  function deleteView(id: string) {
    changeViews(views.filter((view) => view.id !== id))
    dropDraft(id)
    setActiveId(builtInViews[0].id)
  }

  const table = useReactTable({
    data,
    columns,
    getRowId: (row) => row.id,
    state: {
      columnFilters: state.columnFilters,
      sorting: state.sorting,
      columnVisibility: { ...state.columnVisibility, archived: false },
    },
    onColumnFiltersChange: (u) =>
      update({ columnFilters: resolve(u, state.columnFilters) }),
    onSortingChange: (u) => update({ sorting: resolve(u, state.sorting) }),
    onColumnVisibilityChange: (u) => {
      const { archived: _, ...visibility } = resolve(u, state.columnVisibility)
      update({ columnVisibility: visibility })
    },
    enableMultiSort: true,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  const modifiedIds = useMemo(
    () =>
      new Set(
        views
          .filter((view) => isModified(view, drafts[view.id]))
          .map((view) => view.id),
      ),
    [views, drafts],
  )

  const counts = useMemo(
    () =>
      new Map(
        views.map((view) => [
          view.id,
          countMatching(data, (drafts[view.id] ?? view.state).columnFilters),
        ]),
      ),
    [views, drafts, data],
  )

  const listValue = (id: string) =>
    (table.getColumn(id)?.getFilterValue() as string[] | undefined) ?? []
  const archived = table.getColumn('archived')?.getFilterValue() as
    boolean | undefined
  const chips = listFilters.filter((f) => listValue(f.id).length > 0)
  const rows = table.getRowModel().rows

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
        <ViewTabs
          views={views}
          activeId={activeView.id}
          modified={modifiedIds}
          counts={counts}
          panelId={panelId}
          onSelect={setActiveId}
          onDelete={deleteView}
        />
        <div className="flex items-center gap-2">
          {modified && (
            <>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => dropDraft(activeView.id)}
              >
                Reset
              </Button>
              {!activeView.builtIn && (
                <Button type="button" size="sm" onClick={saveView}>
                  Save
                </Button>
              )}
            </>
          )}
          <SaveAsViewButton
            takenNames={views.map((view) => view.name)}
            onSave={saveAsView}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" size="sm">
              <ListFilter />
              Filter
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            {listFilters.map((filter) => (
              <DropdownMenuSub key={filter.id}>
                <DropdownMenuSubTrigger>{filter.label}</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  {filter.options.map((option) => {
                    const selected = listValue(filter.id)
                    return (
                      <DropdownMenuCheckboxItem
                        key={option}
                        checked={selected.includes(option)}
                        onSelect={(event) => event.preventDefault()}
                        onCheckedChange={(on) => {
                          const next = on
                            ? [...selected, option]
                            : selected.filter((v) => v !== option)
                          table
                            .getColumn(filter.id)
                            ?.setFilterValue(next.length ? next : undefined)
                        }}
                      >
                        {option}
                      </DropdownMenuCheckboxItem>
                    )
                  })}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              Archived issues
            </DropdownMenuLabel>
            {archivedChoices.map((choice) => (
              <DropdownMenuCheckboxItem
                key={choice.label}
                checked={archived === choice.value}
                onSelect={(event) => event.preventDefault()}
                onCheckedChange={() =>
                  table.getColumn('archived')?.setFilterValue(choice.value)
                }
              >
                {choice.label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {chips.map((filter) => (
          <span
            key={filter.id}
            className="flex h-8 items-center gap-1 rounded-md border pr-1 pl-2.5 text-sm"
          >
            <span className="text-muted-foreground">{filter.label}:</span>
            {listValue(filter.id).join(', ')}
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`Clear ${filter.label} filter`}
              onClick={() =>
                table.getColumn(filter.id)?.setFilterValue(undefined)
              }
            >
              <X />
            </Button>
          </span>
        ))}

        <div className="ml-auto flex items-center gap-2">
          <div
            className="inline-flex rounded-md border bg-background p-0.5"
            role="group"
            aria-label="Density"
          >
            {(['comfortable', 'compact'] as Density[]).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={state.density === value}
                onClick={() => update({ density: value })}
                className={cn(
                  'rounded-sm px-2.5 py-0.5 text-sm transition-colors',
                  state.density === value
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {value === 'compact' ? 'Compact' : 'Comfortable'}
              </button>
            ))}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline" size="sm">
                <Columns3 />
                Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {table
                .getAllLeafColumns()
                .filter((column) => column.getCanHide())
                .map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    checked={column.getIsVisible()}
                    onSelect={(event) => event.preventDefault()}
                    onCheckedChange={(on) => column.toggleVisibility(on)}
                  >
                    {columnLabels[column.id]}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={`view-tab-${activeView.id}`}
        className="overflow-hidden rounded-md border"
      >
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    aria-sort={
                      header.column.getIsSorted() === 'asc'
                        ? 'ascending'
                        : header.column.getIsSorted() === 'desc'
                          ? 'descending'
                          : undefined
                    }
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
            {rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={table.getVisibleLeafColumns().length}
                  className="h-24 text-center text-muted-foreground"
                >
                  No issues in this view.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cn(state.density === 'compact' && 'py-1')}
                    >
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
    </div>
  )
}

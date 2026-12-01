'use client'

import { useRef, useState } from 'react'
import { MoreHorizontal, Plus } from 'lucide-react'

import { Button } from '#/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import { Input } from '#/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '#/components/ui/popover'
import { cn } from '#/lib/utils'
import type { SavedView } from './views'

interface ViewTabsProps {
  views: SavedView[]
  activeId: string
  modified: Set<string>
  counts: Map<string, number>
  panelId: string
  onSelect: (id: string) => void
  onDelete: (id: string) => void
}

export function ViewTabs({
  views,
  activeId,
  modified,
  counts,
  panelId,
  onSelect,
  onDelete,
}: ViewTabsProps) {
  const tabs = useRef<(HTMLButtonElement | null)[]>([])

  // Arrow keys move between tabs, as in any tablist
  function onKeyDown(event: React.KeyboardEvent, index: number) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const next = (index + step + views.length) % views.length
    onSelect(views[next].id)
    tabs.current[next]?.focus()
  }

  return (
    <div className="flex min-w-0 items-center gap-1 overflow-x-auto">
      <div
        role="tablist"
        aria-label="Views"
        className="flex items-center gap-1"
      >
        {views.map((view, i) => {
          const active = view.id === activeId
          return (
            <button
              key={view.id}
              ref={(el) => {
                tabs.current[i] = el
              }}
              type="button"
              role="tab"
              id={`view-tab-${view.id}`}
              aria-selected={active}
              aria-controls={panelId}
              tabIndex={active ? 0 : -1}
              onClick={() => onSelect(view.id)}
              onKeyDown={(event) => onKeyDown(event, i)}
              className={cn(
                'flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-sm whitespace-nowrap transition-colors',
                active
                  ? 'bg-muted text-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {view.name}
              <span className="text-xs text-muted-foreground tabular-nums">
                {counts.get(view.id)}
              </span>
              {modified.has(view.id) && (
                <span
                  className="size-1.5 rounded-full bg-info"
                  title="Unsaved changes"
                >
                  <span className="sr-only">, unsaved changes</span>
                </span>
              )}
            </button>
          )
        })}
      </div>

      {views.find((view) => view.id === activeId && !view.builtIn) && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="View options"
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem
              variant="destructive"
              onSelect={() => onDelete(activeId)}
            >
              Delete view
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  )
}

export function SaveAsViewButton({
  takenNames,
  onSave,
}: {
  takenNames: string[]
  onSave: (name: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return setError('Give the view a name')
    if (takenNames.some((n) => n.toLowerCase() === trimmed.toLowerCase())) {
      return setError('A view with this name exists')
    }
    onSave(trimmed)
    setOpen(false)
    setName('')
    setError(null)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setError(null)
      }}
    >
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          <Plus />
          Save as view
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72">
        <form onSubmit={submit} className="space-y-3" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="view-name" className="text-sm font-medium">
              View name
            </label>
            <Input
              id="view-name"
              value={name}
              autoFocus
              placeholder="e.g. Needs review"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'view-name-error' : undefined}
              onChange={(event) => {
                setName(event.target.value)
                setError(null)
              }}
            />
            {error && (
              <p id="view-name-error" className="text-xs text-destructive">
                {error}
              </p>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Saves the current filters, sort, columns and density.
          </p>
          <div className="flex justify-end">
            <Button type="submit" size="sm">
              Save view
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  )
}

'use client'

import { useEffect, useRef } from 'react'
import { Check, ChevronDown, Trash2, UserRound, X } from 'lucide-react'

import { Button } from '#/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import { cn } from '#/lib/utils'
import { owners, statuses } from './data'
import type { LeadStatus } from './data'
import { statusDot } from './columns'

const focusVisible = (element: Element) => {
  try {
    return element.matches(':focus-visible')
  } catch {
    return false
  }
}

export type Notice = { message: string; undo: () => void }

interface BulkActionsBarProps {
  count: number
  /** Rows matching the current filter, across every page */
  total: number
  allMatching: boolean
  notice: Notice | null
  /** Pauses the undo timer while the pointer or focus is on the bar */
  onHoldChange: (held: boolean) => void
  onSelectAllMatching: () => void
  onClear: () => void
  onAssign: (owner: string | null) => void
  onStatus: (status: LeadStatus) => void
  onDelete: () => void
}

export function BulkActionsBar({
  count,
  total,
  allMatching,
  notice,
  onHoldChange,
  onSelectAllMatching,
  onClear,
  onAssign,
  onStatus,
  onDelete,
}: BulkActionsBarProps) {
  const undoRef = useRef<HTMLButtonElement>(null)
  const visible = count > 0 || notice !== null

  // The button the user pressed is gone once the action runs; Undo takes its place
  useEffect(() => {
    if (notice && count === 0) undoRef.current?.focus()
  }, [notice, count])

  if (!visible) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      <div
        role="toolbar"
        aria-label="Bulk actions"
        onPointerEnter={() => onHoldChange(true)}
        onPointerLeave={() => onHoldChange(false)}
        onFocus={(event) => {
          // Undo is focused for you after a click; only keyboard focus pauses
          if (focusVisible(event.target)) onHoldChange(true)
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            onHoldChange(false)
          }
        }}
        className="pointer-events-auto flex max-w-full flex-wrap items-center gap-1 rounded-lg border bg-popover p-1.5 text-sm text-popover-foreground shadow-md animate-in fade-in slide-in-from-bottom-2 duration-200 motion-reduce:animate-none"
      >
        {count > 0 ? (
          <>
            <span className="flex items-center gap-1 pl-1.5">
              <span className="tabular-nums" aria-live="polite">
                <span className="font-medium">
                  {count.toLocaleString('en-US')}
                </span>{' '}
                <span className="text-muted-foreground">
                  {allMatching ? `of ${total.toLocaleString('en-US')} ` : ''}
                  selected
                </span>
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label="Clear selection"
                onClick={onClear}
              >
                <X />
              </Button>
            </span>

            {!allMatching && count < total && (
              <Button
                type="button"
                variant="link"
                size="sm"
                className="px-1.5"
                onClick={onSelectAllMatching}
              >
                Select all {total.toLocaleString('en-US')} matching
              </Button>
            )}

            <span aria-hidden className="mx-1 h-5 w-px bg-border" />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="ghost" size="sm">
                  <UserRound />
                  Assign
                  <ChevronDown className="text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" side="top">
                {owners.map((owner) => (
                  <DropdownMenuItem
                    key={owner}
                    onSelect={() => onAssign(owner)}
                  >
                    {owner}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => onAssign(null)}>
                  Unassign
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="ghost" size="sm">
                  <Check />
                  Status
                  <ChevronDown className="text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" side="top">
                {statuses.map((status) => (
                  <DropdownMenuItem
                    key={status.value}
                    onSelect={() => onStatus(status.value)}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'size-2 rounded-full',
                        statusDot[status.value],
                      )}
                    />
                    {status.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={onDelete}
            >
              <Trash2 />
              Delete
            </Button>
          </>
        ) : (
          notice && (
            <>
              <span className="px-1.5" role="status">
                {notice.message}
              </span>
              <Button
                ref={undoRef}
                type="button"
                variant="outline"
                size="sm"
                onClick={notice.undo}
              >
                Undo
              </Button>
            </>
          )
        )}
      </div>
    </div>
  )
}

'use client'

import { useState } from 'react'
import type { ColumnDef, Table } from '@tanstack/react-table'
import { AlertCircle, Loader2, RotateCcw } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { cn } from '#/lib/utils'
import { statuses } from './data'
import type { Project, ProjectPatch, ProjectStatus } from './data'
import type { RowSave, UpdateVars } from './use-projects'

export interface ProjectsMeta {
  update: (id: string, patch: ProjectPatch) => void
  retry: (vars: UpdateVars) => void
  saves: Map<string, RowSave>
}

const getMeta = (table: Table<Project>) =>
  table.options.meta as unknown as ProjectsMeta

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

/**
 * A text field that saves on Enter or blur and reverts on Escape. Outside of
 * editing it shows the cached value, so a rollback or refetch shows up in it.
 */
function EditableText({
  value,
  label,
  format = String,
  parse,
  onSave,
  className,
}: {
  value: string | number
  label: string
  format?: (value: any) => string
  parse: (raw: string) => string | number | null
  onSave: (next: string | number) => void
  className?: string
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const [invalid, setInvalid] = useState(false)
  // onMutate awaits cancelQueries, so the cache changes a tick after a save;
  // show the saved value until it does, rather than flashing the old one
  const [sent, setSent] = useState<{
    next: string | number
    from: string | number
  } | null>(null)
  // Once the cache moves (optimistic write, then maybe a rollback), follow it
  if (sent && sent.from !== value) setSent(null)
  const shown = sent && sent.from === value ? sent.next : value

  function commit() {
    if (draft === null) return
    const next = parse(draft)
    if (next === null) {
      setInvalid(true)
      return
    }
    setInvalid(false)
    setDraft(null)
    if (next !== value) {
      setSent({ next, from: value })
      onSave(next)
    }
  }

  return (
    <Input
      value={draft ?? format(shown)}
      aria-label={label}
      aria-invalid={invalid || undefined}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === 'Enter') commit()
        if (event.key === 'Escape') {
          setDraft(null)
          setInvalid(false)
        }
      }}
      className={cn(
        'h-8 border-transparent bg-transparent shadow-none hover:border-input focus-visible:border-ring dark:bg-transparent',
        className,
      )}
    />
  )
}

export function SaveStatus({
  save,
  onRetry,
}: {
  save: RowSave | undefined
  onRetry: (vars: UpdateVars) => void
}) {
  if (!save) return null
  if (save.state === 'saving') {
    return (
      <span className="flex items-center gap-1.5 text-muted-foreground">
        <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" />
        Saving…
      </span>
    )
  }
  return (
    <span className="flex items-center gap-2">
      <span className="flex min-w-0 items-center gap-1.5 text-destructive">
        <AlertCircle className="size-3.5 shrink-0" />
        <span className="truncate" title={save.message}>
          {save.message}
        </span>
      </span>
      <Button
        type="button"
        variant="ghost"
        size="xs"
        onClick={() => onRetry(save.vars)}
      >
        <RotateCcw />
        Retry
      </Button>
    </span>
  )
}

export const columns: ColumnDef<Project>[] = [
  {
    accessorKey: 'name',
    header: 'Project',
    cell: ({ row, table }) => (
      <EditableText
        value={row.original.name}
        label={`Name of ${row.original.name}`}
        parse={(raw) => (raw.trim() ? raw : null)}
        onSave={(name) =>
          getMeta(table).update(row.original.id, { name: String(name) })
        }
        className="-ml-3 min-w-44 font-medium"
      />
    ),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row, table }) => (
      <Select
        value={row.original.status}
        onValueChange={(status) =>
          getMeta(table).update(row.original.id, {
            status: status as ProjectStatus,
          })
        }
      >
        <SelectTrigger
          size="sm"
          aria-label={`Status of ${row.original.name}`}
          className="w-32"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {statuses.map((status) => (
            <SelectItem key={status.value} value={status.value}>
              {status.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    ),
  },
  {
    accessorKey: 'budget',
    header: () => <div className="pr-3 text-right">Budget</div>,
    cell: ({ row, table }) => (
      <EditableText
        value={row.original.budget}
        label={`Budget of ${row.original.name}`}
        format={(value: number) => usd.format(value)}
        parse={(raw) => {
          const n = Number(raw.replace(/[$,\s]/g, ''))
          return raw.trim() && Number.isInteger(n) && n >= 0 ? n : null
        }}
        onSave={(budget) =>
          getMeta(table).update(row.original.id, { budget: Number(budget) })
        }
        className="ml-auto w-28 text-right tabular-nums"
      />
    ),
  },
  {
    id: 'save',
    header: () => <span className="sr-only">Save status</span>,
    cell: ({ row, table }) => {
      const meta = getMeta(table)
      return (
        <div aria-live="polite" className="w-80 text-sm">
          <SaveStatus
            save={meta.saves.get(row.original.id)}
            onRetry={meta.retry}
          />
        </div>
      )
    },
  },
]

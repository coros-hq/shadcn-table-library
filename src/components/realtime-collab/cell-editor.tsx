import { Input } from '#/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { fieldLabels, owners, priorities, statuses } from './data'
import type { Field, Task } from './data'

const options: Partial<Record<Field, { value: string; label: string }[]>> = {
  owner: owners.map((o) => ({ value: o, label: o })),
  status: statuses,
  priority: priorities,
}

/**
 * Your editor for one cell: a text or number input, or a select for fields
 * with fixed options. Enter or picking an option saves, Escape cancels.
 */
export function CellEditor({
  task,
  field,
  onCommit,
  onCancel,
}: {
  task: Task
  field: Field
  onCommit: (value: Task[Field]) => void
  onCancel: () => void
}) {
  const label = `${fieldLabels[field]} for ${task.title}`
  const choices = options[field]

  if (choices) {
    return (
      <Select
        defaultOpen
        value={String(task[field])}
        onValueChange={onCommit}
        onOpenChange={(open) => {
          if (!open) onCancel()
        }}
      >
        <SelectTrigger size="sm" aria-label={label} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {choices.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    )
  }

  const numeric = field === 'estimate'
  const save = (raw: string) => {
    if (numeric) {
      const n = Math.round(Number(raw))
      return Number.isFinite(n) && raw.trim() !== ''
        ? onCommit(Math.min(99, Math.max(0, n)))
        : onCancel()
    }
    const text = raw.trim()
    return text ? onCommit(text) : onCancel()
  }

  return (
    <Input
      autoFocus
      aria-label={label}
      type={numeric ? 'number' : 'text'}
      inputMode={numeric ? 'numeric' : undefined}
      min={numeric ? 0 : undefined}
      max={numeric ? 99 : undefined}
      defaultValue={String(task[field])}
      className={numeric ? 'h-8 w-20 text-right tabular-nums' : 'h-8'}
      onFocus={(e) => e.currentTarget.select()}
      onBlur={(e) => save(e.currentTarget.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') save(e.currentTarget.value)
        if (e.key === 'Escape') onCancel()
      }}
    />
  )
}

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Calendar,
  ChevronRight,
  GripVertical,
  Hash,
  List,
  Plus,
  SquareCheck,
  Trash2,
  Type,
  X,
} from 'lucide-react'
import { useRef, useState } from 'react'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import {
  restrictToParentElement,
  restrictToVerticalAxis,
} from '@dnd-kit/modifiers'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { LucideIcon } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { Checkbox } from '#/components/ui/checkbox'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import {
  MAX_COLUMNS,
  MAX_NAME_LENGTH,
  MAX_OPTIONS,
  addColumn,
  changeColumnType,
  columnTypes,
  removeColumn,
  effectiveAlign,
  renameColumn,
  setColumnAlign,
  alignments,
  reorderColumn,
  ruleKeys,
  setColumnOptions,
  setColumnPin,
  setColumnReadOnly,
  setColumnRules,
} from './schema'
import type {
  Align,
  BuilderState,
  ColumnSpec,
  ColumnType,
  Pin,
  ValidationSpec,
} from './schema'

const typeIcon: Record<ColumnType, LucideIcon> = {
  text: Type,
  number: Hash,
  select: List,
  date: Calendar,
  checkbox: SquareCheck,
}

const alignIcon: Record<Align, LucideIcon> = {
  left: AlignLeft,
  center: AlignCenter,
  right: AlignRight,
}

export function SchemaEditor({
  state,
  onChange,
}: {
  state: BuilderState
  onChange: (state: BuilderState) => void
}) {
  const { columns } = state
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  function onDragEnd({ active, over }: DragEndEvent) {
    if (over && active.id !== over.id) {
      onChange(reorderColumn(state, String(active.id), String(over.id)))
    }
  }

  return (
    <fieldset className="space-y-2">
      <legend className="sr-only">Columns</legend>
      {columns.length === 0 ? (
        <p className="rounded-md border border-dashed px-3 py-6 text-center text-sm text-muted-foreground">
          No columns yet. Add one to start building.
        </p>
      ) : null}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        onDragEnd={onDragEnd}
      >
        <SortableContext
          items={columns.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          <ul className="divide-y overflow-hidden rounded-md border bg-background">
            {columns.map((column, index) => (
              <ColumnRow
                key={column.id}
                column={column}
                index={index}
                state={state}
                onChange={onChange}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="shadow-none"
        disabled={columns.length >= MAX_COLUMNS}
        onClick={() => onChange(addColumn(state))}
      >
        <Plus className="h-4 w-4" />
        New column
      </Button>
    </fieldset>
  )
}

function ColumnRow({
  column,
  index,
  state,
  onChange,
}: {
  column: ColumnSpec
  index: number
  state: BuilderState
  onChange: (state: BuilderState) => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: column.id })
  const Icon = typeIcon[column.type]
  const align = effectiveAlign(column)
  const AlignIcon = alignIcon[align]
  const [open, setOpen] = useState(false)

  // Settings only show for what's switched on, so a plain table stays plain
  const hasOptions = column.type === 'select'
  const editing = state.features.includes('editing')
  const pinning = state.features.includes('pinning')
  const hasSettings = hasOptions || editing || pinning
  const summary = [
    hasOptions && `${column.options?.length ?? 0} options`,
    editing && (column.readOnly ? 'read-only' : 'editable'),
    pinning && column.pin && `pinned ${column.pin}`,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`space-y-1.5 bg-background p-1.5 ${
        isDragging ? 'relative z-10 ring-1 ring-border' : ''
      }`}
    >
      <div className="flex items-center gap-1.5">
        <Button
          ref={setActivatorNodeRef}
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-6 shrink-0 cursor-grab touch-none text-muted-foreground active:cursor-grabbing"
          aria-label={`Drag to reorder ${column.name}`}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </Button>
        <Select
          value={column.type}
          onValueChange={(type) =>
            onChange(changeColumnType(state, column.id, type as ColumnType))
          }
        >
          <SelectTrigger
            size="sm"
            // On phones the type shows as its icon, leaving room for the name
            className="w-auto shrink-0 gap-1.5 px-2 text-sm shadow-none sm:w-36 sm:gap-2 sm:px-2.5"
            aria-label={`Type of ${column.name}`}
          >
            <span className="flex items-center gap-2">
              <Icon className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="max-sm:sr-only">
                <SelectValue />
              </span>
            </span>
          </SelectTrigger>
          <SelectContent>
            {columnTypes.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          value={column.name}
          maxLength={MAX_NAME_LENGTH}
          aria-label={`Name of column ${index + 1}`}
          onChange={(e) =>
            onChange(renameColumn(state, column.id, e.target.value))
          }
          className="h-8 min-w-0 flex-1 shadow-none px-2 text-sm"
        />
        <Select
          value={align}
          onValueChange={(value) =>
            onChange(setColumnAlign(state, column.id, value as Align))
          }
        >
          <SelectTrigger
            size="sm"
            className="w-8 shrink-0 shadow-none justify-center px-0 [&>svg:last-child]:hidden"
            aria-label={`Alignment of ${column.name}`}
            title="Content alignment"
          >
            <SelectValue>
              <AlignIcon className="h-4 w-4" />
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {alignments.map((a) => {
              const ItemIcon = alignIcon[a]
              return (
                <SelectItem key={a} value={a}>
                  <span className="flex items-center gap-2 capitalize">
                    <ItemIcon className="h-4 w-4" />
                    {a}
                  </span>
                </SelectItem>
              )
            })}
          </SelectContent>
        </Select>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0"
          aria-label={`Remove ${column.name}`}
          onClick={() => onChange(removeColumn(state, column.id))}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      {hasSettings ? (
        <div className="pl-6">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="flex h-7 w-full items-center gap-1 rounded-md px-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <ChevronRight
              className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-90' : ''}`}
            />
            {editing || pinning ? 'Settings' : 'Options'}
            <span className="ml-auto truncate pl-2">{summary}</span>
          </button>
          {open ? (
            <div className="space-y-3 pt-1 pb-1.5">
              {hasOptions ? (
                <OptionsList
                  value={column.options ?? []}
                  label={`Options for ${column.name}`}
                  onCommit={(options) =>
                    onChange(setColumnOptions(state, column.id, options))
                  }
                />
              ) : null}
              {editing ? (
                <EditSettings
                  column={column}
                  onReadOnly={(readOnly) =>
                    onChange(setColumnReadOnly(state, column.id, readOnly))
                  }
                  onRules={(patch) =>
                    onChange(setColumnRules(state, column.id, patch))
                  }
                />
              ) : null}
              {pinning ? (
                <div className="flex items-center justify-between gap-2 px-1">
                  <span className="text-xs text-muted-foreground">Pin</span>
                  <div
                    className="inline-flex rounded-md border bg-background p-0.5"
                    role="group"
                    aria-label={`Pin ${column.name}`}
                  >
                    {pinChoices.map((choice) => (
                      <button
                        key={choice.label}
                        type="button"
                        aria-pressed={column.pin === choice.value}
                        onClick={() =>
                          onChange(setColumnPin(state, column.id, choice.value))
                        }
                        className="h-6 rounded px-2.5 text-xs text-muted-foreground aria-pressed:bg-muted aria-pressed:text-foreground"
                      >
                        {choice.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </li>
  )
}

const pinChoices: { value: Pin | undefined; label: string }[] = [
  { value: undefined, label: 'None' },
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
]

const ruleLabels: Record<ColumnType, { min: string; max: string }> = {
  text: { min: 'Min length', max: 'Max length' },
  number: { min: 'Min', max: 'Max' },
  date: { min: '', max: '' },
  select: { min: '', max: '' },
  checkbox: { min: '', max: '' },
}

function EditSettings({
  column,
  onReadOnly,
  onRules,
}: {
  column: ColumnSpec
  onReadOnly: (readOnly: boolean) => void
  onRules: (patch: ValidationSpec) => void
}) {
  const keys = ruleKeys[column.type]
  const rules = column.rules ?? {}
  const id = `col-${column.id}`
  const labels = ruleLabels[column.type]
  const bound = (key: 'min' | 'max') => (
    <div className="space-y-1">
      <Label htmlFor={`${id}-${key}`} className="text-xs font-normal">
        {labels[key]}
      </Label>
      <Input
        id={`${id}-${key}`}
        type="number"
        min={column.type === 'text' ? 0 : undefined}
        step={column.type === 'text' ? 1 : 'any'}
        value={rules[key] ?? ''}
        placeholder="None"
        onChange={(e) =>
          onRules({
            [key]: e.target.value === '' ? undefined : Number(e.target.value),
          })
        }
        className="h-7 px-2 text-sm shadow-none"
      />
    </div>
  )
  const conflict =
    rules.min !== undefined && rules.max !== undefined && rules.min > rules.max

  return (
    <div className="space-y-2 px-1">
      <Label
        htmlFor={`${id}-editable`}
        className="flex cursor-pointer items-center gap-2 text-xs font-normal"
      >
        <Checkbox
          id={`${id}-editable`}
          checked={!column.readOnly}
          onCheckedChange={(value) => onReadOnly(value !== true)}
        />
        Editable
      </Label>
      {!column.readOnly && keys.length ? (
        <div className="space-y-2 rounded-md bg-muted/40 p-2">
          <p className="text-xs text-muted-foreground">Validation</p>
          {keys.includes('min') ? (
            <div className="grid grid-cols-2 gap-2">
              {bound('min')}
              {bound('max')}
            </div>
          ) : null}
          {conflict ? (
            <p className="text-xs text-destructive">
              {labels.min} is above {labels.max.toLowerCase()}, so no value can
              pass.
            </p>
          ) : null}
          {keys.includes('required') ? (
            <Label
              htmlFor={`${id}-required`}
              className="flex cursor-pointer items-center gap-2 text-xs font-normal"
            >
              <Checkbox
                id={`${id}-required`}
                checked={rules.required === true}
                onCheckedChange={(value) =>
                  onRules({ required: value === true })
                }
              />
              Required
            </Label>
          ) : null}
          {keys.includes('integer') ? (
            <Label
              htmlFor={`${id}-integer`}
              className="flex cursor-pointer items-center gap-2 text-xs font-normal"
            >
              <Checkbox
                id={`${id}-integer`}
                checked={rules.integer === true}
                onCheckedChange={(value) =>
                  onRules({ integer: value === true })
                }
              />
              Whole numbers only
            </Label>
          ) : null}
        </div>
      ) : null}
      {!column.readOnly && column.type === 'number' ? (
        <p className="text-xs text-muted-foreground">
          Numbers can't be left empty.
        </p>
      ) : null}
    </div>
  )
}

// Options are edited as a list. Rows are kept in local state so an empty or
// duplicate row being typed isn't dropped by setColumnOptions' cleanup; the
// cleaned list is committed on blur and on add/remove.
interface OptionRow {
  key: string
  text: string
}

function OptionsList({
  value,
  label,
  onCommit,
}: {
  value: string[]
  label: string
  onCommit: (options: string[]) => void
}) {
  // Rows need stable keys to be draggable: the text can be empty or duplicated
  // while it is being typed, so it can't serve as the id.
  const counter = useRef(0)
  const toRows = (list: string[]): OptionRow[] =>
    list.map((text) => ({ key: `opt-${counter.current++}`, text }))
  const [rows, setRows] = useState(() => toRows(value))
  const [prev, setPrev] = useState(value)
  if (prev !== value && prev.join('\u0000') !== value.join('\u0000')) {
    setPrev(value)
    // Only an outside change (undo, type switch) lands here; our own commits
    // already match `rows`
    if (rows.map((r) => r.text).join('\u0000') !== value.join('\u0000')) {
      setRows(toRows(value))
    }
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const update = (next: OptionRow[], commit: boolean) => {
    setRows(next)
    if (commit) onCommit(next.map((r) => r.text))
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return
    const from = rows.findIndex((r) => r.key === active.id)
    const to = rows.findIndex((r) => r.key === over.id)
    if (from >= 0 && to >= 0) update(arrayMove(rows, from, to), true)
  }

  return (
    <div className="w-full space-y-1" role="group" aria-label={label}>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        onDragEnd={onDragEnd}
      >
        <SortableContext
          items={rows.map((r) => r.key)}
          strategy={verticalListSortingStrategy}
        >
          {rows.map((option, i) => (
            <OptionItem
              key={option.key}
              option={option}
              index={i}
              onChange={(text) =>
                update(
                  rows.map((r) => (r.key === option.key ? { ...r, text } : r)),
                  false,
                )
              }
              onBlur={() => onCommit(rows.map((r) => r.text))}
              onRemove={() =>
                update(
                  rows.filter((r) => r.key !== option.key),
                  true,
                )
              }
            />
          ))}
        </SortableContext>
      </DndContext>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 px-2 text-xs"
        disabled={rows.length >= MAX_OPTIONS}
        onClick={() => setRows([...rows, ...toRows([''])])}
      >
        <Plus className="h-4 w-4" />
        Add option
      </Button>
    </div>
  )
}

function OptionItem({
  option,
  index,
  onChange,
  onBlur,
  onRemove,
}: {
  option: OptionRow
  index: number
  onChange: (text: string) => void
  onBlur: () => void
  onRemove: () => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: option.key })

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`flex items-center gap-1 rounded-md bg-background ${
        isDragging ? 'relative z-10 ring-1 ring-border' : ''
      }`}
    >
      <Button
        ref={setActivatorNodeRef}
        type="button"
        variant="ghost"
        size="icon"
        className="h-7 w-5 shrink-0 cursor-grab touch-none text-muted-foreground active:cursor-grabbing"
        aria-label={`Drag to reorder option ${index + 1}`}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-3.5 w-3.5" />
      </Button>
      <Input
        value={option.text}
        aria-label={`Option ${index + 1}`}
        placeholder={`Option ${index + 1}`}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            e.currentTarget.blur()
          }
        }}
        className="h-7 flex-1 shadow-none px-2 text-sm"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-7 w-7 shrink-0"
        aria-label={`Remove option ${index + 1}`}
        onClick={onRemove}
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  )
}

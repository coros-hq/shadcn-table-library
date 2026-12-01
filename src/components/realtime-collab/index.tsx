import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { cn } from '#/lib/utils'
import {
  collaborators,
  fieldLabels,
  firstName,
  formatValue,
  personById,
  you,
} from './data'
import type { Field, Task } from './data'
import { CollabTable } from './data-table'
import {
  TICK,
  advance,
  createRoom,
  edit,
  formatAgo,
  lockedBy,
} from './presence'
import type { CellRef, Room } from './presence'

export function RealtimeCollabDemo() {
  const [room, setRoom] = useState<Room>(createRoom)
  const [selected, setSelected] = useState<CellRef | null>(null)
  const [editing, setEditing] = useState(false)
  const [paused, setPaused] = useState(false)
  const [notice, setNotice] = useState('')

  // The room reads the cell you're editing without restarting its timer
  const held = useRef<CellRef | null>(null)
  held.current = editing ? selected : null

  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => {
      setRoom((r) => advance(r, held.current))
    }, TICK)
    return () => clearInterval(timer)
  }, [paused])

  const select = (cell: CellRef) => {
    setSelected(cell)
    setEditing(false)
    setNotice('')
  }

  const startEdit = (cell: CellRef) => {
    setSelected(cell)
    const peer = lockedBy(room, cell)
    if (peer) {
      setNotice(
        `${personById(peer.id).name} is editing this cell. Try again in a moment.`,
      )
      return
    }
    setNotice('')
    setEditing(true)
  }

  const commit = (value: Task[Field]) => {
    // Blur can follow Enter or Escape; only the first one counts
    if (!held.current) return
    const cell = held.current
    held.current = null
    setEditing(false)
    // Nobody else starts typing in the cell you hold, so this always lands
    setRoom((r) => edit(r, cell, value))
  }

  const cancel = () => {
    held.current = null
    setEditing(false)
  }

  const latest = room.activity.at(0)
  const whereIs = (cell: CellRef) => {
    const task = room.tasks.find((t) => t.id === cell.rowId)
    return `${fieldLabels[cell.field]} · ${task?.title ?? ''}`
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ul aria-label="People in this sheet" className="flex flex-wrap gap-2">
          {[you, ...collaborators].map((person) => {
            const peer = room.peers.find((p) => p.id === person.id)
            const cell = peer ? peer.cell : selected
            return (
              <li
                key={person.id}
                className="flex items-center gap-2 rounded-full border bg-background py-0.5 pr-2.5 pl-0.5 text-xs"
              >
                <span
                  aria-hidden
                  className={cn(
                    'flex size-6 items-center justify-center rounded-full text-[10px] font-medium',
                    person.id === 'you'
                      ? 'bg-foreground text-background'
                      : 'text-white',
                  )}
                  style={
                    person.id === 'you'
                      ? undefined
                      : { backgroundColor: person.color }
                  }
                >
                  {person.initials}
                </span>
                <span className="font-medium">{firstName(person)}</span>
                <span className="hidden max-w-44 truncate text-muted-foreground sm:inline">
                  {peer?.typing
                    ? `editing ${whereIs(peer.cell)}`
                    : cell
                      ? whereIs(cell)
                      : 'viewing'}
                </span>
              </li>
            )
          })}
        </ul>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              aria-hidden
              className={cn(
                'size-2 rounded-full',
                paused ? 'bg-muted-foreground/40' : 'bg-success',
              )}
            />
            {paused ? 'Paused' : 'Live'}
          </span>
          <Button
            variant="outline"
            size="sm"
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? <Play /> : <Pause />}
            {paused ? 'Resume' : 'Pause updates'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setRoom(createRoom())
              setSelected(null)
              setEditing(false)
              setNotice('')
            }}
          >
            Reset demo
          </Button>
        </div>
      </div>

      <CollabTable
        room={room}
        selected={selected}
        editing={editing}
        onSelect={select}
        onEdit={startEdit}
        onCommit={commit}
        onCancel={cancel}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <p>
          {latest ? (
            <>
              <span className="font-medium text-foreground">
                {firstName(personById(latest.by))}
              </span>{' '}
              set {fieldLabels[latest.field].toLowerCase()} to{' '}
              <span className="text-foreground">
                {formatValue(latest.field, latest.value)}
              </span>{' '}
              on {room.tasks.find((t) => t.id === latest.rowId)?.title} ·{' '}
              <span className="tabular-nums">
                {formatAgo(room.now - latest.at)}
              </span>
            </>
          ) : (
            'Click a cell, or use the arrow keys. Enter or double-click edits it.'
          )}
        </p>
        <p role="status" className="font-medium text-foreground">
          {notice}
        </p>
      </div>
    </div>
  )
}

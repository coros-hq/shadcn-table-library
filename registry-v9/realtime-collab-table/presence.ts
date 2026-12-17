import {
  collaborators,
  fields,
  owners,
  priorities,
  seedTasks,
  statuses,
} from './data'
import type { Field, Task } from './data'

// A tiny stand-in for a realtime room (Liveblocks, Yjs, a websocket…), so the
// table has other people to show. Every function takes the room and returns a
// new one; nothing is mutated. In a real app the server sends these updates
// and the table only renders them.

export interface CellRef {
  rowId: string
  field: Field
}

export interface Peer {
  id: string
  /** The cell they have selected */
  cell: CellRef
  /** Where their pointer sits inside that cell, as fractions of its size */
  pointer: { x: number; y: number }
  /** Ticks left before their edit lands; 0 when they aren't typing */
  typing: number
  /** The value they are typing */
  draft?: Task[Field]
}

export interface Activity {
  by: string
  rowId: string
  field: Field
  value: Task[Field]
  at: number
}

export interface Room {
  /** Room clock in ms. Starts at 0 on the server and the client alike. */
  now: number
  step: number
  tasks: Task[]
  peers: Peer[]
  /** Newest first */
  activity: Activity[]
}

/** How often the room sends an update */
export const TICK = 700

/** How long a row stays highlighted after someone else edits it */
export const FRESH_MS = 1_400

export const sameCell = (a: CellRef | null | undefined, b: CellRef | null) =>
  !!a && !!b && a.rowId === b.rowId && a.field === b.field

export const cellKey = (cell: CellRef) => `${cell.rowId}:${cell.field}`

export function createRoom(): Room {
  return {
    now: 0,
    step: 0,
    tasks: seedTasks(),
    activity: [],
    peers: [
      {
        id: collaborators[0].id,
        cell: { rowId: 'T-101', field: 'status' },
        pointer: { x: 0.6, y: 0.55 },
        typing: 0,
      },
      {
        id: collaborators[1].id,
        cell: { rowId: 'T-102', field: 'priority' },
        pointer: { x: 0.35, y: 0.4 },
        typing: 0,
      },
      {
        id: collaborators[2].id,
        cell: { rowId: 'T-107', field: 'title' },
        pointer: { x: 0.7, y: 0.6 },
        typing: 0,
      },
    ],
  }
}

/** mulberry32: a seeded random, so every run of the demo plays the same */
function random(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const pick = <T>(items: readonly T[], rand: () => number) =>
  items[Math.floor(rand() * items.length)]

/** The peer typing in a cell, if anyone is: that cell is locked for others */
export const lockedBy = (room: Room, cell: CellRef | null) =>
  room.peers.find((p) => p.typing > 0 && sameCell(p.cell, cell))

/** A plausible new value for a peer to type into a cell */
export function nextValue(
  task: Task,
  field: Field,
  rand: () => number,
): Task[Field] {
  const other = <T>(options: readonly T[], current: T) =>
    pick(
      options.filter((o) => o !== current),
      rand,
    )
  switch (field) {
    case 'status':
      return other(
        statuses.map((s) => s.value),
        task.status,
      )
    case 'priority':
      return other(
        priorities.map((p) => p.value),
        task.priority,
      )
    case 'owner':
      return other(owners, task.owner)
    case 'estimate':
      return other([1, 2, 3, 5, 8, 13], task.estimate)
    case 'title':
      return task.title
  }
}

function setField(
  tasks: Task[],
  cell: CellRef,
  value: Task[Field],
  by: string,
  now: number,
) {
  return tasks.map((t) =>
    t.id === cell.rowId
      ? { ...t, [cell.field]: value, updatedAt: now, updatedBy: by }
      : t,
  )
}

/**
 * One update from the room, `TICK` ms after the last. `held` is the cell you
 * are editing: nobody else starts typing in it or moves onto it.
 */
export function advance(room: Room, held: CellRef | null = null): Room {
  const now = room.now + TICK
  const step = room.step + 1
  const rand = random(step * 2654435761)
  let tasks = room.tasks
  let activity = room.activity
  const peers: Peer[] = []

  // Cells taken by you or by someone already typing this tick
  const taken = (cell: CellRef, self: string) =>
    sameCell(held, cell) ||
    [...peers, ...room.peers.slice(peers.length + 1)].some(
      (p) => p.id !== self && p.typing > 0 && sameCell(p.cell, cell),
    )

  for (const peer of room.peers) {
    // Their edit lands when they finish typing
    if (peer.typing > 0) {
      const typing = peer.typing - 1
      if (typing === 0 && peer.draft !== undefined) {
        tasks = setField(tasks, peer.cell, peer.draft, peer.id, now)
        activity = [
          { by: peer.id, ...peer.cell, value: peer.draft, at: now },
          ...activity,
        ].slice(0, 5)
        peers.push({ ...peer, typing: 0, draft: undefined })
      } else {
        peers.push({ ...peer, typing })
      }
      continue
    }

    const roll = rand()
    const task = tasks.find((t) => t.id === peer.cell.rowId)
    // Titles are only read in the demo, never retyped
    if (
      roll < 0.25 &&
      task &&
      peer.cell.field !== 'title' &&
      !taken(peer.cell, peer.id)
    ) {
      peers.push({
        ...peer,
        typing: 1 + Math.floor(rand() * 2),
        draft: nextValue(task, peer.cell.field, rand),
      })
    } else if (roll < 0.7) {
      // Move to another cell nobody is typing in
      let cell = peer.cell
      for (let i = 0; i < 6; i++) {
        const next = {
          rowId: pick(tasks, rand).id,
          field: pick(fields, rand),
        }
        if (!sameCell(next, peer.cell) && !taken(next, peer.id)) {
          cell = next
          break
        }
      }
      peers.push({
        ...peer,
        cell,
        pointer: { x: 0.2 + rand() * 0.6, y: 0.3 + rand() * 0.4 },
      })
    } else {
      // Idle: the pointer drifts a little inside the same cell
      peers.push({
        ...peer,
        pointer: {
          x: Math.min(
            0.9,
            Math.max(0.1, peer.pointer.x + (rand() - 0.5) * 0.3),
          ),
          y: Math.min(
            0.8,
            Math.max(0.2, peer.pointer.y + (rand() - 0.5) * 0.3),
          ),
        },
      })
    }
  }

  return { now, step, tasks, peers, activity }
}

/**
 * Your edit. Refused (the room comes back unchanged) while someone else is
 * typing in that cell, or when nothing changes.
 */
export function edit(room: Room, cell: CellRef, value: Task[Field]): Room {
  const task = room.tasks.find((t) => t.id === cell.rowId)
  if (!task || task[cell.field] === value || lockedBy(room, cell)) return room
  return {
    ...room,
    tasks: setField(room.tasks, cell, value, 'you', room.now),
    activity: [
      { by: 'you', ...cell, value, at: room.now },
      ...room.activity,
    ].slice(0, 5),
  }
}

/** Someone else changed the row moments ago */
export const isFresh = (task: Task, now: number) =>
  task.updatedBy !== 'you' && now - task.updatedAt < FRESH_MS

export function formatAgo(ms: number) {
  const s = Math.floor(ms / 1000)
  if (s < 5) return 'just now'
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  return `${Math.floor(m / 60)}h ago`
}

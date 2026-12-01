import { describe, expect, it } from 'vitest'
import {
  FRESH_MS,
  TICK,
  advance,
  createRoom,
  edit,
  formatAgo,
  isFresh,
  lockedBy,
  sameCell,
} from '#/components/realtime-collab/presence'
import type { CellRef, Room } from '#/components/realtime-collab/presence'

function run(room: Room, ticks: number, held: CellRef | null = null) {
  let next = room
  for (let i = 0; i < ticks; i++) next = advance(next, held)
  return next
}

describe('advance', () => {
  it('plays the same way every time, so server and client agree', () => {
    expect(run(createRoom(), 40)).toEqual(run(createRoom(), 40))
  })

  it('moves the clock one tick per update', () => {
    expect(run(createRoom(), 5).now).toBe(5 * TICK)
  })

  it('lands other people’s edits and records who made them', () => {
    const room = run(createRoom(), 60)
    expect(room.activity.length).toBeGreaterThan(0)
    for (const change of room.activity.filter((a) => a.by !== 'you')) {
      const task = room.tasks.find((t) => t.id === change.rowId)!
      expect(task.updatedAt).toBeGreaterThanOrEqual(change.at)
    }
    const latest = room.activity[0]
    const task = room.tasks.find((t) => t.id === latest.rowId)!
    expect(task.updatedBy).toBe(latest.by)
    expect(task[latest.field]).toEqual(latest.value)
  })

  it('never has two people typing in the same cell', () => {
    let room = createRoom()
    for (let i = 0; i < 300; i++) {
      room = advance(room)
      const typing = room.peers.filter((p) => p.typing > 0)
      for (const p of typing) {
        expect(typing.filter((q) => sameCell(q.cell, p.cell))).toHaveLength(1)
      }
    }
  })

  it('keeps everyone out of the cell you are editing', () => {
    const held = { rowId: 'T-101', field: 'status' } as const
    let room = createRoom()
    for (let i = 0; i < 300; i++) {
      room = advance(room, held)
      expect(lockedBy(room, held)).toBeUndefined()
    }
    // Maya starts on that cell; she leaves it rather than typing in it
    expect(room.tasks.find((t) => t.id === 'T-101')!.status).toBe(
      createRoom().tasks[0].status,
    )
  })
})

describe('edit', () => {
  it('saves your change with you as the editor', () => {
    const room = edit(createRoom(), { rowId: 'T-103', field: 'estimate' }, 5)
    expect(room.tasks.find((t) => t.id === 'T-103')).toMatchObject({
      estimate: 5,
      updatedBy: 'you',
      updatedAt: 0,
    })
    expect(room.activity[0]).toMatchObject({ by: 'you', value: 5 })
  })

  it('is refused while someone else types in the cell', () => {
    let room = createRoom()
    while (!room.peers.some((p) => p.typing > 0)) room = advance(room)
    const peer = room.peers.find((p) => p.typing > 0)!
    expect(lockedBy(room, peer.cell)?.id).toBe(peer.id)
    expect(edit(room, peer.cell, 'done')).toBe(room)
  })

  it('changes nothing when the value is the same', () => {
    const room = createRoom()
    expect(edit(room, { rowId: 'T-101', field: 'priority' }, 'high')).toBe(room)
  })
})

describe('highlights', () => {
  it('lights up rows other people just changed, then lets them fade', () => {
    const task = createRoom().tasks[0]
    const theirs = { ...task, updatedBy: 'maya', updatedAt: 1_000 }
    expect(isFresh(theirs, 1_000)).toBe(true)
    expect(isFresh(theirs, 1_000 + FRESH_MS)).toBe(false)
    expect(isFresh({ ...theirs, updatedBy: 'you' }, 1_000)).toBe(false)
  })

  it('formats how long ago a row changed', () => {
    expect(formatAgo(2_000)).toBe('just now')
    expect(formatAgo(42_000)).toBe('42s ago')
    expect(formatAgo(600_000)).toBe('10m ago')
    expect(formatAgo(3_600_000)).toBe('1h ago')
  })
})

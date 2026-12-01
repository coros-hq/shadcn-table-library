import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

import { cn } from '#/lib/utils'
import { firstName, personById } from './data'
import type { Task } from './data'
import type { Peer } from './presence'
import { cellKey } from './presence'

type Points = Record<string, { x: number; y: number }>

/**
 * Other people's pointers, drawn over the table. Each one is placed inside the
 * cell its owner has selected, so it lands on the right cell at any width and
 * scroll position. Decorative: who is where is also written in the cells.
 */
export function PeerCursors({
  container,
  peers,
  tasks,
}: {
  container: RefObject<HTMLElement | null>
  peers: Peer[]
  /** Your edits can resize cells, so they re-measure too */
  tasks: Task[]
}) {
  const [points, setPoints] = useState<Points>({})
  // Glide between cells only once the first position is known
  const [placed, setPlaced] = useState(false)
  // Re-measure when the layout changes without the peers changing
  const [layout, setLayout] = useState(0)

  useEffect(() => {
    const root = container.current
    if (!root) return
    const bump = () => setLayout((n) => n + 1)
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(bump)
    observer?.observe(root)
    // The table scrolls sideways inside the frame on narrow screens
    root.addEventListener('scroll', bump, true)
    return () => {
      observer?.disconnect()
      root.removeEventListener('scroll', bump, true)
    }
  }, [container])

  useEffect(() => {
    const root = container.current
    if (!root) return
    const frame = root.getBoundingClientRect()
    const next: Points = {}
    for (const peer of peers) {
      const cell = root.querySelector<HTMLElement>(
        `[data-cell="${cellKey(peer.cell)}"]`,
      )
      if (!cell) continue
      const box = cell.getBoundingClientRect()
      next[peer.id] = {
        x: box.left - frame.left + box.width * peer.pointer.x,
        y: box.top - frame.top + box.height * peer.pointer.y,
      }
    }
    setPoints(next)
    const id = requestAnimationFrame(() => setPlaced(true))
    return () => cancelAnimationFrame(id)
  }, [container, peers, tasks, layout])

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {peers.map((peer) => {
        const point = points[peer.id] as Points[string] | undefined
        if (!point) return null
        const person = personById(peer.id)
        return (
          <div
            key={peer.id}
            data-cursor={peer.id}
            className={cn(
              'absolute top-0 left-0 z-10',
              placed &&
                'transition-transform duration-300 ease-out motion-reduce:transition-none',
            )}
            style={{ transform: `translate(${point.x}px, ${point.y}px)` }}
          >
            <svg
              viewBox="0 0 16 16"
              className="size-4 drop-shadow-sm"
              style={{ color: person.color }}
            >
              <path
                d="M1.5 1.5 14 6.6 8.3 8.3 6.6 14z"
                fill="currentColor"
                stroke="white"
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
            </svg>
            <span
              className="absolute top-3.5 left-3 rounded-full px-1.5 py-0.5 text-[11px] leading-none font-medium whitespace-nowrap text-white"
              style={{ backgroundColor: person.color }}
            >
              {firstName(person)}
            </span>
          </div>
        )
      })}
    </div>
  )
}

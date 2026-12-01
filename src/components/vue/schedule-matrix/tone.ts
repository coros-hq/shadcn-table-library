import type { Assignment, ShiftId } from './data'
import { shifts } from './data'

/** Each shift's color, shared by the cells, the legend and the footer */
export const shiftTone: Record<ShiftId, string> = {
  early: 'bg-info/10 text-info dark:bg-info/20',
  late: 'bg-warning/10 text-warning dark:bg-warning/20',
  night:
    'bg-tag/10 text-tag dark:bg-tag/25',
  leave:
    'bg-[repeating-linear-gradient(135deg,var(--muted)_0_4px,transparent_4px_8px)] text-muted-foreground',
}

/** What the cell's popover offers: every shift, then Off */
export const options: { value: Assignment; label: string; time: string }[] = [
  ...shifts.map((s) => ({ value: s.id, label: s.label, time: s.time })),
  { value: null, label: 'Off', time: 'Not working' },
]

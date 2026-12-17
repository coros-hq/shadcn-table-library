export type Status = 'todo' | 'in-progress' | 'in-review' | 'blocked' | 'done'
export type Priority = 'low' | 'medium' | 'high' | 'urgent'

export interface Task {
  id: string
  title: string
  owner: string
  status: Status
  priority: Priority
  /** Story points */
  estimate: number
  /** Room clock time of the last edit, in ms */
  updatedAt: number
  /** Id of the person who made it */
  updatedBy: string
}

/** The columns people can select and edit */
export type Field = 'title' | 'owner' | 'status' | 'priority' | 'estimate'

export const fields: Field[] = [
  'title',
  'owner',
  'status',
  'priority',
  'estimate',
]

export const fieldLabels: Record<Field, string> = {
  title: 'Task',
  owner: 'Owner',
  status: 'Status',
  priority: 'Priority',
  estimate: 'Estimate',
}

export interface Person {
  id: string
  name: string
  initials: string
  /**
   * Each person keeps one color for their cursor, selection and edits. A real
   * app assigns it when they join the room. Dark enough for white text in
   * both themes.
   */
  color: string
}

export const you: Person = {
  id: 'you',
  name: 'You',
  initials: 'YO',
  color: 'var(--foreground)',
}

/** The other people in the room */
export const collaborators: Person[] = [
  {
    id: 'maya',
    name: 'Maya Chen',
    initials: 'MC',
    color: 'oklch(0.55 0.2 300)',
  },
  {
    id: 'theo',
    name: 'Theo Laurent',
    initials: 'TL',
    color: 'oklch(0.56 0.19 15)',
  },
  {
    id: 'ines',
    name: 'Ines Okafor',
    initials: 'IO',
    color: 'oklch(0.53 0.11 185)',
  },
]

export const people: Person[] = [you, ...collaborators]

export const personById = (id: string) => people.find((p) => p.id === id) ?? you

export const firstName = (person: Person) => person.name.split(' ')[0]

export const owners = [
  'Maya Chen',
  'Theo Laurent',
  'Ines Okafor',
  'Sam Rivera',
  'Jo Park',
]

export const statuses: { value: Status; label: string }[] = [
  { value: 'todo', label: 'To do' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'in-review', label: 'In review' },
  { value: 'blocked', label: 'Blocked' },
  { value: 'done', label: 'Done' },
]

export const priorities: { value: Priority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
]

export const statusLabel = (s: Status) =>
  statuses.find((o) => o.value === s)!.label
export const priorityLabel = (p: Priority) =>
  priorities.find((o) => o.value === p)!.label

/** A cell's value as text, for labels and the activity line */
export function formatValue(field: Field, value: Task[Field]) {
  if (field === 'status') return statusLabel(value as Status)
  if (field === 'priority') return priorityLabel(value as Priority)
  if (field === 'estimate') return `${value} pts`
  return String(value)
}

/**
 * The shared sheet when the demo opens, at room clock time 0. Earlier edits
 * have negative times.
 */
export function seedTasks(): Task[] {
  return [
    {
      id: 'T-101',
      title: 'Ship billing settings page',
      owner: 'Maya Chen',
      status: 'in-progress',
      priority: 'high',
      estimate: 5,
      updatedAt: -42_000,
      updatedBy: 'maya',
    },
    {
      id: 'T-102',
      title: 'Migrate auth to passkeys',
      owner: 'Theo Laurent',
      status: 'in-review',
      priority: 'urgent',
      estimate: 8,
      updatedAt: -180_000,
      updatedBy: 'theo',
    },
    {
      id: 'T-103',
      title: 'Write release notes',
      owner: 'Ines Okafor',
      status: 'todo',
      priority: 'medium',
      estimate: 2,
      updatedAt: -600_000,
      updatedBy: 'ines',
    },
    {
      id: 'T-104',
      title: 'Fix CSV export encoding',
      owner: 'Sam Rivera',
      status: 'blocked',
      priority: 'high',
      estimate: 3,
      updatedAt: -95_000,
      updatedBy: 'theo',
    },
    {
      id: 'T-105',
      title: 'Onboarding checklist copy',
      owner: 'Jo Park',
      status: 'done',
      priority: 'low',
      estimate: 1,
      updatedAt: -3_600_000,
      updatedBy: 'you',
    },
    {
      id: 'T-106',
      title: 'Rate-limit public API',
      owner: 'Theo Laurent',
      status: 'todo',
      priority: 'high',
      estimate: 5,
      updatedAt: -1_200_000,
      updatedBy: 'maya',
    },
    {
      id: 'T-107',
      title: 'Dashboard empty states',
      owner: 'Ines Okafor',
      status: 'in-progress',
      priority: 'medium',
      estimate: 3,
      updatedAt: -20_000,
      updatedBy: 'ines',
    },
  ]
}

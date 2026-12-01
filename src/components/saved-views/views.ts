import type {
  ColumnFiltersState,
  SortingState,
  VisibilityState,
} from '@tanstack/react-table'
import { ME } from './data'
import type { Issue } from './data'

export type Density = 'comfortable' | 'compact'

/**
 * Everything a view remembers. The first three are TanStack Table's own state
 * slices, unchanged, so a view is plain JSON and goes straight back into
 * useReactTable.
 */
export type ViewState = {
  columnFilters: ColumnFiltersState
  sorting: SortingState
  columnVisibility: VisibilityState
  density: Density
}

export type SavedView = {
  id: string
  name: string
  state: ViewState
  /** Built-in views ship with the app and can't be overwritten or deleted */
  builtIn?: boolean
}

const notArchived = { id: 'archived', value: false }

export const builtInViews: SavedView[] = [
  {
    id: 'all',
    name: 'All issues',
    builtIn: true,
    state: {
      columnFilters: [notArchived],
      sorting: [{ id: 'updated', desc: true }],
      columnVisibility: {},
      density: 'comfortable',
    },
  },
  {
    id: 'my-open',
    name: 'My open',
    builtIn: true,
    state: {
      columnFilters: [
        notArchived,
        { id: 'assignee', value: [ME] },
        { id: 'status', value: ['Todo', 'In progress', 'In review'] },
      ],
      sorting: [{ id: 'priority', desc: false }],
      columnVisibility: { assignee: false },
      density: 'comfortable',
    },
  },
  {
    id: 'high-priority',
    name: 'High priority',
    builtIn: true,
    state: {
      columnFilters: [
        notArchived,
        { id: 'priority', value: ['Urgent', 'High'] },
      ],
      sorting: [
        { id: 'priority', desc: false },
        { id: 'updated', desc: true },
      ],
      columnVisibility: { estimate: false },
      density: 'compact',
    },
  },
  {
    id: 'archived',
    name: 'Archived',
    builtIn: true,
    state: {
      columnFilters: [{ id: 'archived', value: true }],
      sorting: [{ id: 'updated', desc: true }],
      columnVisibility: { priority: false, estimate: false },
      density: 'compact',
    },
  },
]

/**
 * One filter test, shared by the table's filterFn and the tab counts.
 * Arrays mean "any of these"; anything else must match exactly.
 */
export function matchesFilter(value: unknown, filter: unknown) {
  if (Array.isArray(filter))
    return filter.length === 0 || filter.includes(value)
  return value === filter
}

export function countMatching(rows: Issue[], filters: ColumnFiltersState) {
  return rows.filter((row) =>
    filters.every((f) => matchesFilter(row[f.id as keyof Issue], f.value)),
  ).length
}

/**
 * A stable string for a view's state, so "has this view changed?" is a
 * string compare. Filter order, value order and columns left visible don't
 * count as changes.
 */
export function fingerprint(state: ViewState) {
  return JSON.stringify({
    filters: [...state.columnFilters]
      .filter((f) => !Array.isArray(f.value) || f.value.length > 0)
      .map((f) => [
        f.id,
        Array.isArray(f.value) ? [...f.value].sort() : f.value,
      ])
      .sort(),
    sorting: state.sorting.map((s) => [s.id, s.desc]),
    hidden: Object.keys(state.columnVisibility)
      .filter((id) => state.columnVisibility[id] === false)
      .sort(),
    density: state.density,
  })
}

export const isModified = (view: SavedView, draft: ViewState | undefined) =>
  draft !== undefined && fingerprint(draft) !== fingerprint(view.state)

const STORAGE_KEY = 'shad-table:saved-views'

/** Custom views live in localStorage here; in a real app, save them per user */
export function loadCustomViews(): SavedView[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function storeCustomViews(views: SavedView[]) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(views.filter((view) => !view.builtIn)),
    )
  } catch {
    // Private mode or a full quota: the views still work for this visit
  }
}

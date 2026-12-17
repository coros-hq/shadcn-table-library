import type { Lead, LeadStatus } from './data'

/** What the list is filtered by. In a real app this is the API query. */
export type Query = { status: LeadStatus | 'all'; search: string }

/**
 * Either a list of picked ids, or "everything matching the query except
 * these". The second form is what lets "Select all 1,240 matching" work
 * when only one page of rows has been loaded.
 */
export type Selection =
  | { mode: 'ids'; ids: ReadonlySet<string> }
  | { mode: 'all'; except: ReadonlySet<string> }

export const noSelection: Selection = { mode: 'ids', ids: new Set() }

export const selectAllMatching: Selection = { mode: 'all', except: new Set() }

export function matches(lead: Lead, query: Query) {
  if (query.status !== 'all' && lead.status !== query.status) return false
  const term = query.search.trim().toLowerCase()
  return (
    !term ||
    lead.name.toLowerCase().includes(term) ||
    lead.company.toLowerCase().includes(term)
  )
}

/** Stands in for the server: one page of matching rows, plus the total */
export function fetchPage(
  leads: Lead[],
  query: Query,
  pageIndex: number,
  pageSize: number,
) {
  const matching = leads.filter((lead) => matches(lead, query))
  return {
    rows: matching.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize),
    total: matching.length,
  }
}

export function isSelected(selection: Selection, id: string) {
  return selection.mode === 'ids'
    ? selection.ids.has(id)
    : !selection.except.has(id)
}

export function selectedCount(selection: Selection, total: number) {
  return selection.mode === 'ids'
    ? selection.ids.size
    : total - selection.except.size
}

export function setSelected(
  selection: Selection,
  id: string,
  selected: boolean,
): Selection {
  const toggle = (set: ReadonlySet<string>, add: boolean) => {
    const next = new Set(set)
    if (add) next.add(id)
    else next.delete(id)
    return next
  }
  return selection.mode === 'ids'
    ? { mode: 'ids', ids: toggle(selection.ids, selected) }
    : { mode: 'all', except: toggle(selection.except, !selected) }
}

/**
 * The ids an action applies to. On a real backend you would send the query
 * and the exceptions instead, and let the server resolve them.
 */
export function resolveSelection(
  leads: Lead[],
  query: Query,
  selection: Selection,
): Set<string> {
  return new Set(
    leads
      .filter((lead) =>
        selection.mode === 'ids'
          ? selection.ids.has(lead.id)
          : matches(lead, query) && !selection.except.has(lead.id),
      )
      .map((lead) => lead.id),
  )
}

export type Patch = Partial<Pick<Lead, 'status' | 'owner'>>

/** Applies a patch and returns what it replaced, so it can be undone */
export function applyPatch(leads: Lead[], ids: Set<string>, patch: Patch) {
  const previous = new Map<string, Patch>()
  const next = leads.map((lead) => {
    if (!ids.has(lead.id)) return lead
    previous.set(lead.id, { status: lead.status, owner: lead.owner })
    return { ...lead, ...patch }
  })
  return { leads: next, previous }
}

export function restore(leads: Lead[], previous: Map<string, Patch>) {
  return leads.map((lead) => {
    const before = previous.get(lead.id)
    return before ? { ...lead, ...before } : lead
  })
}

export const plural = (count: number, word: string) =>
  `${count.toLocaleString('en-US')} ${word}${count === 1 ? '' : 's'}`

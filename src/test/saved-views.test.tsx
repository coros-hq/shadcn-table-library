import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { ME, issues } from '#/components/saved-views/data'
import {
  builtInViews,
  countMatching,
  fingerprint,
  loadCustomViews,
} from '#/components/saved-views/views'
import { SavedViewsDemo } from '#/components/saved-views'

const view = (id: string) => builtInViews.find((v) => v.id === id)!

describe('views', () => {
  it('counts rows the way the table filters them', () => {
    expect(countMatching(issues, view('archived').state.columnFilters)).toBe(4)
    const mine = issues.filter(
      (i) =>
        !i.archived &&
        i.assignee === ME &&
        ['Todo', 'In progress', 'In review'].includes(i.status),
    )
    expect(countMatching(issues, view('my-open').state.columnFilters)).toBe(
      mine.length,
    )
  })

  it('ignores order and empty filters when comparing states', () => {
    const base = view('my-open').state
    const reordered = {
      ...base,
      columnFilters: [...base.columnFilters]
        .reverse()
        .concat({ id: 'priority', value: [] }),
      columnVisibility: { ...base.columnVisibility, status: true },
    }
    expect(fingerprint(reordered)).toBe(fingerprint(base))
    expect(fingerprint({ ...base, density: 'compact' })).not.toBe(
      fingerprint(base),
    )
  })
})

describe('SavedViewsDemo', () => {
  beforeEach(() => localStorage.clear())

  const tab = (name: RegExp) => screen.getByRole('tab', { name })
  const rowCount = () =>
    within(screen.getByRole('tabpanel')).getAllByRole('row').length - 1

  it("switches views, applying each one's filters, columns and density", () => {
    render(<SavedViewsDemo />)
    expect(rowCount()).toBe(20)
    fireEvent.click(tab(/^Archived/))
    expect(rowCount()).toBe(4)
    expect(screen.queryByRole('columnheader', { name: /Priority/ })).toBeNull()
    fireEvent.click(tab(/^My open/))
    expect(screen.queryByRole('columnheader', { name: /Assignee/ })).toBeNull()
  })

  it('marks a changed view, keeps the change across tabs, and resets it', () => {
    render(<SavedViewsDemo />)
    fireEvent.click(screen.getByRole('button', { name: 'Compact' }))
    expect(tab(/^All issues/).textContent).toContain('unsaved changes')
    fireEvent.click(tab(/^Archived/))
    fireEvent.click(tab(/^All issues/))
    expect(
      screen
        .getByRole('button', { name: 'Compact' })
        .getAttribute('aria-pressed'),
    ).toBe('true')
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(tab(/^All issues/).textContent).not.toContain('unsaved changes')
  })

  it('saves the current state as a new view that survives a reload', () => {
    const { unmount } = render(<SavedViewsDemo />)
    fireEvent.click(tab(/^High priority/))
    fireEvent.click(screen.getByRole('button', { name: /Status/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Save as view' }))
    fireEvent.change(screen.getByLabelText('View name'), {
      target: { value: 'Urgent by status' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save view' }))

    expect(tab(/^Urgent by status/).getAttribute('aria-selected')).toBe('true')
    expect(tab(/^High priority/).textContent).not.toContain('unsaved changes')
    expect(loadCustomViews().map((v) => v.name)).toEqual(['Urgent by status'])

    unmount()
    render(<SavedViewsDemo />)
    expect(tab(/^Urgent by status/)).toBeTruthy()
  })

  it('refuses a duplicate view name', () => {
    render(<SavedViewsDemo />)
    fireEvent.click(screen.getByRole('button', { name: 'Save as view' }))
    fireEvent.change(screen.getByLabelText('View name'), {
      target: { value: 'my open' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save view' }))
    expect(screen.getByText('A view with this name exists')).toBeTruthy()
  })
})

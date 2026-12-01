import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TOTAL_LEADS, generateLeads } from '#/components/bulk-actions/data'
import {
  applyPatch,
  fetchPage,
  isSelected,
  noSelection,
  resolveSelection,
  restore,
  selectAllMatching,
  selectedCount,
  setSelected,
} from '#/components/bulk-actions/selection'
import type { Query } from '#/components/bulk-actions/selection'
import { BulkActionsDemo } from '#/components/bulk-actions'

const leads = generateLeads()

describe('data', () => {
  it('generates the same 1,240 leads every time', () => {
    expect(leads).toHaveLength(TOTAL_LEADS)
    expect(generateLeads()).toEqual(leads)
    expect(new Set(leads.map((l) => l.id)).size).toBe(TOTAL_LEADS)
  })
})

describe('selection', () => {
  it('counts ids, or the matching total minus exceptions', () => {
    let s = setSelected(noSelection, 'a', true)
    s = setSelected(s, 'b', true)
    expect(selectedCount(s, 100)).toBe(2)

    let everything = setSelected(selectAllMatching, 'a', false)
    expect(selectedCount(everything, 100)).toBe(99)
    expect(isSelected(everything, 'a')).toBe(false)
    expect(isSelected(everything, 'z')).toBe(true)
    everything = setSelected(everything, 'a', true)
    expect(selectedCount(everything, 100)).toBe(100)
  })

  it('resolves "all matching" against the query, not the loaded page', () => {
    const query: Query = { status: 'new', search: '' }
    const { rows, total } = fetchPage(leads, query, 0, 10)
    expect(rows).toHaveLength(10)
    const except = setSelected(selectAllMatching, rows[0].id, false)
    const ids = resolveSelection(leads, query, except)
    expect(ids.size).toBe(total - 1)
    expect(ids.has(rows[0].id)).toBe(false)
    expect(
      [...ids].every((id) => leads.find((l) => l.id === id)!.status === 'new'),
    ).toBe(true)
  })

  it('undoes a patch exactly', () => {
    const ids = new Set(leads.slice(0, 5).map((l) => l.id))
    const { leads: next, previous } = applyPatch(leads, ids, {
      owner: null,
      status: 'lost',
    })
    expect(
      next.slice(0, 5).every((l) => l.owner === null && l.status === 'lost'),
    ).toBe(true)
    expect(restore(next, previous)).toEqual(leads)
  })
})

describe('BulkActionsDemo', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  const total = () => screen.getByText(/^1–10 of/).textContent

  it('selects all matching, deletes them, and undoes it', () => {
    render(<BulkActionsDemo />)
    expect(screen.queryByRole('toolbar')).toBeNull()

    fireEvent.click(screen.getByLabelText('Select all leads on this page'))
    const bar = screen.getByRole('toolbar', { name: 'Bulk actions' })
    expect(bar.textContent).toContain('10 selected')

    fireEvent.click(within(bar).getByText('Select all 1,240 matching'))
    expect(bar.textContent).toContain('1,240 of 1,240 selected')

    fireEvent.click(screen.getByLabelText(`Select ${leads[0].name}`))
    expect(bar.textContent).toContain('1,239 of 1,240 selected')

    fireEvent.click(within(bar).getByText('Delete'))
    expect(screen.getByText('Deleted 1,239 leads')).toBeTruthy()
    expect(screen.getByText(/^1–1 of 1$/)).toBeTruthy()

    fireEvent.click(screen.getByText('Undo'))
    expect(total()).toBe('1–10 of 1,240')
    expect(screen.queryByRole('toolbar')).toBeNull()
  })

  it('commits the delete when the undo window closes', () => {
    render(<BulkActionsDemo />)
    fireEvent.click(screen.getByLabelText(`Select ${leads[0].name}`))
    fireEvent.click(screen.getByText('Delete'))
    act(() => vi.advanceTimersByTime(6000))
    expect(screen.queryByText('Undo')).toBeNull()
    expect(total()).toBe('1–10 of 1,239')
  })

  it('clears the selection when the filter changes or on Escape', () => {
    render(<BulkActionsDemo />)
    fireEvent.click(screen.getByLabelText(`Select ${leads[0].name}`))
    expect(screen.getByRole('toolbar')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'New' }))
    expect(screen.queryByRole('toolbar')).toBeNull()

    fireEvent.click(screen.getByLabelText('Select all leads on this page'))
    fireEvent.keyDown(screen.getByLabelText('Search leads'), { key: 'Escape' })
    expect(screen.queryByRole('toolbar')).toBeNull()
  })
})

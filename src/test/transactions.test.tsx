import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  OPENING_BALANCE,
  STATEMENT_DATE,
  transactions,
} from '#/components/transactions/data'
import {
  buildLedger,
  dayLabel,
  money,
  summarize,
} from '#/components/transactions/ledger'
import { TransactionsDemo } from '#/components/transactions'

const total = (list: typeof transactions) =>
  list.reduce((sum, t) => sum + t.amount, 0)
const cleared = transactions.filter((t) => t.status === 'cleared')

describe('ledger', () => {
  it('carries a running balance over cleared transactions only', () => {
    const { rows, days } = buildLedger(transactions, OPENING_BALANCE, false)
    const last = rows.filter((r) => r.balance !== null).at(-1)!
    expect(last.balance).toBe(OPENING_BALANCE + total(cleared))
    expect(
      rows
        .filter((r) => r.status === 'pending')
        .every((r) => r.balance === null),
    ).toBe(true)
    // A day with only pending rows closes at the previous day's balance
    expect(days.get('2026-11-30')!.closing).toBe(
      days.get('2026-11-29')!.closing,
    )
  })

  it('counts pending transactions when asked', () => {
    const { rows, days } = buildLedger(transactions, OPENING_BALANCE, true)
    expect(rows.at(-1)!.balance).toBe(OPENING_BALANCE + total(transactions))
    const day = days.get('2026-11-30')!
    expect(day.credits).toBe(4_500)
    expect(day.debits).toBe(6_105 + 25_000)
  })

  it('takes only pending debits off the available balance', () => {
    const s = summarize(transactions, OPENING_BALANCE)
    expect(s.current).toBe(OPENING_BALANCE + total(cleared))
    expect(s.available).toBe(s.current - 590 - 6_472 - 6_105 - 25_000)
    expect(s.moneyIn - s.moneyOut).toBe(total(cleared))
  })

  it('labels days relative to the statement date', () => {
    expect(dayLabel('2026-11-30', STATEMENT_DATE)).toBe('Today · Mon, Nov 30')
    expect(dayLabel('2026-11-29', STATEMENT_DATE)).toBe(
      'Yesterday · Sun, Nov 29',
    )
    expect(dayLabel('2026-11-25', STATEMENT_DATE)).toBe('Wed, Nov 25')
    expect(money(-123456)).toBe('-$1,234.56')
  })
})

describe('TransactionsDemo', () => {
  const dayHeaders = () =>
    screen.getAllByRole('rowheader').map((h) => h.textContent)

  it('groups rows by day, newest first, and flips the order', () => {
    render(<TransactionsDemo />)
    expect(dayHeaders()[0]).toBe('Today · Mon, Nov 30')
    expect(dayHeaders()).toHaveLength(14)
    fireEvent.click(screen.getByRole('button', { name: 'Newest first' }))
    expect(dayHeaders()[0]).toBe('Tue, Nov 17')
  })

  it('keeps balances when filtering, and counts pending on request', () => {
    render(<TransactionsDemo />)
    const row = () => screen.getByText('Apple iCloud').closest('tr')!
    const before = row().textContent
    fireEvent.click(screen.getByRole('button', { name: 'Money out' }))
    expect(row().textContent).toBe(before)
    expect(screen.queryByText('Interest Paid')).toBeNull()

    const hotel = () =>
      screen.getByText('Hotel deposit · The Marlow').closest('tr')!
    expect(within(hotel()).getByText(/not in the balance/)).toBeTruthy()
    fireEvent.click(
      screen.getByRole('switch', { name: 'Count pending in balance' }),
    )
    expect(within(hotel()).queryByText(/not in the balance/)).toBeNull()
  })

  it('searches description and category', () => {
    render(<TransactionsDemo />)
    fireEvent.change(screen.getByLabelText('Search transactions'), {
      target: { value: 'groceries' },
    })
    expect(dayHeaders()).toHaveLength(4)
    fireEvent.change(screen.getByLabelText('Search transactions'), {
      target: { value: 'zzz' },
    })
    expect(screen.getByText('No transactions match.')).toBeTruthy()
  })
})

import type { Transaction } from './data'

export type LedgerRow = Transaction & {
  /** Position in posting order, oldest first. Sorting by it keeps a day's order */
  seq: number
  /** Balance after this transaction, or null while it doesn't count yet */
  balance: number | null
}

export type DayTotals = {
  /** Money in and out that day, counting only what moves the balance */
  credits: number
  debits: number
  /** Balance at the end of the day */
  closing: number
}

/** Pending transactions count toward the balance only when you say so */
export const counts = (t: Transaction, includePending: boolean) =>
  t.status === 'cleared' || includePending

/**
 * Walks the statement oldest first, carrying the balance from row to row.
 * This runs on every transaction before any filter, so searching or showing
 * only money out never changes a balance: a balance belongs to the account,
 * not to the view.
 */
export function buildLedger(
  transactions: Transaction[],
  opening: number,
  includePending: boolean,
) {
  const ordered = transactions
    .map((t, i) => ({ t, i }))
    .sort((a, b) => a.t.date.localeCompare(b.t.date) || a.i - b.i)

  let balance = opening
  const rows: LedgerRow[] = []
  const days = new Map<string, DayTotals>()

  ordered.forEach(({ t }, seq) => {
    const day = days.get(t.date) ?? { credits: 0, debits: 0, closing: balance }
    if (counts(t, includePending)) {
      balance += t.amount
      if (t.amount > 0) day.credits += t.amount
      else day.debits -= t.amount
    }
    day.closing = balance
    days.set(t.date, day)
    rows.push({
      ...t,
      seq,
      balance: counts(t, includePending) ? balance : null,
    })
  })

  return { rows, days }
}

export function summarize(transactions: Transaction[], opening: number) {
  const cleared = transactions.filter((t) => t.status === 'cleared')
  const pending = transactions.filter((t) => t.status === 'pending')
  const sum = (list: Transaction[]) => list.reduce((s, t) => s + t.amount, 0)
  const current = opening + sum(cleared)
  return {
    opening,
    moneyIn: sum(cleared.filter((t) => t.amount > 0)),
    moneyOut: -sum(cleared.filter((t) => t.amount < 0)),
    current,
    pending: sum(pending),
    // Banks hold pending debits right away but release pending credits only
    // when they clear, so only the debits come off what you can spend
    available: current + sum(pending.filter((t) => t.amount < 0)),
  }
}

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

/** Cents to "$1,234.56" */
export const money = (cents: number) => usd.format(cents / 100)

const weekday = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

const DAY = 86_400_000

/** "Today · Mon, Nov 30", "Yesterday · …" or "Wed, Nov 25" */
export function dayLabel(date: string, today: string) {
  const diff = (Date.parse(today) - Date.parse(date)) / DAY
  const day = weekday.format(new Date(date))
  if (diff === 0) return `Today · ${day}`
  if (diff === 1) return `Yesterday · ${day}`
  return day
}

export type TransactionStatus = 'pending' | 'cleared'

export type Transaction = {
  id: string
  /** YYYY-MM-DD, the day the bank dates it */
  date: string
  description: string
  category: string
  /** Cents. Negative is money out (debit), positive is money in (credit) */
  amount: number
  status: TransactionStatus
}

/** The statement's "today", fixed so server and client render the same labels */
export const STATEMENT_DATE = '2026-11-30'

/** Balance before the first transaction below, in cents */
export const OPENING_BALANCE = 1_284_250

// In posting order: within a day, earlier entries posted first
const entries: [string, string, string, number, TransactionStatus?][] = [
  ['2026-11-17', 'Northwind Payroll', 'Income', 412_500],
  ['2026-11-17', 'Rent, 14 Alder St', 'Housing', -185_000],
  ['2026-11-17', 'City Water & Power', 'Utilities', -9_412],
  ['2026-11-18', 'Corner Market', 'Groceries', -6_381],
  ['2026-11-18', 'Spotify', 'Subscriptions', -1_199],
  ['2026-11-19', 'Shell Station 0442', 'Transport', -5_820],
  ['2026-11-19', 'Transfer from Savings', 'Transfer', 50_000],
  ['2026-11-20', 'Blue Bottle Coffee', 'Dining', -675],
  ['2026-11-20', 'Amazon Marketplace', 'Shopping', -4_299],
  ['2026-11-20', 'Refund · Amazon Marketplace', 'Shopping', 1_850],
  ['2026-11-21', 'Metro Transit Pass', 'Transport', -12_700],
  ['2026-11-22', 'Trader Joe’s', 'Groceries', -8_914],
  ['2026-11-22', 'Venmo · M. Chen', 'Transfer', 3_200],
  ['2026-11-23', 'Lucia’s Trattoria', 'Dining', -7_340],
  ['2026-11-24', 'Comcast Internet', 'Utilities', -7_999],
  ['2026-11-24', 'Freelance · Globex invoice #118', 'Income', 120_000],
  ['2026-11-25', 'CVS Pharmacy', 'Health', -2_318],
  ['2026-11-25', 'ATM Withdrawal', 'Cash', -10_000],
  ['2026-11-25', 'ATM Fee', 'Fees', -350],
  ['2026-11-26', 'Whole Foods', 'Groceries', -11_206],
  ['2026-11-26', 'Netflix', 'Subscriptions', -1_549],
  ['2026-11-27', 'Delta Air Lines', 'Travel', -38_640],
  ['2026-11-27', 'Interest Paid', 'Income', 214],
  ['2026-11-28', 'Corner Market', 'Groceries', -2_745],
  ['2026-11-28', 'Uber', 'Transport', -2_312],
  ['2026-11-29', 'Apple iCloud', 'Subscriptions', -299],
  ['2026-11-29', 'Blue Bottle Coffee', 'Dining', -590, 'pending'],
  ['2026-11-29', 'Target', 'Shopping', -6_472, 'pending'],
  ['2026-11-30', 'Venmo · J. Weber', 'Transfer', 4_500, 'pending'],
  ['2026-11-30', 'Shell Station 0442', 'Transport', -6_105, 'pending'],
  ['2026-11-30', 'Hotel deposit · The Marlow', 'Travel', -25_000, 'pending'],
]

export const transactions: Transaction[] = entries.map(
  ([date, description, category, amount, status], i) => ({
    id: `txn_${String(i + 1).padStart(3, '0')}`,
    date,
    description,
    category,
    amount,
    status: status ?? 'cleared',
  }),
)

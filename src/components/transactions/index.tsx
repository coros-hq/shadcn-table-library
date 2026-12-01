import { OPENING_BALANCE, STATEMENT_DATE, transactions } from './data'
import { TransactionsTable } from './data-table'

export function TransactionsDemo() {
  return (
    <TransactionsTable
      data={transactions}
      openingBalance={OPENING_BALANCE}
      today={STATEMENT_DATE}
    />
  )
}

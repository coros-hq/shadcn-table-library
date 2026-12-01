import { ComponentPreview } from '#/components/docs/component-preview.tsx'
import { DocsLayout } from '#/components/docs/docs-layout.tsx'
import { CodeBlock } from '#/components/docs/code-block.tsx'
import { InstallCommand } from '#/components/docs/copy-install-command.tsx'
import dataSource from './data.ts?raw'
import ledgerSource from './ledger.ts?raw'
import columnsSource from './columns.tsx?raw'
import dataTableSource from './data-table.tsx?raw'
import indexSource from './index.tsx?raw'
import { TransactionsDemo } from './index'
import vueTransactionsDemoVueSource from '#/components/vue/transactions/TransactionsDemo.vue?raw'
import vueTransactionsTableVueSource from '#/components/vue/transactions/TransactionsTable.vue?raw'
import vueLedgerTsSource from '#/components/vue/transactions/ledger.ts?raw'
import vueColumnsTsSource from '#/components/vue/transactions/columns.ts?raw'
import vueDataTsSource from '#/components/vue/transactions/data.ts?raw'
import svelteTransactionsDemoSvelteSource from '#/components/svelte/transactions/TransactionsDemo.svelte?raw'
import svelteTransactionsTableSvelteSource from '#/components/svelte/transactions/TransactionsTable.svelte?raw'
import svelteLedgerTsSource from '#/components/svelte/transactions/ledger.ts?raw'
import svelteColumnsTsSource from '#/components/svelte/transactions/columns.ts?raw'
import svelteDescriptionCellSvelteSource from '#/components/svelte/transactions/DescriptionCell.svelte?raw'
import svelteStatusCellSvelteSource from '#/components/svelte/transactions/StatusCell.svelte?raw'
import svelteAmountCellSvelteSource from '#/components/svelte/transactions/AmountCell.svelte?raw'
import svelteBalanceCellSvelteSource from '#/components/svelte/transactions/BalanceCell.svelte?raw'
import svelteRightHeaderSvelteSource from '#/components/svelte/transactions/RightHeader.svelte?raw'
import svelteDataTsSource from '#/components/svelte/transactions/data.ts?raw'

const files = [
  { path: 'src/components/transactions/data-table.tsx', code: dataTableSource },
  { path: 'src/components/transactions/ledger.ts', code: ledgerSource },
  { path: 'src/components/transactions/columns.tsx', code: columnsSource },
  { path: 'src/components/transactions/data.ts', code: dataSource },
  { path: 'src/components/transactions/index.tsx', code: indexSource },
]

const vueFiles = [
  {
    path: 'src/components/transactions/TransactionsDemo.vue',
    code: vueTransactionsDemoVueSource,
  },
  {
    path: 'src/components/transactions/TransactionsTable.vue',
    code: vueTransactionsTableVueSource,
  },
  { path: 'src/components/transactions/ledger.ts', code: vueLedgerTsSource },
  { path: 'src/components/transactions/columns.ts', code: vueColumnsTsSource },
  { path: 'src/components/transactions/data.ts', code: vueDataTsSource },
]

const vueDeps = {
  npm: ['@lucide/vue'],
  shadcn: ['button', 'input', 'label', 'switch', 'table'],
  valueUpdater: true,
}

const svelteFiles = [
  {
    path: 'src/lib/components/transactions/TransactionsDemo.svelte',
    code: svelteTransactionsDemoSvelteSource,
  },
  {
    path: 'src/lib/components/transactions/TransactionsTable.svelte',
    code: svelteTransactionsTableSvelteSource,
  },
  {
    path: 'src/lib/components/transactions/ledger.ts',
    code: svelteLedgerTsSource,
  },
  {
    path: 'src/lib/components/transactions/columns.ts',
    code: svelteColumnsTsSource,
  },
  {
    path: 'src/lib/components/transactions/DescriptionCell.svelte',
    code: svelteDescriptionCellSvelteSource,
  },
  {
    path: 'src/lib/components/transactions/StatusCell.svelte',
    code: svelteStatusCellSvelteSource,
  },
  {
    path: 'src/lib/components/transactions/AmountCell.svelte',
    code: svelteAmountCellSvelteSource,
  },
  {
    path: 'src/lib/components/transactions/BalanceCell.svelte',
    code: svelteBalanceCellSvelteSource,
  },
  {
    path: 'src/lib/components/transactions/RightHeader.svelte',
    code: svelteRightHeaderSvelteSource,
  },
  { path: 'src/lib/components/transactions/data.ts', code: svelteDataTsSource },
]

const svelteDeps = {
  npm: ['@lucide/svelte'],
  shadcn: ['button', 'input', 'label', 'switch', 'table'],
  adapter: true,
}

const steps = [
  {
    title: 'The balance is computed before the table sees the rows',
    description:
      'A running balance belongs to the account, not to the view. The ledger walks every transaction oldest first and stamps each row with the balance after it, before TanStack filters or sorts anything. Searching, showing only money out or flipping the order changes which rows you see, never the numbers on them.',
    file: 'src/components/transactions/ledger.ts',
    code: `ordered.forEach(({ t }, seq) => {
  if (counts(t, includePending)) balance += t.amount
  rows.push({ ...t, seq, balance: counts(t, includePending) ? balance : null })
})`,
  },
  {
    title: 'One tbody per day',
    description:
      'The sorted rows are split wherever the date changes, and each day gets its own tbody headed by a th with scope="rowgroup", so screen readers announce which day a row belongs to. The day row lines up with the columns below it: that day’s debits, credits and closing balance. Sorting by posting order keeps a day’s rows together in either direction.',
    file: 'src/components/transactions/data-table.tsx',
    code: `<TableBody key={group.date}>
  <TableRow>
    <TableHead scope="rowgroup" colSpan={2}>{dayLabel(group.date, today)}</TableHead>
    …`,
  },
  {
    title: 'Debit and credit are two columns, not a sign',
    description:
      'Amounts are stored as signed cents, which keeps the arithmetic exact, and split into Debit and Credit columns for display, the way bank statements read. Credits get a plus sign and the success color; every amount is right-aligned in tabular figures so the decimal points line up.',
    file: 'src/components/transactions/columns.tsx',
    code: `cell: ({ row }) =>
  row.original.amount < 0 ? <Amount cents={-row.original.amount} … /> : null`,
  },
  {
    title: 'Pending is a state, not just a label',
    description:
      'Pending transactions are listed with a dashed badge and muted amounts, but stay out of the running balance until they clear, which is how most banks show them. The switch counts them in, so you can see where the balance is heading. The summary follows the bank rule for available balance: pending debits are held at once, pending credits only count once they clear.',
    file: 'src/components/transactions/ledger.ts',
    code: `available: current + sum(pending.filter((t) => t.amount < 0)),`,
  },
]

export function TransactionsTablePage() {
  return (
    <DocsLayout>
      <section className="space-y-4">
        <div>
          <h1 className="text-3xl font-normal tracking-tight text-balance sm:text-4xl">
            Shadcn Table for Bank Transactions
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground text-balance">
            A bank statement: transactions grouped by day, debit and credit
            columns, a running balance, and pending transactions that stay out
            of the balance until they clear.
          </p>
        </div>

        <InstallCommand name="transactions-table" />

        <ComponentPreview
          preview={<TransactionsDemo />}
          files={files}
          vueFiles={vueFiles}
          vueDeps={vueDeps}
          svelteFiles={svelteFiles}
          svelteDeps={svelteDeps}
        />

        <div className="space-y-4">
          <h2 className="text-xl font-medium tracking-tight">How it works</h2>
          <div className="divide-y rounded-lg border">
            {steps.map((step, i) => (
              <div key={step.title} className="p-4">
                <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <span className="text-muted-foreground">{i + 1}.</span>
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {step.description}
                </p>
                <CodeBlock
                  filename={step.file}
                  code={step.code}
                  className="mt-3"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </DocsLayout>
  )
}

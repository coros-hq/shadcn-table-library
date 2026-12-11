'use client'

import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Check, ShieldCheck } from 'lucide-react'

import { cn } from '#/lib/utils.ts'
import { Badge } from '#/components/ui/badge.tsx'

const ease = [0.22, 1, 0.36, 1] as const

function Rise({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease }}
    >
      {children}
    </motion.div>
  )
}

function Label({ children }: { children: ReactNode }) {
  return (
    <p className="mb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
      {children}
    </p>
  )
}

function Prompt({ children }: { children: ReactNode }) {
  return (
    <div className="mb-4 flex gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-sm">
      <span className="font-mono text-muted-foreground">you</span>
      <span>{children}</span>
    </div>
  )
}

/* ------------------------------ Understand ------------------------------ */

const csvRows = [
  'id,name,email,plan,mrr,signup_date,notes',
  '1,Ada Lin,a***@a***.com,trial,25.00,2025-01-10,',
  '2,Omar Diaz,o***@b***.io,active,125.50,2025-02-11,called…',
  '3,Mei Chen,m***@c***.co,churned,0.00,2025-03-12,',
]

const fields = [
  ['id', 'number', 'id'],
  ['name', 'string', 'person'],
  ['email', 'string', 'email'],
  ['plan', 'string', 'status'],
  ['mrr', 'number', 'currency'],
  ['signup_date', 'date', 'date'],
  ['notes', 'string', 'text-long'],
] as const

const cardLines = [
  ['source', 'server · 40,212 rows is over ~10k'],
  ['filters', 'plan (faceted) · signup_date (range)'],
  ['columns', '6 shown · notes hidden, 80% empty'],
  ['sensitive', 'name, email · ask about masking'],
]

export function UnderstandScene({ step }: { step: number }) {
  return (
    <div>
      <Prompt>Here is customers.csv. What is in it?</Prompt>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label>customers.csv · 40,212 rows</Label>
          <div className="relative overflow-hidden rounded-lg border bg-background p-3 font-mono text-[11px] leading-6 text-muted-foreground">
            {csvRows.map((row, i) => (
              <div key={i} className="truncate">
                {row}
              </div>
            ))}
            {step === 1 && (
              <motion.div
                aria-hidden
                className="absolute inset-x-0 h-6 bg-primary/10"
                initial={{ top: 0 }}
                animate={{ top: '85%' }}
                transition={{ duration: 2.2, ease: 'easeInOut' }}
              />
            )}
          </div>
          {step >= 1 && (
            <Rise className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="size-3.5" />
              Runs locally. Values are masked, no rows are printed.
            </Rise>
          )}
        </div>

        <div>
          <Label>Fields</Label>
          <ul className="space-y-1">
            {step >= 2 &&
              fields.map(([name, type, role], i) => (
                <motion.li
                  key={name}
                  className="flex items-center gap-2 rounded-md border bg-background px-2.5 py-1 text-xs"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.12, ease }}
                >
                  <span className="w-24 truncate font-mono">{name}</span>
                  <span className="text-muted-foreground">{type}</span>
                  <Badge variant="secondary" className="ml-auto">
                    {role}
                  </Badge>
                </motion.li>
              ))}
          </ul>
        </div>
      </div>

      {step >= 3 && (
        <Rise className="mt-4 rounded-lg border bg-background p-3">
          <Label>Requirements card</Label>
          <dl className="space-y-1 font-mono text-xs">
            {cardLines.map(([key, value], i) => (
              <motion.div
                key={key}
                className="flex gap-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.15 + i * 0.25 }}
              >
                <dt className="w-20 text-muted-foreground">{key}</dt>
                <dd>{value}</dd>
              </motion.div>
            ))}
          </dl>
        </Rise>
      )}
    </div>
  )
}

/* --------------------------------- Plan --------------------------------- */

const entities = ['Customers', 'Orders', 'Invoices', 'Tickets']
const links = ['has many', 'has one', 'about']

const briefs = [
  {
    table: 'Customers',
    primary: 'crm-employees-table',
    runner: 'data-table',
    why: 'needs multi-value filters',
    scale: 'server paging at 10k',
  },
  {
    table: 'Orders',
    primary: 'query-mutations-table',
    runner: 'editable-table',
    why: 'saves go to an API',
    scale: 'fine to 8k rows',
  },
  {
    table: 'Invoices',
    primary: 'transactions-table',
    runner: 'data-table',
    why: 'it is a ledger',
    scale: 'cursor paging at 20k',
  },
  {
    table: 'Tickets',
    primary: 'split-detail-table',
    runner: 'logs-table-side-panel',
    why: 'agents reply beside the list',
    scale: 'fine to 5k rows',
  },
]

export function PlanScene({ step }: { step: number }) {
  return (
    <div>
      <Prompt>Plan the tables for our back office before we build.</Prompt>

      {step >= 1 && (
        <div className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-2">
          {entities.map((name, i) => (
            <motion.div
              key={name}
              className="flex items-center gap-2"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.35, duration: 0.3, ease }}
            >
              <span className="rounded-md border bg-background px-2.5 py-1 text-xs font-medium">
                {name}
              </span>
              {i < links.length && (
                <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <ArrowRight className="size-3" />
                  {links[i]}
                </span>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {step >= 2 && (
        <div className="grid gap-2 sm:grid-cols-2">
          {briefs.map((brief, i) => (
            <motion.div
              key={brief.table}
              className="relative rounded-lg border bg-background p-3 text-xs"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.3, duration: 0.4, ease }}
            >
              <p className="mb-1.5 font-medium">{brief.table}</p>
              <p>
                <span className="text-muted-foreground">primary </span>
                <span className="font-mono">{brief.primary}</span>
              </p>
              <p className="text-muted-foreground">
                <span>runner-up </span>
                <span className="font-mono">{brief.runner}</span>
                <span>, lost: {brief.why}</span>
              </p>
              <p>
                <span className="text-muted-foreground">scale </span>
                {brief.scale}
              </p>
              {step >= 3 && (
                <motion.span
                  className="absolute top-2 right-2 grid size-5 place-items-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5 + i * 0.2, type: 'spring' }}
                >
                  {i + 1}
                </motion.span>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {step >= 3 && (
        <Rise delay={0.2} className="mt-4 flex items-center gap-2 text-sm">
          <span className="grid size-5 place-items-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-3" />
          </span>
          Approved. Build order set, one table at a time.
        </Rise>
      )}
    </div>
  )
}

/* --------------------------------- Build -------------------------------- */

const buildCard = [
  ['task', 'edit status, scan orders'],
  ['entity', 'Order { id, customer, status, total }'],
  ['source', 'query · REST /api/orders'],
  ['stack', 'react · table v8 · shadcn installed'],
]

const controls = [
  'status Select changes the cell',
  'PATCH /api/orders/:id fires',
  'search filters the rows',
  'empty, loading, error states',
]

export function BuildScene({ step }: { step: number }) {
  return (
    <div>
      <Prompt>
        Add an orders table. Ops edit the status, it saves to our API.
      </Prompt>
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="rounded-lg border bg-background p-4"
        >
          {step === 0 && (
            <>
              <Label>Requirements card · style card</Label>
              <dl className="space-y-1 font-mono text-xs">
                {buildCard.map(([k, v], i) => (
                  <motion.div
                    key={k}
                    className="flex gap-3"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.3 }}
                  >
                    <dt className="w-16 text-muted-foreground">{k}</dt>
                    <dd>{v}</dd>
                  </motion.div>
                ))}
              </dl>
            </>
          )}
          {step === 1 && (
            <>
              <Label>Fit map</Label>
              <div className="space-y-1 font-mono text-xs">
                <p>primary: query-mutations-table</p>
                <p className="text-muted-foreground">
                  add-ons: empty-, loading-, error-state-table
                </p>
                <p className="text-muted-foreground">gaps: status filter</p>
                <p className="text-muted-foreground">dropped: demo bulk bar</p>
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <Label>Install</Label>
              <div className="space-y-1.5 font-mono text-xs">
                <p>
                  $ npx shadcn@latest add …/query-mutations-table.json --view
                </p>
                <p className="text-muted-foreground">
                  ✓ read it: no network calls, no env vars
                </p>
                <p>$ npx shadcn@latest add select</p>
                <p className="text-muted-foreground">
                  ✓ components/tables/query-mutations-table/
                </p>
              </div>
            </>
          )}
          {step === 3 && (
            <>
              <Label>Demo data becomes your data</Label>
              <div className="grid gap-3 sm:grid-cols-2">
                <MiniTable
                  title="Block demo"
                  head={['Task', 'Owner', 'Points']}
                  rows={[['Fix login', 'Sam', '3']]}
                  muted
                />
                <MiniTable
                  title="Your orders"
                  head={['Order', 'Status', 'Total']}
                  rows={[
                    ['#1042', 'Shipped', '$128.00'],
                    ['#1043', 'Pending', '$54.20'],
                  ]}
                />
              </div>
            </>
          )}
          {step === 4 && (
            <>
              <Label>Interaction map, each one clicked</Label>
              <ul className="space-y-1.5 text-xs">
                {controls.map((c, i) => (
                  <motion.li
                    key={c}
                    className="flex items-center gap-2"
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.4 }}
                  >
                    <motion.span
                      className="grid size-4 place-items-center rounded-full bg-primary text-primary-foreground"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: i * 0.4 + 0.2, type: 'spring' }}
                    >
                      <Check className="size-2.5" />
                    </motion.span>
                    {c}
                  </motion.li>
                ))}
              </ul>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function MiniTable({
  title,
  head,
  rows,
  muted,
}: {
  title: string
  head: string[]
  rows: string[][]
  muted?: boolean
}) {
  return (
    <div className={cn('rounded-md border text-xs', muted && 'opacity-50')}>
      <p className="border-b px-2 py-1 text-[11px] text-muted-foreground">
        {title}
      </p>
      <table className="w-full">
        <thead>
          <tr className="text-left text-muted-foreground">
            {head.map((h) => (
              <th key={h} className="px-2 py-1 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-t">
              {row.map((cell) => (
                <td key={cell} className="px-2 py-1">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* --------------------------------- Scale -------------------------------- */

const metrics = [
  { label: 'Keystroke to rows', before: 840, after: 90, unit: 'ms', max: 900 },
  { label: 'Rows in the DOM', before: 5000, after: 50, unit: '', max: 5000 },
  { label: 'Rows in memory', before: 60000, after: 50, unit: '', max: 60000 },
]

const findings = [
  ['high', 'filters 60k rows on every keystroke'],
  ['high', 'columns rebuilt on every render'],
  ['med', 'search is not debounced'],
]

const rungs = [
  'Memoize, debounce',
  'Paginate the client',
  'Server paging and filters',
  'Infinite feed',
  'Virtualized rows',
]

export function ScaleScene({ step }: { step: number }) {
  const after = step >= 3
  return (
    <div>
      <Prompt>
        Our orders table is slow when we search. About 60k orders.
      </Prompt>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Label>{after ? 'After' : 'Measured now'}</Label>
          {metrics.map((m) => {
            const value = after ? m.after : m.before
            return (
              <div key={m.label}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-muted-foreground">{m.label}</span>
                  <span className="font-mono tabular-nums">
                    {value.toLocaleString('en-US')}
                    {m.unit}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <motion.div
                    className={cn(
                      'h-full rounded-full',
                      after ? 'bg-primary' : 'bg-destructive/70',
                    )}
                    initial={false}
                    animate={{
                      width: `${Math.max(2, (value / m.max) * 100)}%`,
                    }}
                    transition={{ duration: 0.9, ease }}
                  />
                </div>
              </div>
            )
          })}
        </div>

        <div className="space-y-4">
          <div>
            <Label>Findings</Label>
            <ul className="space-y-1">
              {step >= 1 &&
                findings.map(([sev, text], i) => (
                  <motion.li
                    key={text}
                    className="flex items-center gap-2 text-xs"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.25 }}
                  >
                    <Badge
                      variant={sev === 'high' ? 'destructive' : 'secondary'}
                    >
                      {sev}
                    </Badge>
                    <span
                      className={cn(
                        after && 'text-muted-foreground line-through',
                      )}
                    >
                      {text}
                    </span>
                  </motion.li>
                ))}
            </ul>
          </div>

          {step >= 2 && (
            <Rise>
              <Label>Rung</Label>
              <ol className="space-y-1">
                {rungs.map((rung, i) => {
                  const picked = i === 2
                  return (
                    <li
                      key={rung}
                      className={cn(
                        'flex items-center gap-2 rounded-md border px-2 py-1 text-xs',
                        picked
                          ? 'border-foreground/40 bg-background font-medium'
                          : 'text-muted-foreground opacity-60',
                      )}
                    >
                      <span className="font-mono">{i}</span>
                      {rung}
                      {picked && (
                        <span className="ml-auto font-mono text-[10px]">
                          server-combined-table
                        </span>
                      )}
                    </li>
                  )
                })}
              </ol>
            </Rise>
          )}
        </div>
      </div>
    </div>
  )
}

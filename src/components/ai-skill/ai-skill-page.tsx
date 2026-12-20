import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Search } from 'lucide-react'

import { DocsLayout } from '#/components/docs/docs-layout.tsx'
import { CodeBlock } from '#/components/docs/code-block.tsx'
import { Input } from '#/components/ui/input.tsx'
import { modes } from '#/components/ai-skill/modes.ts'
import catalog from '../../../skills/shad-table/references/catalog.json'

interface CatalogItem {
  name: string
  category: string
  useWhen: string
  dataShape: string
  dataSource: string
  interactions: string[]
  docs: string | null
}

const items = (catalog.items as CatalogItem[]).filter(
  (item) => item.category !== 'theme',
)
const categories = catalog.categories as Record<string, string>

const REPO = 'https://github.com/coros-hq/shadcn-table-library'

const steps = [
  {
    title: 'Fill in a requirements card',
    body: 'The agent turns your request into a short card: what people do with the table, the row type, the data shape, where rows come from and how many, the must-have interactions, your framework and TanStack Table version, and a style card of your app’s accent, selection, surfaces and density, read from its tokens and its existing screens. It reads your code for answers and asks only about what would change the pick.',
  },
  {
    title: 'Pick a block',
    body: 'It reads the catalog of all blocks and a decision guide with tie-breaks for blocks that overlap (editing, detail views, server or client data, selection, filtering, export). Before writing code it writes a fit map: the main block, pieces borrowed from other blocks, gaps to build by hand, and features to delete.',
  },
  {
    title: 'Install it',
    body: 'React projects get the block with the shadcn CLI, and Svelte projects with shadcn-svelte: the v8 or v9 item to match your TanStack Table version. Vue projects get the source port copied from this repo.',
  },
  {
    title: 'Adapt it',
    body: 'Every block has the same file roles, so the agent edits in a fixed order: your type, your data source (client, server, TanStack Query or live), every control wired to a real handler that updates state or calls your API, columns from your fields, every colour mapped to the role your app’s screens actually use (not just what the token is called), unused features deleted, gaps built in the block’s own style, and copy rewritten for your domain. No demo data is left.',
  },
  {
    title: 'Check it',
    body: 'It runs your typecheck and lint, clicks every control and confirms something visibly changes, measures every colour the table paints against your app’s own screens, and covers empty, loading and error states for async data. Then it reports the fit map and what changed.',
  },
]

const fitMap = `request: "Audit log for ~2M events in Postgres. Filter by actor,
          action and date, click an event to see its JSON."

primary:  logs-table: date range, multi-select facets, rows expand
          into the full event
add-ons:  server-combined-table: manual pagination, sorting and
          filtering wired to the API
          loading-, empty-, error-state-table: async states
gaps:     actor filter (a facet over the actor field)
dropped:  demo level and service facets, mock log data`

export function AiSkillPage() {
  const [query, setQuery] = useState('')

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    const match = (item: CatalogItem) =>
      !q ||
      [
        item.name,
        item.useWhen,
        item.dataShape,
        item.dataSource,
        ...item.interactions,
      ].some((text) => text.toLowerCase().includes(q))
    return Object.entries(categories)
      .map(([key, title]) => ({
        title,
        items: items.filter((item) => item.category === key && match(item)),
      }))
      .filter((group) => group.items.length > 0)
  }, [query])

  const shown = groups.reduce((n, group) => n + group.items.length, 0)

  return (
    <DocsLayout>
      <section className="space-y-10">
        <div>
          <h1 className="text-3xl font-normal tracking-tight text-balance sm:text-4xl">
            Agent skill
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground text-balance">
            An agent skill for Claude Code, Cursor, Codex and any other agent
            that reads <code>SKILL.md</code>. It understands your data, plans
            the tables your app needs, builds each one from the block on this
            site that fits, and helps you scale it when the data grows.
          </p>
        </div>

        <div className="space-y-3 rounded-lg border p-4 text-sm">
          <p className="font-medium">Install</p>
          <CodeBlock
            filename="terminal"
            language="bash"
            code="npx skills add coros-hq/shadcn-table-library"
          />
          <p className="text-muted-foreground">
            Or copy{' '}
            <a
              href={`${REPO}/tree/main/skills/shad-table`}
              className="text-foreground underline underline-offset-4"
            >
              skills/shad-table
            </a>{' '}
            into your project&apos;s <code>.claude/skills/</code> or your
            agent&apos;s skills folder. Then ask for a table, for example
            &ldquo;edit prices inline and save them to our API&rdquo; or
            &ldquo;a roles × permissions screen&rdquo;.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-medium tracking-tight">Four modes</h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            The skill picks the mode from your request. They chain: understand
            the data, plan the tables, build them, scale them when the data
            grows. Each page has an animated walkthrough.
          </p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {modes.map((mode) => (
              <li key={mode.slug}>
                <Link
                  to={mode.to}
                  className="group block h-full space-y-2 rounded-lg border p-4 transition-colors hover:border-foreground/30"
                >
                  <h3 className="flex items-center gap-2 font-medium">
                    {mode.title}
                    <ArrowRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </h3>
                  <p className="text-sm text-foreground">
                    &ldquo;{mode.ask}&rdquo;
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {mode.tagline}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-medium tracking-tight">
            How building works
          </h2>
          <ol className="space-y-5">
            {steps.map((step, i) => (
              <li key={step.title} className="space-y-1">
                <h3 className="flex items-center gap-2 font-medium">
                  <span className="text-muted-foreground">{i + 1}.</span>
                  {step.title}
                </h3>
                <p className="max-w-2xl text-sm text-muted-foreground">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-medium tracking-tight">
            Example fit map
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            What the agent writes down after step 2 for one request. You can
            correct the pick here, before any code is written.
          </p>
          <CodeBlock filename="fit map" language="text" code={fitMap} />
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-xl font-medium tracking-tight">
                The catalog
              </h2>
              <p className="max-w-2xl text-sm text-muted-foreground">
                What the agent chooses from: every block with when to use it,
                its data shape, where its rows come from, and what it does.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search blocks…"
                aria-label="Search blocks"
                className="pl-8"
              />
            </div>
          </div>

          {shown === 0 ? (
            <p className="rounded-lg border p-6 text-center text-sm text-muted-foreground">
              No block matches &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="px-4 py-2 font-medium">Block</th>
                    <th className="px-4 py-2 font-medium">Use when</th>
                    <th className="px-4 py-2 font-medium whitespace-nowrap">
                      Shape · data
                    </th>
                  </tr>
                </thead>
                {groups.map((group) => (
                  <tbody
                    key={group.title}
                    className="divide-y border-b last:border-b-0"
                  >
                    <tr className="bg-muted/40">
                      <th
                        colSpan={3}
                        scope="colgroup"
                        className="px-4 py-1.5 text-left text-xs font-medium text-muted-foreground"
                      >
                        {group.title}
                      </th>
                    </tr>
                    {group.items.map((item) => (
                      <tr key={item.name} className="align-top">
                        <td className="px-4 py-2 font-mono text-xs whitespace-nowrap">
                          {item.docs ? (
                            <a
                              href={new URL(item.docs).pathname}
                              className="underline-offset-4 hover:underline"
                            >
                              {item.name}
                            </a>
                          ) : (
                            item.name
                          )}
                        </td>
                        <td className="min-w-72 px-4 py-2 text-muted-foreground">
                          {item.useWhen}
                        </td>
                        <td className="px-4 py-2 text-xs whitespace-nowrap text-muted-foreground">
                          {item.dataShape} · {item.dataSource}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
            </div>
          )}
          <p className="max-w-2xl text-sm text-muted-foreground">
            The full catalog the agent reads, with what each block does, what it
            pairs with and what to take instead, is{' '}
            <a
              href={`${REPO}/blob/main/skills/shad-table/references/catalog.md`}
              className="text-foreground underline underline-offset-4"
            >
              catalog.md
            </a>
            . It is generated from the registry, so a new block can&apos;t ship
            without an entry.
          </p>
        </div>
      </section>
    </DocsLayout>
  )
}

import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'

import { SiteFrame } from '#/components/docs/site-header.tsx'
import { HeroTable } from '#/components/docs/hero-table.tsx'
import { navGroups, topLevelLinks } from '#/components/docs/nav-content.tsx'
import type { NavLink } from '#/components/docs/nav-content.tsx'
import { Button } from '#/components/ui/button.tsx'
import GithubIcon from '#/../public/icons/github-logo.svg'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'ShadTable — shadcn Data Table & Table Components' },
      {
        name: 'description',
        content:
          '55 shadcn/ui tables on TanStack Table v8 and v9: server-side, trees, pivots, spreadsheets. Install with the shadcn CLI, or generate one in the Table Builder.',
      },
      {
        property: 'og:title',
        content: 'ShadTable — shadcn Data Table & Table Components',
      },
      {
        property: 'og:description',
        content:
          '55 shadcn/ui tables on TanStack Table v8 and v9: server-side, trees, pivots, spreadsheets. Install with the shadcn CLI, or generate one in the Table Builder.',
      },
    ],
    links: [{ rel: 'canonical', href: 'https://www.shad-table.dev/' }],
  }),
  component: Home,
})

interface Category {
  title: string
  links: NavLink[]
}

// The agent skill pages are guides, not tables: the hero links to them
const GUIDE_GROUP = 'Agent skill'

// Derived from the sidebar so every docs page is linked from the homepage.
const categories: Category[] = [
  {
    title: 'Data Table',
    links: topLevelLinks.filter(
      (link) => !['/migrate-v9', '/builder', '/storybook'].includes(link.to),
    ),
  },
  ...navGroups
    .filter((group) => group.title !== GUIDE_GROUP)
    .map((group) => ({ title: group.title, links: group.items })),
]

// Guides are not tables, so they stay out of the count
const tableCount = categories.reduce((n, c) => n + c.links.length, 0)

function Home() {
  return (
    <SiteFrame sidebar={false}>
      <main className="flex flex-1">
        <section className="relative flex flex-1 items-center">
          <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
            <div>
              <h1 className="text-4xl font-semibold tracking-[-0.025em] text-balance sm:text-5xl">
                The shadcn tables your design system doesn&apos;t ship.
              </h1>
              <p className="mt-6 max-w-xl text-lg font-normal text-muted-foreground text-balance">
                {tableCount} copy-paste tables: server-side pagination, pivots,
                trees, spreadsheets and inline editing, built on TanStack Table.
                Install one with the shadcn CLI and own the code.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-3">
                <Button asChild size="lg">
                  <Link to="/data-table">
                    Browse components
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <a
                    href="https://github.com/coros-hq/shadcn-table-library"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src={GithubIcon}
                      alt=""
                      className="size-4 dark:invert"
                    />
                    GitHub
                  </a>
                </Button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
                <Link
                  to="/migrate-v9"
                  className="rounded-md border px-2.5 py-1 font-medium transition-colors hover:bg-muted"
                >
                  TanStack v8 + v9
                </Link>
                <Link
                  to="/builder"
                  className="rounded-md border px-2.5 py-1 font-medium transition-colors hover:bg-muted"
                >
                  Table Builder →
                </Link>
                <Link
                  to="/ai-skill"
                  className="rounded-md border border-primary/40 bg-primary/5 px-2.5 py-1 font-medium text-primary transition-colors hover:bg-primary/10"
                >
                  New: agent skill →
                </Link>
              </div>

              <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
                Live React demos, with Vue and Svelte source. MIT licensed.
              </p>
            </div>

            <div className="min-w-0 animate-in fade-in slide-in-from-bottom-2 duration-700 fill-mode-both motion-reduce:animate-none">
              <HeroTable />
            </div>
          </div>
        </section>
      </main>
    </SiteFrame>
  )
}

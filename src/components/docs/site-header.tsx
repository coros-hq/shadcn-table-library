import type * as React from 'react'
import { useState } from 'react'
import { Link, useRouterState } from '@tanstack/react-router'
import { Menu, Sparkles } from 'lucide-react'
import DiscordIcon from '#/../public/icons/discord-logo.svg'
import { ThemeToggle } from '#/components/docs/theme-toggle.tsx'
import { GlobalSearch } from '#/components/docs/global-search.tsx'
import { GithubStars } from '#/components/docs/github-stars.tsx'
import {
  stripVersionPrefix,
  VersionSwitcher,
} from '#/components/docs/version-switcher.tsx'
import {
  NavContent,
  navGroups,
  topLevelLinks,
} from '#/components/docs/nav-content.tsx'
import { PaletteMenu } from '#/components/docs/palette-menu.tsx'
import { Button } from '#/components/ui/button.tsx'
import { cn } from '#/lib/utils.ts'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '#/components/ui/sheet.tsx'

function Brand({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      aria-label="ShadTable home"
      className={cn(
        'flex shrink-0 items-center gap-2.5 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
        className,
      )}
    >
      <img src="/logo.svg" alt="" className="size-6 shrink-0 rounded-md" />
      {/* On narrow phones the mark stands alone so the bar's controls fit */}
      <span className="hidden font-display text-[15px] font-semibold tracking-tight whitespace-nowrap min-[420px]:inline">
        ShadTable
      </span>
    </Link>
  )
}

/** "Interaction-heavy / Draft Rows" for the page you're on */
function useCrumb(pathname: string) {
  const base = stripVersionPrefix(pathname)
  const top = topLevelLinks.find((l) => l.to === base)
  if (top) return { group: 'Docs', title: top.title }
  for (const group of navGroups) {
    const link = group.items.find((l) => l.to === base)
    if (link) return { group: group.title, title: link.title }
  }
  return null
}

function SiteSidebar({
  pathname,
  version,
}: {
  pathname: string
  version: 'v8' | 'v9'
}) {
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col bg-chrome md:flex">
      <div className="flex h-14 shrink-0 items-center gap-1 px-5 pt-2">
        <Brand />
        <PaletteMenu />
      </div>
      <div className="px-3 pt-2 pb-3">
        <GlobalSearch className="w-full md:w-full" />
      </div>
      <nav
        aria-label="Docs"
        className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-1 pb-6"
      >
        <NavContent pathname={pathname} version={version} />
      </nav>
    </aside>
  )
}

function SiteTopBar({
  sidebar,
  pathname,
  onOpenNav,
}: {
  sidebar: boolean
  pathname: string
  onOpenNav: () => void
}) {
  const crumb = useCrumb(pathname)
  return (
    <header className="sticky top-0 z-10 flex h-13 items-center gap-1.5 border-b bg-background/90 px-3 backdrop-blur-md supports-backdrop-filter:bg-background/75 sm:px-5 md:top-2 md:rounded-t-xl">
      {/* The drawer only carries the docs nav, so pages without it get no burger */}
      {sidebar ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Open navigation"
          onClick={onOpenNav}
        >
          <Menu className="size-5" />
        </Button>
      ) : null}
      <span
        className={cn(
          'flex shrink-0 items-center gap-1',
          sidebar && 'md:hidden',
        )}
      >
        <Brand />
        <PaletteMenu />
      </span>
      {sidebar && crumb ? (
        <p className="hidden min-w-0 truncate text-sm text-muted-foreground md:block">
          {crumb.group} /{' '}
          <span className="font-medium text-foreground">{crumb.title}</span>
        </p>
      ) : null}

      <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-3">
        <GlobalSearch className={cn(sidebar && 'md:hidden')} />
        <Link
          to="/ai-skill"
          className={cn(
            'hidden shrink-0 items-center gap-1 rounded-sm text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:inline-flex',
            pathname.startsWith('/ai-skill') && 'font-medium text-foreground',
          )}
          aria-current={pathname.startsWith('/ai-skill') ? 'page' : undefined}
        >
          <Sparkles className="size-3.5" aria-hidden />
          Skill
        </Link>
        <VersionSwitcher />
        <ThemeToggle />
        <a
          href="https://discord.gg/4J6MVnnRY"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden shrink-0 rounded-sm text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:block"
          aria-label="Join Discord"
        >
          <img src={DiscordIcon} alt="" className="size-5 dark:invert" />
        </a>
        <GithubStars />
      </div>
    </header>
  )
}

/**
 * The site's frame: a grey-green surround with the sidebar on it, and the
 * page in one rounded panel. The window still scrolls (not the panel), so
 * router scroll restoration, anchors and sticky elements behave as before.
 */
export function SiteFrame({
  children,
  sidebar = true,
}: {
  children: React.ReactNode
  /** The docs nav down the left; off on the homepage and the builder */
  sidebar?: boolean
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const version = pathname.startsWith('/v9') ? 'v9' : 'v8'
  const [navOpen, setNavOpen] = useState(false)

  return (
    <div className="min-h-svh bg-chrome">
      {/* Keeps the gutter above the panel clear while the page scrolls */}
      <div
        aria-hidden
        className="fixed inset-x-0 top-0 z-30 hidden h-2 bg-chrome md:block"
      />
      {sidebar ? <SiteSidebar pathname={pathname} version={version} /> : null}

      <div className={cn('md:py-2 md:pr-2', sidebar ? 'md:pl-64' : 'md:pl-2')}>
        <div className="flex min-h-svh flex-col bg-background md:min-h-[calc(100svh-1rem)] md:rounded-xl md:border">
          <SiteTopBar
            sidebar={sidebar}
            pathname={pathname}
            onOpenNav={() => setNavOpen(true)}
          />
          {children}
        </div>
      </div>

      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetContent
          side="left"
          className="w-72 overflow-y-auto bg-chrome p-4"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation</SheetTitle>
          </SheetHeader>
          <NavContent
            pathname={pathname}
            version={version}
            onNavigate={() => setNavOpen(false)}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}

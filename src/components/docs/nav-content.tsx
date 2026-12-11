import { useEffect, useState } from 'react'
import type * as React from 'react'
import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { cn } from '#/lib/utils.ts'
import { Badge } from '#/components/ui/badge.tsx'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '#/components/ui/collapsible.tsx'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '#/components/ui/sidebar.tsx'

export interface NavLink {
  title: string
  to: string
  /**
   * The day the page shipped (ISO yyyy-mm-dd, or a full timestamp). It shows a
   * "New" badge for 24 hours after that, then drops it on its own.
   */
  shipped?: string
  /** Routed and searchable, but left out of the sidebar */
  hidden?: boolean
}

declare const __BUILD_DATE__: string | undefined

const NEW_FOR_MS = 24 * 60 * 60 * 1000

// Pages are prerendered, so the first render compares against the build date
// (server and client agree, no hydration mismatch). After mount, useIsNew
// rechecks against the visitor's clock, so a stale deploy can't keep a badge.
const BUILD_DATE =
  typeof __BUILD_DATE__ === 'string' ? new Date(__BUILD_DATE__) : new Date()

export function isNew(link: NavLink, now: Date = BUILD_DATE): boolean {
  if (!link.shipped) return false
  const age = now.getTime() - new Date(link.shipped).getTime()
  return age >= 0 && age < NEW_FOR_MS
}

/** isNew, against the visitor's clock once the page has hydrated */
export function useIsNew() {
  const [now, setNow] = useState(BUILD_DATE)
  useEffect(() => setNow(new Date()), [])
  return (link: NavLink) => isNew(link, now)
}

export interface NavGroup {
  title: string
  items: NavLink[]
}

export const topLevelLinks: NavLink[] = [
  { title: 'Data Table', to: '/data-table' },
  { title: 'v8 → v9 migration', to: '/migrate-v9' },
  { title: 'Table Builder', to: '/builder' },
  { title: 'Storybook', to: '/storybook', shipped: '2026-12-02' },
]

export const navGroups: NavGroup[] = [
  {
    title: 'Agent skill',
    items: [
      { title: 'Overview', to: '/ai-skill', shipped: '2026-12-01' },
      {
        title: 'Understand',
        to: '/ai-skill/understand',
        shipped: '2026-12-11',
      },
      { title: 'Plan', to: '/ai-skill/plan', shipped: '2026-12-11' },
      { title: 'Build', to: '/ai-skill/build', shipped: '2026-12-11' },
      { title: 'Scale', to: '/ai-skill/scale', shipped: '2026-12-11' },
    ],
  },
  {
    title: 'SSR',
    items: [
      { title: 'Pagination', to: '/server-table' },
      { title: 'Filter', to: '/server-filter' },
      { title: 'Sort + Filter + Pagination', to: '/server-combined-table' },
      {
        title: 'TanStack Query Mutations',
        to: '/query-mutations-table',
        shipped: '2026-11-30',
      },
    ],
  },
  {
    title: 'Advanced filters',
    items: [
      { title: 'Toolbar Filter Table', to: '/toolbar-filter-table' },
      { title: 'Filter State Shape', to: '/filter-state-shape-table' },
      {
        title: 'Saved Views',
        to: '/saved-views-table',
        shipped: '2026-11-30',
      },
      { title: 'Filter Toolbar', to: '/filter-toolbar-table' },
      { title: 'Params Filter Table', to: '/params-filter-table' },
      { title: 'Deployments', to: '/deployments-table' },
      { title: 'Logs', to: '/logs-table' },
    ],
  },
  {
    title: 'Structure / hierarchy',
    items: [
      { title: 'Tree Table', to: '/tree-table' },
      { title: 'Grouped Table', to: '/grouped-table' },
      { title: 'Pivot Table', to: '/pivot-table' },
      { title: 'Master-Detail Table', to: '/master-detail' },
    ],
  },
  {
    title: 'Interaction-heavy',
    items: [
      { title: 'Tree Table — Selection', to: '/tree-select' },
      { title: 'Tree Table — Reorder', to: '/tree-reorder' },
      { title: 'Reorderable Table', to: '/reorder-table' },
      { title: 'Editable Table', to: '/editable-table' },
      { title: 'Resizable / Reorderable Columns', to: '/resizable-table' },
      { title: 'Column Pinning', to: '/column-pinning-table' },
      { title: 'Inventory Allocation', to: '/inventory-allocation-table' },
      { title: 'Infinite Scroll', to: '/infinite-scroll-table' },
      { title: 'Excel-like Table', to: '/spreadsheet-table' },
      {
        title: 'Permissions Matrix',
        to: '/permissions-matrix-table',
        shipped: '2026-11-17',
      },
      {
        title: 'CSV Import Review',
        to: '/csv-import-table',
        shipped: '2026-11-17',
      },
      {
        title: 'Diff / Change Review',
        to: '/change-review-table',
        shipped: '2026-11-17',
      },
      {
        title: 'Schedule Matrix',
        to: '/schedule-matrix-table',
        shipped: '2026-11-18',
      },
      { title: 'Draft Rows', to: '/draft-rows-table', shipped: '2026-11-18' },
      {
        title: 'File Browser',
        to: '/file-browser-table',
        shipped: '2026-11-18',
      },
      {
        title: 'Split Detail Panel',
        to: '/split-detail-table',
        shipped: '2026-11-18',
      },
      {
        title: 'Bulk Actions Bar',
        to: '/bulk-actions-table',
        shipped: '2026-11-30',
      },
    ],
  },
  {
    title: 'Animated',
    items: [
      { title: 'Animated Icons Table', to: '/animated-icons-table' },
      { title: 'Live Status Indicators', to: '/live-status-table' },
      { title: 'Async Row Actions', to: '/async-actions-table' },
      { title: 'Job Queue', to: '/job-queue-table', shipped: '2026-11-18' },
      {
        title: 'Realtime Collaboration',
        to: '/realtime-collab-table',
        shipped: '2026-11-30',
      },
    ],
  },
  {
    title: 'Dashboard / analytics',
    items: [
      { title: 'Summary / KPI Table', to: '/kpi-table' },
      { title: 'Comparison Table', to: '/comparison-table' },
      { title: 'Heatmap Table', to: '/heatmap-table' },
      { title: 'Conditional Formatting', to: '/conditional-formatting-table' },
      { title: 'Production Dashboard', to: '/production-dashboard-table' },
      { title: 'CRM Employees', to: '/crm-employees-table' },
      {
        title: 'Cohort Retention',
        to: '/cohort-retention-table',
        shipped: '2026-11-18',
      },
      {
        title: 'Anomaly Investigation',
        to: '/anomaly-investigation-table',
        shipped: '2026-11-18',
      },
      {
        title: 'Bank Transactions',
        to: '/transactions-table',
        shipped: '2026-11-30',
      },
    ],
  },
  {
    title: 'Export / density variants',
    items: [
      { title: 'Density & Export', to: '/utility-table' },
      { title: 'Export Configuration', to: '/export-config-table' },
      { title: 'Export Selected Rows', to: '/export-selected-table' },
    ],
  },
  {
    title: 'States',
    items: [
      {
        title: 'Loading State',
        to: '/loading-state-table',
        shipped: '2026-10-17',
      },
      { title: 'Empty State', to: '/empty-state-table', shipped: '2026-10-17' },
      { title: 'Error State', to: '/error-state-table', shipped: '2026-10-17' },
    ],
  },
  {
    title: 'Responsive',
    items: [{ title: 'Mobile Cards Table', to: '/mobile-cards-table' }],
  },
]

// Canonical (v8) paths that also have a ported /v9/<path> route. Every page
// is ported as of this writing. Deliberately a fixed list, not derived from
// navGroups above — a newly added v8-only page must be added here explicitly
// once its /v9 route exists, so the nav never links into a 404 in the meantime.
export const V9_PORTED_ROUTES = new Set<string>([
  '/data-table',
  '/server-table',
  '/server-filter',
  '/server-combined-table',
  '/toolbar-filter-table',
  '/filter-state-shape-table',
  '/filter-toolbar-table',
  '/params-filter-table',
  '/deployments-table',
  '/logs-table',
  '/tree-table',
  '/grouped-table',
  '/pivot-table',
  '/master-detail',
  '/tree-select',
  '/tree-reorder',
  '/reorder-table',
  '/editable-table',
  '/resizable-table',
  '/column-pinning-table',
  '/inventory-allocation-table',
  '/infinite-scroll-table',
  '/spreadsheet-table',
  '/animated-icons-table',
  '/live-status-table',
  '/async-actions-table',
  '/kpi-table',
  '/comparison-table',
  '/heatmap-table',
  '/conditional-formatting-table',
  '/production-dashboard-table',
  '/utility-table',
  '/export-config-table',
  '/export-selected-table',
  '/mobile-cards-table',
])

export function NewBadge({ className }: { className?: string }) {
  return (
    <Badge variant="secondary" className={className}>
      New
    </Badge>
  )
}

export function NavContent({
  pathname,
  onNavigate,
  version = 'v8',
}: {
  pathname: string
  onNavigate?: () => void
  version?: 'v8' | 'v9'
}) {
  const fresh = useIsNew()
  const prefix = (to: string) =>
    version === 'v9' && V9_PORTED_ROUTES.has(to) ? `/v9${to}` : to
  return (
    <SidebarProvider
      className="min-h-0 w-auto items-start"
      style={{ '--sidebar-width': '16rem' } as React.CSSProperties}
    >
      <Sidebar collapsible="none" className="bg-transparent">
        <SidebarContent className="overflow-x-hidden">
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {topLevelLinks
                  .filter((link) => !link.hidden)
                  .map((link) => (
                    <SidebarMenuItem key={link.to}>
                      <SidebarMenuButton
                        asChild
                        isActive={pathname === prefix(link.to)}
                        className="w-full rounded-md font-normal text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground data-[active=true]:bg-sidebar-primary data-[active=true]:font-medium data-[active=true]:text-sidebar-primary-foreground"
                      >
                        <Link to={prefix(link.to)} onClick={onNavigate}>
                          <span className="min-w-0 truncate">{link.title}</span>
                          {fresh(link) ? (
                            <NewBadge className="ml-auto" />
                          ) : null}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {navGroups.map((group) => (
            <Collapsible
              key={group.title}
              defaultOpen={group.items.some((l) => prefix(l.to) === pathname)}
              className="group/collapsible"
            >
              <SidebarGroup className="py-0.5">
                <SidebarGroupLabel
                  asChild
                  className="h-auto min-h-8 w-full items-center gap-2 rounded-md py-1.5 text-left text-sm font-normal text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                >
                  <CollapsibleTrigger title={group.title}>
                    <span className="min-w-0 truncate">{group.title}</span>
                    <span className="ml-auto flex shrink-0 items-center gap-2">
                      {group.items.some((l) => fresh(l)) ? <NewBadge /> : null}
                      <ChevronRight className="size-3.5 text-muted-foreground/60 transition-transform duration-200 ease-out group-data-[state=open]/collapsible:rotate-90" />
                    </span>
                  </CollapsibleTrigger>
                </SidebarGroupLabel>
                {/* forceMount keeps closed groups' links in the SSR HTML so
                    crawlers can discover every page; visibility (transitioned
                    alongside the row height) hides them from users and the
                    tab order while closed. */}
                <CollapsibleContent
                  forceMount
                  className="grid transition-[grid-template-rows,visibility] duration-200 ease-out data-[state=closed]:invisible data-[state=closed]:grid-rows-[0fr] data-[state=open]:grid-rows-[1fr] motion-reduce:transition-none"
                >
                  <SidebarGroupContent className="min-h-0 overflow-hidden">
                    <SidebarMenu className="mt-1 ml-3.5 w-auto gap-0.5 border-l border-sidebar-border pl-3">
                      {group.items.map((link) => {
                        const to = prefix(link.to)
                        const isActive = pathname === to
                        const unported =
                          version === 'v9' && !V9_PORTED_ROUTES.has(link.to)
                        return (
                          <SidebarMenuItem key={link.to}>
                            <SidebarMenuButton
                              asChild
                              isActive={isActive}
                              className={cn(
                                'w-full rounded-md font-normal text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground data-[active=true]:bg-sidebar-primary data-[active=true]:font-medium data-[active=true]:text-sidebar-primary-foreground',
                              )}
                            >
                              <Link
                                to={to}
                                onClick={onNavigate}
                                title={link.title}
                              >
                                <span className="min-w-0 truncate">
                                  {link.title}
                                </span>
                                {fresh(link) ? (
                                  <NewBadge className="ml-auto" />
                                ) : null}
                                {unported ? (
                                  <span className="ml-auto text-[10px] text-muted-foreground/60">
                                    v8 only
                                  </span>
                                ) : null}
                              </Link>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        )
                      })}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </CollapsibleContent>
              </SidebarGroup>
            </Collapsible>
          ))}
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  )
}

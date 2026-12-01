export type ProjectStatus = 'planned' | 'active' | 'paused' | 'done'

export type Project = {
  id: string
  name: string
  status: ProjectStatus
  /** Whole dollars */
  budget: number
  /** Set by the server on every save */
  version: number
}

export type ProjectPatch = Partial<Pick<Project, 'name' | 'status' | 'budget'>>

export const statuses: { value: ProjectStatus; label: string }[] = [
  { value: 'planned', label: 'Planned' },
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'done', label: 'Done' },
]

export const MAX_BUDGET = 50_000

export const seedProjects: Project[] = (
  [
    ['Billing migration', 'active', 42000],
    ['Mobile onboarding', 'planned', 18000],
    ['Search relevance', 'active', 26500],
    ['SOC 2 audit', 'paused', 12000],
    ['Pricing page redesign', 'done', 8400],
    ['Data warehouse', 'active', 47000],
    ['Customer portal', 'planned', 31000],
    ['Support macros', 'done', 2600],
  ] as const
).map(([name, status, budget], i) => ({
  id: `prj_${i + 1}`,
  name,
  status,
  budget,
  version: 1,
}))

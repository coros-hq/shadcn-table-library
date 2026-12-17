export const ME = 'You'

export const statuses = ['Backlog', 'Todo', 'In progress', 'In review', 'Done']
export const priorities = ['Urgent', 'High', 'Medium', 'Low']
export const assignees = [ME, 'Maya Chen', 'Jonas Weber', 'Priya Shah']

export type Issue = {
  id: string
  title: string
  status: string
  priority: string
  assignee: string
  /** Story points */
  estimate: number
  /** YYYY-MM-DD */
  updated: string
  archived: boolean
}

const rows: [string, string, string, string, number, string, boolean?][] = [
  [
    'Checkout fails on saved cards',
    'In progress',
    'Urgent',
    ME,
    3,
    '2026-11-28',
  ],
  ['Rate limit the public API', 'Todo', 'High', ME, 5, '2026-11-27'],
  ['Flaky invoice export test', 'In review', 'Medium', ME, 1, '2026-11-26'],
  ['Dark mode for settings', 'Done', 'Low', 'Maya Chen', 2, '2026-11-25'],
  [
    'Migrate auth sessions to Redis',
    'In progress',
    'High',
    'Jonas Weber',
    8,
    '2026-11-28',
  ],
  ['Audit color tokens', 'Backlog', 'Low', 'Maya Chen', 3, '2026-11-12'],
  [
    'Webhook retries double-send',
    'Todo',
    'Urgent',
    'Priya Shah',
    3,
    '2026-11-29',
  ],
  ['Onboarding checklist copy', 'Todo', 'Medium', ME, 1, '2026-11-20'],
  [
    'Search ignores accents',
    'Backlog',
    'Medium',
    'Jonas Weber',
    2,
    '2026-11-18',
  ],
  ['SSO with Okta', 'In review', 'High', 'Priya Shah', 8, '2026-11-27'],
  ['CSV import drops last row', 'Done', 'High', ME, 2, '2026-11-24'],
  [
    'Slow dashboard on large teams',
    'Todo',
    'High',
    'Maya Chen',
    5,
    '2026-11-26',
  ],
  ['Keyboard shortcuts help panel', 'Backlog', 'Low', ME, 2, '2026-11-10'],
  [
    'Billing emails in user locale',
    'In progress',
    'Medium',
    'Priya Shah',
    3,
    '2026-11-23',
  ],
  [
    'Remove legacy v1 endpoints',
    'Todo',
    'Medium',
    'Jonas Weber',
    5,
    '2026-11-21',
  ],
  ['Mobile table overflows', 'In review', 'Urgent', ME, 2, '2026-11-29'],
  ['Q3 roadmap review', 'Done', 'Medium', 'Maya Chen', 1, '2026-09-30', true],
  [
    'Old pricing page experiment',
    'Done',
    'Low',
    'Priya Shah',
    3,
    '2026-09-12',
    true,
  ],
  ['Sunset Slack v1 integration', 'Backlog', 'Low', ME, 5, '2026-08-28', true],
  ['Hackathon demo app', 'Done', 'Low', 'Jonas Weber', 8, '2026-08-15', true],
  ['Trial extension requests', 'Todo', 'High', 'Maya Chen', 2, '2026-11-22'],
  ['Session timeout too short', 'Backlog', 'High', ME, 1, '2026-11-19'],
  ['Export to Parquet', 'Backlog', 'Medium', 'Priya Shah', 5, '2026-11-15'],
  [
    'Duplicate key in audit log',
    'Done',
    'Urgent',
    'Jonas Weber',
    2,
    '2026-11-25',
  ],
]

export const issues: Issue[] = rows.map(
  ([title, status, priority, assignee, estimate, updated, archived], i) => ({
    id: `ENG-${101 + i}`,
    title,
    status,
    priority,
    assignee,
    estimate,
    updated,
    archived: archived ?? false,
  }),
)

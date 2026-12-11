export type ModeSlug = 'understand' | 'plan' | 'build' | 'scale'

export interface ModeInfo {
  slug: ModeSlug
  title: string
  to: string
  /** One line under the page title */
  tagline: string
  /** What the user types to start this mode */
  ask: string
  /** What the agent does, in order */
  does: string[]
  /** What the user ends up with */
  gets: string
  /** The skill file that drives the mode, on GitHub */
  file: string
  /** Labels for the demo's step chips */
  steps: string[]
}

export const REPO = 'https://github.com/coros-hq/shadcn-table-library'

export const modes: ModeInfo[] = [
  {
    slug: 'understand',
    title: 'Understand',
    to: '/ai-skill/understand',
    tagline:
      'Point it at a file, an API response or a schema. It tells you what is in the data before anyone picks a table.',
    ask: 'Here is customers.csv. What is in it, and how should we show it?',
    does: [
      'Runs a local profiler on your CSV, JSON, API response or schema. Nothing leaves your machine.',
      'Gives every field a type and a role: status, currency, date, personal data, long text.',
      'Counts empty values and rows, and decides whether the rows fit in memory or need a server.',
      'Fills the requirements card from that evidence and asks only what the data cannot say.',
    ],
    gets: 'A requirements card built from your real data: which fields become filters, which columns stay hidden, which fields are sensitive, and whether the table needs server paging.',
    file: 'skills/shad-table/references/data-understanding.md',
    steps: ['Share a file', 'Profile it', 'Assign roles', 'Fill the card'],
  },
  {
    slug: 'plan',
    title: 'Plan',
    to: '/ai-skill/plan',
    tagline:
      'Several tables, or one that is hard to get wrong. It writes the plan and waits for your yes before it builds.',
    ask: 'Plan the tables for our back office before we build anything.',
    does: [
      'Maps your entities and how they relate: customers have orders, orders have invoices.',
      'Writes one brief per table with the block it picked and the runner-up it rejected, and why.',
      'Lists the columns, filters and actions, and forecasts the row count where the table needs a server.',
      'Collects shared cells and links between tables, then proposes a build order and stops for approval.',
    ],
    gets: 'A table brief for each entity, saved as TABLE_PLAN.md if you want it. Every brief is later reused as the pick for the build, so nothing is decided twice.',
    file: 'skills/shad-table/references/planning.md',
    steps: ['Ask for a plan', 'Map entities', 'Write briefs', 'You approve'],
  },
  {
    slug: 'build',
    title: 'Build',
    to: '/ai-skill/build',
    tagline:
      'The original skill. It picks the block that already does most of the job, installs it, then adapts it until none of the demo is left.',
    ask: 'Add an orders table where ops can edit the status and it saves to our API.',
    does: [
      'Writes a requirements card and a style card from your code and the screens your app already has.',
      'Picks one block from the catalog, plus add-ons, and lists what is missing and what to delete.',
      'Installs it with the shadcn CLI after reading it with --view, never overwriting your own components.',
      'Replaces the demo with your type and API, wires every control to a real handler, then clicks each one to prove it works.',
    ],
    gets: 'A working table in your app, in your design, with a report: the fit map, how each control was checked, and what was built by hand.',
    file: 'skills/shad-table/SKILL.md',
    steps: ['Card', 'Pick', 'Install', 'Adapt', 'Verify'],
  },
  {
    slug: 'scale',
    title: 'Scale',
    to: '/ai-skill/scale',
    tagline:
      'A table that got slow, or data that is about to grow. It measures first, then fixes the cause instead of guessing.',
    ask: 'Our orders table is slow when we search. We have about 60k orders.',
    does: [
      'Measures rows in memory, rows in the DOM and the time from keystroke to updated rows.',
      'Audits the code for known causes: client-side filtering of huge arrays, unstable columns, requests inside cells.',
      'Climbs one rung at a time: memoize, paginate, server data, infinite feed, virtualized rows.',
      'Checks the API too: indexed sorts, a capped page size, cheap counts. Then measures again.',
    ],
    gets: 'A before and after table of real numbers, the findings it fixed, and the ones it left for you with the reason.',
    file: 'skills/shad-table/references/scaling.md',
    steps: ['Measure', 'Find causes', 'Pick a rung', 'Measure again'],
  },
]

export const modeBySlug = (slug: ModeSlug) =>
  modes.find((mode) => mode.slug === slug)!

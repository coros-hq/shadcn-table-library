<p align="center">
  <a href="https://www.shad-table.dev/">
    <img src="./.github/assets/banner.svg" alt="ShadTable: table components for shadcn/ui" />
  </a>
</p>

<p align="center">
  <a href="https://www.shad-table.dev/">Docs</a> ·
  <a href="https://www.shad-table.dev/ai-skill">Agent skill</a> ·
  <a href="./registry.json">Registry</a> ·
  <a href="./CONTRIBUTING.md">Contributing</a> ·
  <a href="https://www.shad-table.dev/migrate-v9">v8 → v9 migration</a>
</p>

# ShadTable

ShadTable is 54 table components for [shadcn/ui](https://ui.shadcn.com) and [TanStack Table](https://tanstack.com/table) v8 and v9: the hard ones, like server-side filtering, trees, pivots, spreadsheets, review queues and realtime editing. Each has a live demo, the full source and a "How it works" walkthrough, and installs on its own with `npx shadcn add`.

**Three ways in:** [browse the docs](https://www.shad-table.dev/), build one in the [Table Builder](https://www.shad-table.dev/builder) (add your columns or import them from a CSV or JSON sample, then copy the code), or let your agent pick one with the [agent skill](#agent-skill).

Live docs: https://www.shad-table.dev/

## Install a component

<p align="center">
  <img src="./.github/assets/banner-install.svg" alt="Install one table with the shadcn CLI" />
</p>

Every example is a [shadcn registry](https://ui.shadcn.com/docs/registry) item. Copy the install command shown above any example on the docs site, or run it directly:

```bash
npx shadcn add coros-hq/shadcn-table-library/tree-table
```

That is the GitHub shorthand: the CLI reads the item straight from this repo, and every item has a `-v9` twin there too (`coros-hq/shadcn-table-library/tree-table-v9`). The full URL does the same thing from the docs site, and is what the docs and the banner above show:

```bash
npx shadcn add https://www.shad-table.dev/r/tree-table.json
```

This drops the component's files into `components/tables/<name>/` in your project (respecting your own `components.json` aliases), installs its npm dependencies, pulls in any shadcn/ui primitives (`table`, `button`, `select`, ...) it needs, and adds any status colours it uses to your CSS (see [Theming](#theming)).

The full list of installable names is in [`registry.json`](./registry.json), and the published index is at https://www.shad-table.dev/r/registry.json.

## Agent skill

[`skills/shad-table`](./skills/shad-table) is an agent skill for Claude Code, Cursor, Codex and other agents that read `SKILL.md`. It does more than pick a table: it reads your data, plans the tables your app needs, builds them from the [catalog](./skills/shad-table/references/catalog.md) of all 54 blocks, and fixes them when they get slow.

<p align="center">
  <a href="https://www.shad-table.dev/ai-skill">
    <img src="./.github/assets/skill-demo.gif" alt="The Scale mode: the agent measures a slow 60k-row orders table, finds the causes, moves it to server paging and measures again" width="640" />
  </a>
</p>

```bash
npx skills add coros-hq/shadcn-table-library
```

Or copy `skills/shad-table/` into your project's `.claude/skills/` (or your agent's skills folder).

| Mode                                                         | You say                                           | You get                                                   |
| ------------------------------------------------------------ | ------------------------------------------------- | --------------------------------------------------------- |
| [Understand](https://www.shad-table.dev/ai-skill/understand) | "Here is `customers.csv`. How should we show it?" | Field roles, filters, sensitive columns, client or server |
| [Plan](https://www.shad-table.dev/ai-skill/plan)             | "Plan the tables for our back office."            | A brief per table, with a runner-up and a scale forecast  |
| [Build](https://www.shad-table.dev/ai-skill/build)           | "Add an orders table with inline status edits."   | The right block, installed and wired to your data         |
| [Scale](https://www.shad-table.dev/ai-skill/scale)           | "Search is slow on our 60k orders."               | Measured causes, a fix up the ladder, before and after    |

Still in development: please [open an issue](https://github.com/coros-hq/shadcn-table-library/issues/new) with feedback.

## TanStack Table v8 and v9

Every example ships for both major versions of `@tanstack/react-table`:

| Version | Install                                                      | Docs pages   |
| ------- | ------------------------------------------------------------ | ------------ |
| v8      | `npx shadcn add https://www.shad-table.dev/r/<name>.json`    | `/<page>`    |
| v9      | `npx shadcn add https://www.shad-table.dev/r/<name>-v9.json` | `/v9/<page>` |

The v8 items pin `@tanstack/react-table@^8.21.3` and the v9 items pin `^9.2.4`, so installing one never changes your major version by accident. Every component has a v9 registry item; 35 of the 54 docs pages also have a v9 version, and the **v8 / v9** switch in the docs top bar moves between the two. Pages without a v9 page are marked "v8 only" in the sidebar. Moving an existing table over? Read the [v8 → v9 migration guide](https://www.shad-table.dev/migrate-v9).

## Vue

Every docs page has a **React | Vue | Svelte** toggle on its preview. Picking Vue shows a port of the example written for `@tanstack/vue-table@^8` and [shadcn-vue](https://www.shadcn-vue.com); every example page except Realtime Collaboration has one, for v8 only. The Vue code is source only: there is no live Vue preview and no Vue registry items yet.

## Svelte

The same toggle also offers **Svelte**: Svelte 5 ports of the same examples (every page except Realtime Collaboration), written for [shadcn-svelte](https://www.shadcn-svelte.com), plus v9 ports on the pages that have a v9 version. The v8 ports use `@tanstack/table-core@^8`; `@tanstack/svelte-table` v8 only supports Svelte 3 and 4, so those ports drive table-core through a small runes adapter (`createSvelteTable`, `FlexRender`, `renderComponent`) that each Code tab shows next to the install commands. The v9 ports use the Svelte 5 native adapter (`@tanstack/svelte-table@^9`), so they install no helper files. There is no live Svelte preview, but every port installs with shadcn-svelte:

```bash
npx shadcn-svelte@latest add https://www.shad-table.dev/r/data-table-svelte.json      # TanStack Table v8
npx shadcn-svelte@latest add https://www.shad-table.dev/r/data-table-v9-svelte.json   # v9
npx shad-table add data-table        # picks the Svelte item in a shadcn-svelte project
```

Files land in `$lib/components/tables/<name>/`. The v8 ports also install the small adapter in `$lib/components/ui/data-table`, the v9 ports `$lib/table-v9-features.ts`. The `-svelte` items are listed in the [published index](https://www.shad-table.dev/r/registry.json); `registry:build` generates them from `src/components/svelte`.

## What's included

- **Data Table**: sortable, filterable, paginated, entirely client-side
- **SSR**: Pagination, Filter, and Sort + Filter + Pagination, resolved on the server through a route loader (needs TanStack Start), and TanStack Query Mutations (optimistic edits with rollback)
- **Advanced filters**: Toolbar Filter, Filter State Shape, Saved Views, Filter Toolbar, Params Filter (URL state with nuqs), Deployments, Logs (with a side-panel variant)
- **Structure / hierarchy**: Tree Table (org chart, product variants, and a one-child-per-parent table with a details card), Grouped, Pivot, Master-Detail
- **Interaction-heavy**: Tree Selection and Reorder, Reorderable rows, Editable, Resizable / Reorderable columns, Column Pinning, Inventory Allocation, Infinite Scroll, Excel-like spreadsheet, Permissions Matrix, CSV Import Review, Diff / Change Review, Schedule Matrix, Draft Rows, File Browser, Split Detail Panel, Bulk Actions Bar
- **Animated**: Animated Icons ([Iconimate](https://iconimate.app)), Live Status Indicators, Async Row Actions, Job Queue, Realtime Collaboration
- **Dashboard / analytics**: Summary / KPI, Comparison, Heatmap, Conditional Formatting, Production Dashboard, CRM Employees (with a multi-select variant), Cohort Retention, Anomaly Investigation (with a finance variant), Bank Transactions
- **Export / density variants**: Density & Export, Export Configuration, Export Selected Rows
- **States**: Loading (skeleton rows, refetch dimming), Empty (first use, no results), Error (panel, stale-data banner, retry)
- **Responsive**: Mobile Cards

## Theming

The components use only semantic tokens (`bg-background`, `text-muted-foreground`, `border`), so they take on your app's shadcn theme when installed.

Status colours are tokens too, not hard-coded Tailwind hues: `success`, `warning`, `info`, `destructive`, and `tag` for categories that aren't a status (a shift type, a file kind). Use them as `text-success`, `bg-warning/10`, `border-info/30` and so on. Each registry item declares the ones it uses as `cssVars`, so `shadcn add` writes them into your CSS with light and dark values. Override `--success`, `--warning`, `--info` or `--tag` to recolour every table at once.

To match the docs site's look, install the optional theme item, which sets the surfaces, accent and status colours:

```bash
npx shadcn add https://www.shad-table.dev/r/shadtable-theme.json
```

The docs site itself has a palette menu next to the ShadTable name: Graphite (the default, with Onyx in dark mode), ShadTable (orange and black), Parchment (with Midnight in dark mode) and Sepia (with Gruvbox in dark mode). Each palette works with the light/dark toggle. These palettes only change the docs site, not installed components.

## Local development

```bash
npm install
npm run dev
```

The docs site runs at `http://localhost:3000`.

Other scripts:

```bash
npm run build           # production build (prerenders the docs pages)
npm run typecheck       # tsc --noEmit
npm run test:unit       # smoke and integrity tests (Vitest + jsdom)
npm run test            # every Vitest project, including the Storybook stories
npm run lint            # eslint (advisory in CI)
npm run format          # prettier --write + eslint --fix
npm run check           # prettier --check
npm run storybook       # Storybook dev server
npm run seo:build       # regenerate public/sitemap.xml and the v9 part of public/llms.txt
```

## Tests and CI

`npm run test:unit` takes a few seconds and checks that:

- every example demo renders in React v8 and v9 without console errors
- every navigation link has a route, a v9 route where it should, a sitemap entry, and an `llms.txt` entry
- every registry item points at real files, pins the right TanStack Table major, declares every package and shadcn/ui primitive it imports, and only imports files that are installed with it
- the spreadsheet formula engine evaluates correctly, including its error cases
- the Table Builder generates valid TypeScript, including from imported CSV and JSON
- the logic behind the interaction-heavy and analytics examples (bulk actions, saved views, change review, schedules, realtime collaboration and others) behaves as documented

GitHub Actions runs the type check, unit tests, and build on every push and pull request, and reports lint results without blocking ([`ci.yml`](./.github/workflows/ci.yml)). Registry installs are checked separately ([`registry.yml`](./.github/workflows/registry.yml), below).

## Regenerating the registry

Registry item JSON files are generated from [`registry.json`](./registry.json) into `public/r/`, including the `-v9` twin of every table item (the `shadtable-theme` item is CSS variables only and has no twin). Run this after adding or editing a component so the served `/r/*.json` files stay in sync with source, and commit the result:

```bash
npm run registry:build
```

This also regenerates the agent skill's block catalog from `registry.json` and [`skills/shad-table/tags.json`](./skills/shad-table/tags.json). A new registry item needs a tags entry (when to use it, data shape, interactions), or the build fails.

Then check that every item installs and compiles in a clean project, using the real shadcn CLI (needs network access):

```bash
npm run registry:check                               # every item, about 4 minutes
npm run registry:check -- --only tree-table,tree-table-v9
```

CI runs the same check on pull requests that touch the registry or components, and weekly, since npm and shadcn change independently of this repo.

See [CONTRIBUTING.md](./CONTRIBUTING.md) for how to add a new table example.

## Stack

- [TanStack Start](https://tanstack.com/start) + [TanStack Router](https://tanstack.com/router) (file-based routing, SSR)
- [TanStack Table](https://tanstack.com/table) v8, with v9 variants of every example
- [shadcn/ui](https://ui.shadcn.com) (`new-york` style) on [Tailwind CSS v4](https://tailwindcss.com)
- [Rethink Sans](https://fonts.google.com/specimen/Rethink+Sans) for headings, [Onest](https://fonts.google.com/specimen/Onest) for text and [Geist Mono](https://vercel.com/font) for code, all self-hosted from `public/fonts`
- [@dnd-kit](https://dndkit.com) for drag-and-drop examples (row/column reordering, resizing)
- [Iconimate](https://iconimate.app) ([source](https://github.com/smammar100/Iconimate)) for the animated icon set, installed via its own `shadcn` registry
- [Vitest](https://vitest.dev) and [Testing Library](https://testing-library.com) for tests

## License

[MIT](./LICENSE) © coros-hq. You can copy, change and ship these components in your own projects, commercial or not, as long as the license notice stays with them.

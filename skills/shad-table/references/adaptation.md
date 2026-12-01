# Adapting a block

## Anatomy

Every block follows the same file roles, so adapting is the same walk each time:

| File                                                                                | Role                                                                               | Adapt by                                                                                                             |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `data.ts`                                                                           | demo entity type, mock rows, option lists (statuses, departments)                  | replace the type with the user's; delete the mock; derive option lists from real data or an enum the app already has |
| `columns.tsx`                                                                       | `ColumnDef[]`: accessors, headers, cell renderers, status → token maps, formatters | rewrite per field of the user's type; keep the block's cell styles as the pattern                                    |
| `data-table.tsx`                                                                    | `useReactTable` / `useTable` setup, state, row models, markup                      | keep; change props to the user's type, add/remove state and row models for kept/dropped features                     |
| `*.ts` helpers (`rules.ts`, `selection.ts`, `views.ts`, `formulas.ts`, `queue.ts`…) | pure logic for the block's feature                                                 | keep; retarget field names; swap simulated I/O (timers, `localStorage`, fake latency) for the app's real calls       |
| `index.tsx`, `*-demo.tsx`, `*-page.tsx`                                             | demo wrapper feeding mock data                                                     | delete; render `DataTable` from the user's page with real data                                                       |
| `features.ts` (v9 only)                                                             | TanStack Table v9 feature + row-model registration                                 | trim to the features the table keeps                                                                                 |

## Walk

1. **Type.** Point the generic at the user's entity (`ColumnDef<Order>`, `DataTable<Order>`). Let the typechecker list every place the demo type leaked.
2. **Data.** Wire the card's source:
   - client: pass rows as a prop from wherever the app already loads them.
   - server: copy `server-combined-table`'s approach: `manualPagination`, `manualSorting`, `manualFiltering`, `rowCount` from the API, table state lifted to the URL or the app's router, one fetch per state change. Its TanStack Start route loader is one implementation; use the app's router/fetch layer instead.
   - query: follow `query-mutations-table`'s `api.ts` + hooks with the app's real endpoints and query keys.
   - live: replace timers/simulators (`setInterval`, `presence.ts`, `queue.ts` ticks) with the app's socket, SSE or polling.
3. **Columns.** One column per field the user's task needs, in task order: identifier first, the decision-making fields next, actions last. Reuse the block's cell recipes (stacked text, badge, progress, sparkline, currency/date `Intl` formatters). Set `enableSorting` / `enableHiding` / filter fns per column deliberately.
4. **Statuses.** Map each of the user's states to `success | warning | info | destructive | tag | muted` tokens (`bg-success/10 text-success`), or to the app's own semantic colours when it names them differently. When the app already defines these variables, keep the app's values.
5. **Trim.** Delete each `dropped` feature in full: its state, toolbar control, column, helper file and unused imports. Then delete unused shadcn primitives from the install only if nothing else uses them.
6. **Gaps.** Build each gap in the block's own idiom: state in the table hook, controls in the toolbar, logic in a pure helper file.
7. **Primitives.** Every control is an app UI component, never raw HTML. Follow [Primitives](#primitives) below, for the block's own markup as much as for code you write.
8. **Look.** Apply the style card through [`design-match.md`](design-match.md) step 5: map each role the block uses (main action, selection, links, surfaces, row states, status) to the token the app's screens use, then match density, header style, radius and type.
9. **Copy.** Rewrite labels, placeholders, empty/error text and action names for the user's domain.

## Primitives

The app's `components/ui/*` are its design system: they carry its focus rings, sizes, radius and any local overrides (step 2 of design-match.md). The app is built on shadcn, so every control comes from shadcn: what `components/ui/` lacks, you **install**. A hand-styled native control, or a shadcn component bent into the wrong job (`<Input type="date">` opens the browser's own picker), skips the design system and looks foreign. Some blocks still contain native controls; replace them too.

### Component plan

Before writing any control, list every control the table needs (the block's, the add-ons', the gaps') and choose the shadcn component **for the interaction**, from the table below, not the closest one the app already has. Print the plan with the fit map:

```
control                   component            in components/ui?
ship date (cell edit)     Calendar + Popover   no → install
status (cell edit)        Select               yes
reply box                 Textarea             yes
```

Then install every missing one in a single call, `npx shadcn@latest add calendar popover` (shadcn-vue / shadcn-svelte CLIs for those ports), and confirm the files exist. Add only missing components: re-adding an existing one overwrites the app's customised copy, so answer no to any overwrite prompt. If an install fails (offline, registry error), stop and report it; never fall back to a native control.

Done when every control in the plan maps to a file in `components/ui/`.

### Interaction → component

| Interaction                                  | shadcn component                                                      | Recipe in a block                                               |
| -------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------- |
| action, icon button, sort header, row opener | `Button` (`ghost`, `outline`, `link`, `size="icon"`)                  | any                                                             |
| pick a date                                  | `Calendar` in a `Popover`, `Button` trigger (date picker)             | `DateField` in `draft-rows-table` `pickers.tsx`                 |
| pick a date range                            | `Calendar mode="range"` in a `Popover`                                | `DateRangeFilter` in `logs-table` `date-range-filter.tsx`       |
| pick one of a few options                    | `Select`                                                              | `split-detail-table` panel                                      |
| pick one of many, searchable                 | `Command` in a `Popover` (combobox)                                   | `faceted-filter.tsx` in `logs-table`                            |
| pick several                                 | `Command` + `Checkbox` items in a `Popover`                           | `multi-select-filter.tsx` in `crm-employees-multi-select-table` |
| text, search, number, file                   | `Input` (`type` text, search, number, file only)                      | any                                                             |
| long text                                    | `Textarea`                                                            | —                                                               |
| yes/no                                       | `Checkbox`, or `Switch` for a setting                                 | —                                                               |
| one of a set, all visible                    | `RadioGroup` or `ToggleGroup`                                         | —                                                               |
| value on a scale                             | `Slider`                                                              | —                                                               |
| view switch, filter strip                    | `Tabs` or `ToggleGroup`                                               | —                                                               |
| field label                                  | `Label`                                                               | —                                                               |
| modal, confirm                               | `Dialog`, `AlertDialog`                                               | `export-config-table`                                           |
| side drawer                                  | `Sheet` (a panel that pushes the table aside can stay a layout `div`) | —                                                               |
| row or toolbar menu                          | `DropdownMenu`                                                        | `saved-views-table`                                             |
| hover hint                                   | `Tooltip`                                                             | `permissions-matrix-table`                                      |
| progress                                     | `Progress`                                                            | —                                                               |
| divider                                      | `Separator`                                                           | —                                                               |
| show more                                    | `Collapsible`                                                         | —                                                               |
| table markup                                 | `Table`, `TableHeader`, `TableRow`, `TableHead`, `TableCell`          | any                                                             |
| pill                                         | `Badge`                                                               | any                                                             |
| loading placeholder                          | `Skeleton`                                                            | `loading-state-table`                                           |

There is no shadcn time or colour picker: use `Select` with time slots, or `Input` with a pattern, and name the choice in the report.

### Check

Done when both find nothing you haven't named in the report:

```bash
grep -rnE "<(button|input|select|textarea|label|table|thead|tbody|tr|th|td|dialog|details|progress|hr)\b" <table folder>
grep -rnE "type=[\"'{]+(date|datetime-local|month|week|time|color|range)" <table folder>
```

## Versions and frameworks

- **v8 vs v9.** Install the item matching the app's `@tanstack/react-table` major. Moving a block between versions: read https://www.shad-table.dev/migrate-v9.
- **Vue.** Ports use `@tanstack/vue-table@^8` and shadcn-vue, v8 only. Same roles under Vue names: `columns.ts`, `DataTable.vue`, feature components (`DataTableFilter.vue`), and a demo wrapper (`<Name>Table.vue`) to delete.
- **Svelte.** Svelte 5 ports use shadcn-svelte, same file roles as Vue. v8 ports drive `@tanstack/table-core@^8` through a runes adapter (`createSvelteTable`, `FlexRender`, `renderComponent`) in `src/components/svelte/shared/data-table/`; copy that folder too. v9 ports live under `src/components/svelte/v9/` and use `@tanstack/svelte-table@^9` directly.
- **Not on shadcn at all.** Keep the TanStack Table logic and helpers; swap the shadcn `ui/*` imports for the app's own table, button, input, select and badge components.

## Combining blocks

Install the primary. For each add-on, open its source, copy the borrowed file(s) next to the primary, then wire them into the primary's `data-table.tsx`: merge the table state, add the row model or option it needs, and mount its control. Delete the add-on's demo data and wrapper. Two full blocks side by side is the wrong result; one table that does both is the right one.

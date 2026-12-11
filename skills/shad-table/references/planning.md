# Plan the tables

Use when the user asks for a plan, has several entities, or the choice is big enough that building the wrong table would cost real time. The output is a **table brief** the user approves before any install.

## Table brief (one per table)

```
table:        <entity> list
purpose:      who uses it, to do what (one line)
primary:      <block> — why; runner-up <block> lost because <reason>
add-ons:      <block>: the borrowed piece
columns:      shown (in order, with role) | hidden by default | pinned
default sort: <field, direction>
filters:      <faceted / date range / search fields>
row actions:  <open, edit, delete, …> and what each calls
bulk actions: <only if selection is needed>
states:       empty (what next step it offers) · loading · error + retry
data:         source, expected rows now → in 12 months, who owns the endpoint
scale:        fine up to <n> rows; at <n> move to <server block>; see scaling.md
risks:        sensitive fields, mixed types, missing id, unknown API
```

Rules:

- **Name the runner-up.** A pick with no rejected alternative was not compared. Use `decision-guide.md` forks and `catalog.md` `avoid when`.
- **Forecast the size.** Ask for the row count today and in a year. If the forecast crosses ~10k, plan the server data layer now: retrofitting it later changes the API, the URL state and the filters.
- **Plan states and actions with the columns.** A table without an empty state or without real handlers is unfinished (adaptation.md, Wiring).
- **Cut.** Every feature in the brief traces to the task line. Features nobody asked for go under `dropped`.

## Several tables (an app)

Write a **map** first, then one brief per table.

```
entities:     <A>, <B>, <C> and how they relate (A has many B)
tables:       one line each: entity → block
shared:       cell components used by 2+ tables (status badge, user cell, money cell) → one file
links:        row of A → opens B filtered by A (route + query param), or master-detail inline
build order:  the table other tables link to first; the one with real data first
```

- Reuse one set of formatters and status colours across tables: the second table should cost far less than the first.
- Prefer one pattern for "open a record" across the app (side panel, route, or inline expand), taken from the block that does it (`decision-guide.md`, Detail views).
- Cross-links carry state in the URL (`params-filter-table`) so a link from A can open B already filtered.

## Output

1. Print the brief (or map + briefs) in the reply.
2. Offer to save it as `TABLE_PLAN.md` at the app root. Write the file only on a yes. Publish it elsewhere only when the user asks to share it.
3. **Stop and ask for approval.** On approval, each brief becomes the fit map for SKILL.md step 2; skip re-deriving it.
4. Build in the order the map gives, one table at a time, each through steps 3–5.

Done when every table has a brief with a named runner-up and a scale forecast, and the user has approved or changed it.

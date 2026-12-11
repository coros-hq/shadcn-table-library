# Scale a table

Use when a table is slow, rows are growing, an API is struggling, or before a launch. Works on any table, not only shad-table blocks. **Measure first, fix second, measure again**: a guessed fix is a failure even when it looks right.

## 1. Measure

Collect numbers before touching code. Use the app's own data, or a synthetic set 5× the expected size.

| Check                   | How                                                                        | Bad when                       |
| ----------------------- | -------------------------------------------------------------------------- | ------------------------------ |
| rows in memory          | `data.length` at runtime, or the API's page size                           | > ~10k on the client           |
| rows in the DOM         | `document.querySelectorAll('tbody tr').length` (Playwright)                | > ~100–200                     |
| interaction latency     | time from keypress in the search box (or a sort click) to the updated rows | > ~100 ms                      |
| renders per interaction | React Profiler / DevTools, count commits and what re-rendered              | whole table on every keystroke |
| payload                 | response size and time in the network panel                                | > ~1 MB, or slow first page    |
| requests                | count per page view and per scroll                                         | one per row or per cell        |

No browser tool? Say which numbers could not be measured, trace the code for the checks below, and label every finding "unmeasured".

## 2. Audit the code

Search the table's folder and its data layer. Each hit is a finding with a severity.

| Pattern to find                                                                         | Why it hurts                                            | Fix                                                                | Sev  |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------ | ---- |
| `getFilteredRowModel` / `getSortedRowModel` on an array that can pass ~10k              | every keystroke refilters everything on the main thread | server filtering/sorting: `manual*` flags, `server-combined-table` | high |
| `manualPagination` missing while the API pages                                          | only page 1 is ever filtered/sorted                     | wire `manualPagination` + `rowCount` from the response             | high |
| `columns` or `data` built inline in render (`columns={[...]}`, `data={rows.filter(…)}`) | new identity each render → full rebuild                 | `useMemo` / module-level columns; stable `data` reference          | high |
| `fetch`, `useQuery`, `useEffect` inside a cell renderer                                 | one request per row (N+1)                               | join in the list endpoint, or batch ids                            | high |
| all rows rendered, no virtualization, rows > ~200 visible                               | DOM size, scroll jank                                   | virtualize rows (below), or paginate                               | med  |
| `pageSize` of 500+ / "show all"                                                         | same as above, hidden behind a control                  | cap at 100; offer export instead                                   | med  |
| search `onChange` triggers fetch or filter directly                                     | request or refilter per keystroke                       | debounce 250–300 ms; `useDeferredValue` for client filters         | med  |
| heavy cell (charts, formatters built per render, `new Intl…` in a cell)                 | cost × rows × renders                                   | hoist formatters; `memo` the cell; sparkline as one SVG path       | med  |
| state in the URL absent on a server table                                               | refresh or share loses page/filter                      | `params-filter-table` pattern                                      | low  |
| export builds the file from rows in the browser                                         | memory spike, truncated export                          | server-side export (streamed), button hits an endpoint             | med  |

## 3. Pick the rung

Climb only as far as the measurements demand. Each rung keeps the block's UI and swaps the data layer; use the add-on recipes in `decision-guide.md`.

| Rung | When                                              | What changes                                                                            | Take from                   |
| ---- | ------------------------------------------------- | --------------------------------------------------------------------------------------- | --------------------------- |
| 0    | unstable props, N+1, no debounce                  | memoize, batch, debounce. No architecture change                                        | this file                   |
| 1    | 2k–10k rows, client table feels slow              | keep client mode, paginate (≤100/page), hoist formatters, hide heavy columns by default | the current block           |
| 2    | > ~10k rows, or the API already pages             | server paging + sorting + filtering, state ↔ URL ↔ fetch                                | `server-combined-table`     |
| 3    | feed-style, no page numbers, unknown total        | cursor paging, load on scroll                                                           | `infinite-scroll-table`     |
| 4    | many rows must be visible at once (logs, ledgers) | virtualize the row window (no block yet: see below)                                     | `@tanstack/react-virtual`   |
| 5    | live data on a big table                          | update rows in place by id, never refetch the page on each push                         | `live-status-table` pattern |

### Rung 4: virtualized rows (no catalog block)

The catalog has no virtualized block. Add `@tanstack/react-virtual` to the existing table (say so in the report: it is a dependency the catalog does not list, so get the user's yes first):

- Keep the scroll container at a fixed height; `useVirtualizer({ count: rows.length, estimateSize: () => <row px>, overscan: 8, getScrollElement })`.
- Render a spacer for the offset and only `getVirtualItems()` rows; keep `<table>` semantics (`aria-rowcount`, `aria-rowindex`) so screen readers still get the size.
- Fixed row height only. Expandable or wrapping rows need measured sizes (`measureElement`) and cost more: prefer a side panel for details.
- Sticky header and pinned columns stay on the container, not on rows.

## 4. Server side (when the API is yours)

Check these in the endpoint, not only the table:

- **Paging**: cursor (`after=<id>`) for feeds and large sets; offset only when users jump to page N and the set is small enough that deep offsets stay fast.
- **Sorting**: allowlist of sortable columns, each backed by an index. A sort on an unindexed column is the usual cause of "page 1 is fast, sorting is slow".
- **Filtering**: validate and allowlist params; every filter combination users actually use should hit an index.
- **Counts**: `COUNT(*)` on big filtered sets is expensive. Use an estimate, cap it ("10,000+"), or skip totals for feeds.
- **Payload**: return only the columns the table shows; fetch the full record when a row opens.
- **Limits**: enforce a max page size server-side; never trust the client's `pageSize`.

## 5. Verify

Repeat the section 1 measurements on the same data. Report a before/after table, the findings fixed and the ones left (with why). A fix with no measured change is reported as "no effect", not as done. Then run the normal verify step (SKILL.md step 5): scaling must not break any control in the interaction map.

Done when each high finding is fixed or explicitly accepted by the user, and before/after numbers are in the report.

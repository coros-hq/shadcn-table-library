# Decision guide

Use after reading `catalog.md`. Walk the forks in order; the first fork that matches names the **primary**. Then check the tie-breaks for its cluster and the add-on recipes.

## Forks

1. **Task is a workflow, not a list?** Match it directly:
   import a file → `csv-import-table` · review proposed changes → `change-review-table` · work a queue item by item → `split-detail-table` · enter several new rows → `draft-rows-table` · browse folders → `file-browser-table` · watch jobs → `job-queue-table` · watch services → `live-status-table` · grant access → `permissions-matrix-table` · schedule people → `schedule-matrix-table` · multiplayer editing → `realtime-collab-table` · read a bank statement → `transactions-table` · act on many selected rows at once → `bulk-actions-table`.
2. **Shape is not flat?**
   tree → `tree-table` family · fixed grouping → `grouped-table` · user-chosen dimensions → `pivot-table` · numeric matrix → `heatmap-table` · cohorts → `cohort-retention-table` · entities as columns → `comparison-table` · nested different entity → `master-detail-table`.
3. **Analysis of metrics?** sparkline + delta → `kpi-table` · expected ranges → `anomaly-investigation-table` (finance → `-finance-`) · threshold colouring → `conditional-formatting-table` · all of that on an ops board → `production-dashboard-table`.
4. **Core is editing?** see the editing tie-break.
5. **Events or history?** `logs-table` / `logs-table-side-panel` / `deployments-table`.
6. **People or entity directory?** `crm-employees-table` (multi-value filters → `crm-employees-multi-select-table`).
7. **Otherwise** `data-table`, or `server-combined-table` when source is server.

## Tie-breaks

**Editing**

| Need                                                 | Block                        |
| ---------------------------------------------------- | ---------------------------- |
| a few cells, local save, undo                        | `editable-table`             |
| saves go to an API, app has / accepts TanStack Query | `query-mutations-table`      |
| Excel behaviour: arrows, ranges, paste, formulas     | `spreadsheet-table`          |
| derived columns recompute from edits                 | `inventory-allocation-table` |
| new rows, batch save                                 | `draft-rows-table`           |

**Detail views**

| Need                              | Block                                                      |
| --------------------------------- | ---------------------------------------------------------- |
| read-only full record inline      | `logs-table` (expand) or `master-detail-table` (sub-table) |
| read-only, step through records   | `logs-table-side-panel`                                    |
| edit the record beside the list   | `split-detail-table`                                       |
| one child per parent, card beside | `tree-table-detail-card`                                   |

**Server vs client**: client blocks hold every row in memory (the data profile's `card.source` gives the row count; for a table that is already slow, [`scaling.md`](scaling.md) picks the rung). Above ~10k rows, or when the API pages, keep the primary block's UI and take the data layer from `server-combined-table` (jump to page N, totals) or `infinite-scroll-table` (feeds, no totals). Combine with `query-mutations-table` when edits also go to the API.

**Selection**: export only → `export-selected-table` · act on rows → `bulk-actions-table` · hierarchical → `tree-table-selection`.

**Filtering** (source-only patterns in the catalog): a few dropdowns → `toolbar-filter-table` · chips + multi-select + date range → `filter-state-shape-table` · operators driven by column meta → `filter-toolbar-table` · shareable URL → `params-filter-table` · named views as tabs → `saved-views-table`.

**Export**: current view in one click → `density-export-table` · choose columns/filters first → `export-config-table` · picked rows → `export-selected-table`.

## Add-on recipes

Borrow the named piece into the primary; leave the rest of the add-on behind.

| Add                        | Borrow                                                           | From                                                                                               |
| -------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| async data states          | `EmptyState`, `ErrorState`, skeleton rows                        | `empty-state-table`, `error-state-table`, `loading-state-table` (add all three to any async table) |
| server data                | `manualPagination/Sorting/Filtering`, state ↔ URL ↔ fetch wiring | `server-combined-table`                                                                            |
| feed loading               | `use-infinite-rows.ts` + sentinel row                            | `infinite-scroll-table`                                                                            |
| API edits                  | `api.ts` / `use-*.ts` mutation hooks, per-row saving state       | `query-mutations-table`                                                                            |
| bulk actions               | `selection.ts` + `bulk-actions-bar.tsx`                          | `bulk-actions-table`                                                                               |
| saved views                | `views.ts` + `view-tabs.tsx`                                     | `saved-views-table`                                                                                |
| multi-select facets        | `faceted-filter.tsx` / `multi-select-filter.tsx`                 | `logs-table` / `crm-employees-multi-select-table`                                                  |
| date range filter          | `date-range-filter.tsx`                                          | `logs-table`                                                                                       |
| rule colouring             | `rules.ts`                                                       | `conditional-formatting-table`                                                                     |
| sparkline / progress cells | `sparkline.tsx`, `progress-bar.tsx`                              | `kpi-table`, `production-dashboard-table`                                                          |
| phones                     | container-query card CSS in `data-table.tsx`                     | `mobile-cards-table`                                                                               |
| frozen columns             | `columnPinning` state + sticky cell styles                       | `column-pinning-table`                                                                             |
| user column layout         | sizing + dnd header                                              | `resizable-reorderable-columns-table`                                                              |
| export                     | `export.ts` (+ `export-dialog.tsx`)                              | `density-export-table` / `export-config-table`                                                     |
| API row actions            | `action-buttons.tsx`                                             | `async-actions-table`                                                                              |

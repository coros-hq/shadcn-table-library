# Understand the data

Run before the requirements card whenever the user has a file, a sample API response, or a schema. Fill the card from what the data **is**, then ask only what the data can't say.

## Run the profiler

```
node <skill>/scripts/profile-data.cjs <file> [--text]
```

Accepts `.csv .tsv .json .ndjson` (rows) and `.ts .prisma .sql` (a type, model or table: fields only). It runs locally, prints no raw rows, and masks free-form values. Never paste the user's rows into a prompt, a URL, or any outside service to "understand" them.

No file? Read the real type, schema or API route in the codebase and profile that. No schema either: ask the user for one example record, and say that sizes are unknown.

## Read the result

| Output                   | Fills          | How                                                                                         |
| ------------------------ | -------------- | ------------------------------------------------------------------------------------------- |
| `fields[].type` + `role` | `entity`       | one column per field the user cares about; skip ids and internals unless they need them     |
| `card.source`            | `source/size`  | rows above ~10k, or an API that pages, means server (decision-guide.md, "Server vs client") |
| `card.shape`             | `shape`        | the profiler only spots tree and ledger hints; confirm anything other than flat             |
| `card.facetedFilters`    | `interactions` | low-cardinality status/boolean fields become faceted filters                                |
| `card.dateFilters`       | `interactions` | date range filter, default sort newest first                                                |
| `card.searchFields`      | `interactions` | what the search box should match                                                            |
| `card.rowIdCandidates`   | `getRowId`     | none found: ask which field is stable before selection, edits or URL state                  |
| `card.sensitive`         | design         | personal data: ask about masking, export and logging                                        |
| `card.warnings`          | adapt          | each one becomes a task: clean the type, add an empty-cell style, pick a key                |

The profile is a **sample**. Say so when the sample is small ("3 rows: sizes and cardinalities are guesses").

## Role → column

| Role                 | Cell                                                 | Filter                | Notes                                                                    |
| -------------------- | ---------------------------------------------------- | --------------------- | ------------------------------------------------------------------------ |
| `id`                 | monospace, short, copy on click                      | search only           | hidden by default unless users quote it                                  |
| `person`             | avatar + name; email as muted second line            | search                | one column, not two                                                      |
| `email` `phone`      | plain text, `mailto:` / `tel:` link                  | search                |                                                                          |
| `url`                | host only, opens in a new tab                        | none                  |                                                                          |
| `status`             | `Badge` (colours from the status tokens)             | faceted (≤12 values)  | sort by workflow order, not alphabet                                     |
| `boolean`            | check icon, or `Switch` when editable                | yes/no                |                                                                          |
| `currency`           | right-aligned, tabular numerals, `Intl.NumberFormat` | range                 | header right-aligned too; footer total when useful                       |
| `percent`            | number + thin bar                                    | range                 | store 0–1 or 0–100? check `min`/`max` before formatting                  |
| `number`             | right-aligned, tabular numerals                      | range                 |                                                                          |
| `date`               | relative for recent, absolute on hover               | date range            | check `from`/`to`: a one-month span needs no year                        |
| `tags`               | up to 2 badges + "+n"                                | multi-select          |                                                                          |
| `text-long`          | truncate to 1–2 lines, full text on expand           | search                | never a fixed-width wrap in a dense table                                |
| `text` `text-unique` | plain text                                           | search                | `text-unique` is probably a name or key: make it the sticky first column |
| `geo`                | plain text; country as flag + name                   | faceted if few values |                                                                          |
| `nested`             | do not render raw; pick the one sub-field            | none                  | or plan a `master-detail-table`                                          |
| `mixed`              | **stop**: clean the field, then re-profile           | none                  | sorting a mixed column gives wrong order                                 |

## Column budget

Show 5–8 columns by default. Rank fields by what the user does with the table (task line), put the rest behind the column-visibility menu, and name which ones were hidden. A field with `nullRate` above 0.5 is hidden by default.

Done when every card line cites a profile field or is marked "unknown, defaulting to X".

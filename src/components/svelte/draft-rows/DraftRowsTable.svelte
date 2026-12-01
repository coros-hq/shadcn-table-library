<script lang="ts">
  import type { Snippet } from 'svelte'
  import { getCoreRowModel } from '@tanstack/table-core'
  import {
    FlexRender,
    createSvelteTable,
  } from '$lib/components/ui/data-table/index.js'
  import * as Table from '$lib/components/ui/table/index.js'
  import { cn } from '$lib/utils.js'
  import { columns } from './columns'
  import type { DraftMeta, Row } from './types'

  let {
    rows,
    meta,
    fresh,
    footer,
  }: {
    rows: Row[]
    meta: DraftMeta
    /** Ids of rows that were just saved, highlighted for a moment */
    fresh: Set<string>
    /** The "Add row" line under the last row */
    footer: Snippet
  } = $props()

  const table = createSvelteTable({
    get data() {
      return rows
    },
    columns,
    // Stable ids keep each input, and the focus in it, across keystrokes
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
    get meta() {
      return meta
    },
  })

  // Fixed widths, so each draft control fills its column and the saved
  // values above it line up with the text inside the control
  const widths: Record<string, string> = {
    date: 'w-36',
    category: 'w-40',
    amount: 'w-32',
    actions: 'w-36',
  }

  // A control's padding plus its border: saved text and headers sit this far
  // in, so they start where the text in a draft control does
  const inset = 'px-[17px]'

  // The left edge says what state a draft row is in
  function edge(row: Row) {
    if (row.kind !== 'draft') return null
    if (Object.keys(meta.shownErrors(row.id)).length)
      return 'shadow-[inset_3px_0_0_var(--destructive)]'
    if (meta.duplicates.has(row.id))
      return 'shadow-[inset_3px_0_0_var(--warning)]'
    return 'shadow-[inset_3px_0_0_var(--info)]'
  }
</script>

<Table.Root class="min-w-[680px] table-fixed">
    <Table.Header>
      {#each table.getHeaderGroups() as group (group.id)}
        <Table.Row class="hover:bg-transparent">
          {#each group.headers as header (header.id)}
            <Table.Head
              class={cn(
                widths[header.column.id],
                header.column.id !== 'actions' && inset,
              )}
            >
              <FlexRender
                content={header.column.columnDef.header}
                context={header.getContext()}
              />
            </Table.Head>
          {/each}
        </Table.Row>
      {/each}
    </Table.Header>
    <Table.Body>
      {#each table.getRowModel().rows as row (row.id)}
        {@const draft = row.original.kind === 'draft'}
        <Table.Row
          data-kind={row.original.kind}
          class={cn(
            'transition-colors duration-1000',
            draft &&
              'bg-info/[0.06] hover:bg-info/10',
            fresh.has(row.id) && 'bg-success/10',
          )}
        >
          {#each row.getVisibleCells() as cell, i (cell.id)}
            <Table.Cell
              class={cn(
                draft ? 'py-1.5 align-top' : 'h-11 truncate',
                !draft && cell.column.id !== 'actions' && inset,
                i === 0 && edge(row.original),
              )}
            >
              <FlexRender
                content={cell.column.columnDef.cell}
                context={cell.getContext()}
              />
            </Table.Cell>
          {/each}
        </Table.Row>
      {/each}
    </Table.Body>
    <Table.Footer class="bg-transparent font-normal">
      <Table.Row class="hover:bg-transparent">
        <Table.Cell colspan={columns.length} class="px-2 py-1.5">
          {@render footer()}
        </Table.Cell>
      </Table.Row>
    </Table.Footer>
</Table.Root>

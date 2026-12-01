<script lang="ts">
  import ArrowDown from '@lucide/svelte/icons/arrow-down'
  import ArrowUp from '@lucide/svelte/icons/arrow-up'
  import type { Column } from '@tanstack/table-core'
  import type { Issue } from './data'

  let {
    column,
    label,
    align = 'left',
  }: { column: Column<Issue>; label: string; align?: 'left' | 'right' } =
    $props()

  const sorted = $derived(column.getIsSorted())
</script>

<div class={align === 'right' ? 'text-right' : undefined}>
  <button
    type="button"
    onclick={column.getToggleSortingHandler()}
    class="-mx-1 inline-flex items-center gap-1 rounded px-1 hover:text-foreground"
  >
    {label}
    {#if sorted === 'asc'}<ArrowUp class="size-3.5" />{/if}
    {#if sorted === 'desc'}<ArrowDown class="size-3.5" />{/if}
    <span class="sr-only">
      {sorted ? `, sorted ${sorted === 'asc' ? 'ascending' : 'descending'}` : ''}
    </span>
  </button>
</div>

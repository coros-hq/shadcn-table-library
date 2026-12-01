<script lang="ts">
  import { cn } from '$lib/utils.js'
  import type { LedgerRow } from './ledger'
  import { money } from './ledger'

  let {
    cents,
    row,
    credit = false,
  }: { cents: number; row: LedgerRow; credit?: boolean } = $props()
</script>

<span
  class={cn(
    'block text-right whitespace-nowrap tabular-nums',
    credit && 'text-success',
    row.status === 'pending' && 'text-muted-foreground',
  )}
>
  {credit ? '+' : ''}{money(cents)}
</span>

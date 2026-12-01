<script lang="ts">
  import type { LedgerRow } from './ledger'

  let { row }: { row: LedgerRow } = $props()
</script>

<div class="min-w-0">
  <div class="truncate font-medium">{row.description}</div>
  <div class="truncate text-xs text-muted-foreground">{row.category}</div>
</div>

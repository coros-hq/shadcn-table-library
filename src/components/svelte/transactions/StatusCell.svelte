<script lang="ts">
  import Check from '@lucide/svelte/icons/check'
  import Clock from '@lucide/svelte/icons/clock'
  import type { TransactionStatus } from './data'

  let { status }: { status: TransactionStatus } = $props()
</script>

{#if status === 'pending'}
  <span
    class="inline-flex items-center gap-1 rounded-md border border-dashed border-warning/60 px-1.5 py-0.5 text-xs text-warning"
  >
    <Clock aria-hidden="true" class="size-3" />
    Pending
  </span>
{:else}
  <span class="inline-flex items-center gap-1 text-xs text-muted-foreground">
    <Check aria-hidden="true" class="size-3" />
    Cleared
  </span>
{/if}

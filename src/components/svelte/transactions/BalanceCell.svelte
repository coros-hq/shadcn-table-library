<script lang="ts">
  import { cn } from '$lib/utils.js'
  import { money } from './ledger'

  let { balance }: { balance: number | null } = $props()
</script>

{#if balance === null}
  <span
    class="block text-right text-muted-foreground"
    title="Pending: not in the balance until it clears"
  >
    —<span class="sr-only">not in the balance until it clears</span>
  </span>
{:else}
  <span
    class={cn(
      'block text-right whitespace-nowrap tabular-nums',
      balance < 0 && 'text-destructive',
    )}
  >
    {money(balance)}
  </span>
{/if}

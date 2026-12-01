<script lang="ts">
  import Bell from '@lucide/svelte/icons/bell'
  import Plus from '@lucide/svelte/icons/plus'
  import { Button } from '$lib/components/ui/button/index.js'
  import { cn } from '$lib/utils.js'

  let { name }: { name: string } = $props()

  let added = $state(false)
  let watching = $state(false)
</script>

<div class="flex items-center justify-end gap-1.5">
  <Button
    type="button"
    variant="outline"
    size="icon"
    aria-pressed={added}
    aria-label="{added ? 'Remove' : 'Add'} {name} {added ? 'from' : 'to'} the purchase order"
    class={cn(
      'size-7 rounded-full text-warning hover:text-warning',
      added && 'border-warning bg-warning/10',
    )}
    onclick={() => (added = !added)}
  >
    <Plus class={cn('size-4 transition-transform', added && 'rotate-45')} />
  </Button>
  <Button
    type="button"
    variant="ghost"
    size="icon"
    aria-pressed={watching}
    aria-label="{watching ? 'Stop watching' : 'Watch'} stock of {name}"
    class="size-7 text-warning hover:text-warning"
    onclick={() => (watching = !watching)}
  >
    <Bell class={cn('size-4', watching && 'fill-current')} />
  </Button>
</div>

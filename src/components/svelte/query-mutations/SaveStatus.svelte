<script lang="ts">
  import AlertCircle from '@lucide/svelte/icons/circle-alert'
  import Loader2 from '@lucide/svelte/icons/loader-circle'
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw'
  import { Button } from '$lib/components/ui/button/index.js'
  import type { RowSave, UpdateVars } from './use-projects.svelte'

  let {
    save,
    onretry,
  }: { save: RowSave | undefined; onretry: (vars: UpdateVars) => void } =
    $props()
</script>

<div aria-live="polite" class="w-80 text-sm">
  {#if save?.state === 'saving'}
    <span class="flex items-center gap-1.5 text-muted-foreground">
      <Loader2 class="size-3.5 animate-spin motion-reduce:animate-none" />
      Saving…
    </span>
  {:else if save?.state === 'error'}
    {@const vars = save.vars}
    <span class="flex items-center gap-2">
      <span class="flex min-w-0 items-center gap-1.5 text-destructive">
        <AlertCircle class="size-3.5 shrink-0" />
        <span class="truncate" title={save.message}>{save.message}</span>
      </span>
      <Button
        type="button"
        variant="ghost"
        size="xs"
        onclick={() => onretry(vars)}
      >
        <RotateCcw />
        Retry
      </Button>
    </span>
  {/if}
</div>

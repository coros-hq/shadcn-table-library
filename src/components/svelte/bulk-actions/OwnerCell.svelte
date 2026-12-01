<script lang="ts">
  import { cn } from '$lib/utils.js'
  import { initials } from './styles'

  let { owner }: { owner: string | null } = $props()
</script>

<span
  class={cn(
    'flex items-center gap-2 whitespace-nowrap',
    !owner && 'text-muted-foreground',
  )}
>
  <span
    aria-hidden="true"
    class={cn(
      'flex size-6 items-center justify-center rounded-full border text-[10px] font-medium',
      owner ? 'bg-muted' : 'border-dashed',
    )}
  >
    {owner ? initials(owner) : ''}
  </span>
  {owner ?? 'Unassigned'}
</span>

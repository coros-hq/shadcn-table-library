<script lang="ts">
  import { cn } from '$lib/utils.js'

  const priorityDot: Record<string, string> = {
    Urgent: 'bg-destructive',
    High: 'bg-warning',
    Medium: 'bg-info',
    Low: 'bg-muted-foreground/40',
  }

  let { priority }: { priority: string } = $props()
</script>

<span class="flex items-center gap-1.5 whitespace-nowrap">
  <span aria-hidden="true" class={cn('size-2 rounded-full', priorityDot[priority])}
  ></span>
  {priority}
</span>

<script lang="ts">
  import { Badge } from '$lib/components/ui/badge/index.js'
  import { cn } from '$lib/utils.js'
  import type { StockStatus } from './formulas'

  const statusStyles: Record<StockStatus, string> = {
    Short: 'bg-destructive/10 text-destructive',
    Reorder: 'bg-warning/10 text-warning',
    Healthy: 'bg-success/10 text-success',
  }

  let { status }: { status: StockStatus } = $props()
</script>

<Badge variant="outline" class={cn('border-transparent', statusStyles[status])}>
  {status}
</Badge>

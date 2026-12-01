<script lang="ts">
  import { Badge } from '$lib/components/ui/badge/index.js'
  import { cn } from '$lib/utils.js'
  import type { TransactionStatus } from './data'

  const statusStyle: Record<TransactionStatus, string> = {
    paid: 'bg-success/10 text-success',
    pending: 'bg-warning/10 text-warning',
    refunded: 'bg-info/10 text-info',
    failed: 'bg-destructive/10 text-destructive',
  }

  let { status }: { status: TransactionStatus } = $props()
</script>

<Badge variant="secondary" class={cn('capitalize', statusStyle[status])}>
  {status}
</Badge>

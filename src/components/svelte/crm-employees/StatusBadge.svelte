<script lang="ts">
  import { Badge } from '$lib/components/ui/badge/index.js'
  import { cn } from '$lib/utils.js'
  import type { EmployeeStatus } from './data'

  const statusClassName: Record<EmployeeStatus, string> = {
    Active:
      'bg-success/10 text-success',
    Remote: 'bg-info/10 text-info',
    'On leave':
      'bg-warning/10 text-warning',
    Probation:
      'bg-warning/10 text-warning',
  }

  let { status }: { status: EmployeeStatus } = $props()
</script>

<Badge variant="outline" class={cn('border-transparent', statusClassName[status])}>
  {status}
</Badge>

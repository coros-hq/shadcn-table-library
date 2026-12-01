<script lang="ts">
  import { cn } from '$lib/utils.js'
  import type { Department } from './data'

  const departmentDot: Record<Department, string> = {
    Engineering: 'bg-info',
    Design: 'bg-destructive',
    Sales: 'bg-success',
    Marketing: 'bg-warning',
    Finance: 'bg-success',
    'People Ops': 'bg-tag',
    Support: 'bg-warning',
  }

  let { role, department }: { role: string; department: Department } = $props()
</script>

<div>
  <p>{role}</p>
  <p class="flex items-center gap-1.5 text-xs text-muted-foreground">
    <span aria-hidden="true" class={cn('size-1.5 rounded-full', departmentDot[department])}></span>
    {department}
  </p>
</div>

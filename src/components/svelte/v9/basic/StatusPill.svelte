<script lang="ts">
  // One hue per meaning, and the label always carries the status too
  const statusStyle: Record<string, string> = {
    Active: 'bg-success/10 text-success',
    Pending: 'bg-warning/10 text-warning',
    Inactive: 'bg-muted text-muted-foreground',
  }

  let { status }: { status: string } = $props()
</script>

<span
  class="inline-flex rounded-full px-2 py-0.5 text-xs font-medium {statusStyle[status] ?? 'bg-muted text-muted-foreground'}"
>
  {status}
</span>

<script lang="ts">
  import type { Lead } from './data'

  let { lead }: { lead: Lead } = $props()
</script>

<div class="min-w-0">
  <div class="truncate font-medium">{lead.name}</div>
  <div class="truncate text-xs text-muted-foreground">{lead.company}</div>
</div>

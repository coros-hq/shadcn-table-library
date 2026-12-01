<script lang="ts">
  import { Badge } from '$lib/components/ui/badge/index.js'
  import type { LeadStatus } from './data'
  import { statusLabel, statusStyle } from './styles'

  let { status }: { status: LeadStatus } = $props()
</script>

<Badge variant="outline" class={statusStyle[status]}>{statusLabel(status)}</Badge>

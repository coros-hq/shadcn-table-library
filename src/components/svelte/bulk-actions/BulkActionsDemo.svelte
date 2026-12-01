<script lang="ts">
  import BulkActionsTable from './BulkActionsTable.svelte'
  import { columns } from './columns'
  import { generateLeads } from './data'

  const leads = generateLeads()
</script>

<BulkActionsTable {columns} data={leads} />

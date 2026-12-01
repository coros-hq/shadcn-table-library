<script lang="ts">
  import { QueryClient, QueryClientProvider } from '@tanstack/svelte-query'
  import { createProjectsApi } from './api'
  import ProjectsTable from './ProjectsTable.svelte'

  /**
   * Your app most likely has a QueryClientProvider in its root layout
   * already; if so, render <ProjectsTable /> on its own and drop the
   * provider here.
   */
  let { latency }: { latency?: number } = $props()

  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000 } },
  })
  // svelte-ignore state_referenced_locally
  const api = createProjectsApi({ latency })
</script>

<QueryClientProvider {client}>
  <ProjectsTable {api} />
</QueryClientProvider>

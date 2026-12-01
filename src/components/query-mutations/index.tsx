'use client'

import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createProjectsApi } from './api'
import { ProjectsTable } from './data-table'

/**
 * Your app most likely has a QueryClientProvider at its root already; if so,
 * render <ProjectsTable /> on its own and drop the provider here.
 */
export function QueryMutationsDemo({ latency }: { latency?: number }) {
  const [client] = useState(
    () =>
      new QueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } }),
  )
  const [api] = useState(() => createProjectsApi({ latency }))

  return (
    <QueryClientProvider client={client}>
      <ProjectsTable api={api} />
    </QueryClientProvider>
  )
}

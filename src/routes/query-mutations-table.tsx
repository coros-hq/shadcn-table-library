import { createFileRoute } from '@tanstack/react-router'
import { QueryMutationsTablePage } from '#/components/query-mutations/query-mutations-table-page'

export const Route = createFileRoute('/query-mutations-table')({
  head: () => ({
    meta: [
      { title: 'Shadcn Table with TanStack Query Mutations — ShadTable' },
      {
        name: 'description',
        content:
          'Inline table edits with TanStack Query and shadcn/ui: optimistic updates, per-row saving states, rollback on error and cache invalidation.',
      },
      {
        property: 'og:title',
        content: 'Shadcn Table with TanStack Query Mutations — ShadTable',
      },
      {
        property: 'og:description',
        content:
          'Edit a cell and it updates at once; the row shows Saving…, rolls back with Retry if the server says no, and the list refetches when saves settle.',
      },
      {
        'script:ld+json': {
          '@context': 'https://schema.org',
          '@type': 'SoftwareSourceCode',
          name: 'TanStack Query Mutations Table',
          description:
            'A TanStack Table whose inline edits are saved with TanStack Query mutations, with optimistic updates and per-row rollback.',
          codeRepository: 'https://github.com/coros-hq/shadcn-table-library',
          programmingLanguage: 'TypeScript',
          url: 'https://www.shad-table.dev/query-mutations-table',
          isAccessibleForFree: true,
          author: {
            '@type': 'Organization',
            name: 'coros-hq',
            url: 'https://github.com/coros-hq',
          },
        },
      },
    ],
    links: [
      {
        rel: 'canonical',
        href: 'https://www.shad-table.dev/query-mutations-table',
      },
    ],
  }),
  component: QueryMutationsTablePage,
})

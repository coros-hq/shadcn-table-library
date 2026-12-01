import { createFileRoute } from '@tanstack/react-router'
import { BulkActionsTablePage } from '#/components/bulk-actions/bulk-actions-table-page'

export const Route = createFileRoute('/bulk-actions-table')({
  head: () => ({
    meta: [
      { title: 'Shadcn Table with Bulk Actions Bar — ShadTable' },
      {
        name: 'description',
        content:
          'Bulk actions for shadcn/ui and TanStack Table: a floating bar to assign, change status or delete selected rows with undo, or select all matching.',
      },
      {
        property: 'og:title',
        content: 'Shadcn Table with Bulk Actions Bar — ShadTable',
      },
      {
        property: 'og:description',
        content:
          'Select rows and a floating toolbar appears: assign an owner, change status, delete with undo, or extend the selection to all 1,240 matching rows.',
      },
      {
        'script:ld+json': {
          '@context': 'https://schema.org',
          '@type': 'SoftwareSourceCode',
          name: 'Bulk Actions Table',
          description:
            'A table with a floating bulk actions bar that acts on the selected rows, or on every row matching the filter, with undo.',
          codeRepository: 'https://github.com/coros-hq/shadcn-table-library',
          programmingLanguage: 'TypeScript',
          url: 'https://www.shad-table.dev/bulk-actions-table',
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
        href: 'https://www.shad-table.dev/bulk-actions-table',
      },
    ],
  }),
  component: BulkActionsTablePage,
})

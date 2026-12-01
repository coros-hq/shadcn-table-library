import { createFileRoute } from '@tanstack/react-router'
import { SavedViewsTablePage } from '#/components/saved-views/saved-views-table-page'

export const Route = createFileRoute('/saved-views-table')({
  head: () => ({
    meta: [
      { title: 'Shadcn Table with Saved Views — ShadTable' },
      {
        name: 'description',
        content:
          'Saved views for shadcn/ui and TanStack Table: tabs that store filters, sort, visible columns and density, with Save as view and unsaved changes.',
      },
      {
        property: 'og:title',
        content: 'Shadcn Table with Saved Views — ShadTable',
      },
      {
        property: 'og:description',
        content:
          'Linear-style view tabs: My open, High priority, Archived and your own, each remembering filters, sort, columns and density.',
      },
      {
        'script:ld+json': {
          '@context': 'https://schema.org',
          '@type': 'SoftwareSourceCode',
          name: 'Saved Views Table',
          description:
            'A table with saved views: tabs that store and restore filters, sorting, column visibility and density.',
          codeRepository: 'https://github.com/coros-hq/shadcn-table-library',
          programmingLanguage: 'TypeScript',
          url: 'https://www.shad-table.dev/saved-views-table',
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
        href: 'https://www.shad-table.dev/saved-views-table',
      },
    ],
  }),
  component: SavedViewsTablePage,
})

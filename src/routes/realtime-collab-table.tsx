import { createFileRoute } from '@tanstack/react-router'
import { RealtimeCollabTablePage } from '#/components/realtime-collab/realtime-collab-table-page'

export const Route = createFileRoute('/realtime-collab-table')({
  head: () => ({
    meta: [
      { title: 'Shadcn Realtime Collaborative Table — ShadTable' },
      {
        name: 'description',
        content:
          'Realtime collaborative table for shadcn/ui and TanStack Table: live cursors, other people’s selected cells, cell locks and rows that light up on edit.',
      },
      {
        property: 'og:title',
        content: 'Shadcn Realtime Collaborative Table — ShadTable',
      },
      {
        property: 'og:description',
        content:
          'A table several people edit at once: their cursors and selections in color, live edits highlighted per row, and locked cells while someone types.',
      },
      {
        'script:ld+json': {
          '@context': 'https://schema.org',
          '@type': 'SoftwareSourceCode',
          name: 'Realtime Collaborative Table',
          description:
            'A multiplayer table with live cursors, selected cells per user, edit locks and rows highlighted as they update live.',
          codeRepository: 'https://github.com/coros-hq/shadcn-table-library',
          programmingLanguage: 'TypeScript',
          url: 'https://www.shad-table.dev/realtime-collab-table',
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
        href: 'https://www.shad-table.dev/realtime-collab-table',
      },
    ],
  }),
  component: RealtimeCollabTablePage,
})

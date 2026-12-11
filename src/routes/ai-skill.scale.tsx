import { createFileRoute } from '@tanstack/react-router'
import { ModePage } from '#/components/ai-skill/mode-page'

export const Route = createFileRoute('/ai-skill/scale')({
  head: () => ({
    meta: [
      {
        title:
          'Agent skill: scale a slow table with measured fixes — ShadTable',
      },
      {
        name: 'description',
        content:
          'The shad-table agent skill measures a slow table, audits it for known causes and climbs from memoizing to server paging to virtual rows, with real numbers.',
      },
      {
        property: 'og:title',
        content:
          'Agent skill: scale a slow table with measured fixes — ShadTable',
      },
    ],
    links: [
      {
        rel: 'canonical',
        href: 'https://www.shad-table.dev/ai-skill/scale',
      },
    ],
  }),
  component: () => <ModePage slug="scale" />,
})

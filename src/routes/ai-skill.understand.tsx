import { createFileRoute } from '@tanstack/react-router'
import { ModePage } from '#/components/ai-skill/mode-page'

export const Route = createFileRoute('/ai-skill/understand')({
  head: () => ({
    meta: [
      {
        title:
          'Agent skill: understand your data before building a table — ShadTable',
      },
      {
        name: 'description',
        content:
          'The shad-table agent skill profiles your CSV, JSON or schema locally, finds the role of each field and fills the table requirements card from real data.',
      },
      {
        property: 'og:title',
        content:
          'Agent skill: understand your data before building a table — ShadTable',
      },
    ],
    links: [
      {
        rel: 'canonical',
        href: 'https://www.shad-table.dev/ai-skill/understand',
      },
    ],
  }),
  component: () => <ModePage slug="understand" />,
})

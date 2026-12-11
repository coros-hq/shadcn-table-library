import { createFileRoute } from '@tanstack/react-router'
import { ModePage } from '#/components/ai-skill/mode-page'

export const Route = createFileRoute('/ai-skill/plan')({
  head: () => ({
    meta: [
      {
        title:
          'Agent skill: plan your tables before you build them — ShadTable',
      },
      {
        name: 'description',
        content:
          'The shad-table agent skill writes a brief per table with a runner-up block and a scale forecast, maps shared cells and links, and waits for your approval.',
      },
      {
        property: 'og:title',
        content:
          'Agent skill: plan your tables before you build them — ShadTable',
      },
    ],
    links: [
      {
        rel: 'canonical',
        href: 'https://www.shad-table.dev/ai-skill/plan',
      },
    ],
  }),
  component: () => <ModePage slug="plan" />,
})

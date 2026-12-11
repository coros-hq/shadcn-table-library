import { createFileRoute } from '@tanstack/react-router'
import { ModePage } from '#/components/ai-skill/mode-page'

export const Route = createFileRoute('/ai-skill/build')({
  head: () => ({
    meta: [
      {
        title:
          'Agent skill: build a shadcn table from the block that fits — ShadTable',
      },
      {
        name: 'description',
        content:
          'The shad-table agent skill picks one of 55 table blocks, installs it with the shadcn CLI and adapts it to your data, design and API, then clicks every control.',
      },
      {
        property: 'og:title',
        content:
          'Agent skill: build a shadcn table from the block that fits — ShadTable',
      },
    ],
    links: [
      {
        rel: 'canonical',
        href: 'https://www.shad-table.dev/ai-skill/build',
      },
    ],
  }),
  component: () => <ModePage slug="build" />,
})

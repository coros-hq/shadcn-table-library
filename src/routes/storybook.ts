import { createFileRoute } from '@tanstack/react-router'
import { StorybookPage } from '#/components/storybook/storybook-page'

export const Route = createFileRoute('/storybook')({
  head: () => ({
    meta: [
      {
        title: 'Storybook stories for every shadcn table — ShadTable',
      },
      {
        name: 'description',
        content:
          'Install a shadcn/ui + TanStack Table block with the shad-table CLI and get a Storybook story and docs page for it. The CLI asks before it touches Storybook.',
      },
      {
        property: 'og:title',
        content: 'Storybook stories for every shadcn table — ShadTable',
      },
      {
        property: 'og:description',
        content:
          'npx shad-table add <table>: the table, plus a Storybook story with its demo data when you want one.',
      },
      {
        'script:ld+json': {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: 'Storybook stories for shad-table blocks',
          description:
            'How the shad-table CLI adds a Storybook story and autodocs page for each installed table.',
          proficiencyLevel: 'Beginner',
        },
      },
    ],
    links: [
      {
        rel: 'canonical',
        href: 'https://www.shad-table.dev/storybook',
      },
    ],
  }),
  component: StorybookPage,
})

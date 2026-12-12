import {
  Outlet,
  createFileRoute,
  useChildMatches,
} from '@tanstack/react-router'
import { AiSkillPage } from '#/components/ai-skill/ai-skill-page'

// /ai-skill is the overview; the mode pages nest under it and replace it
function AiSkillRoot() {
  const children = useChildMatches()
  return children.length > 0 ? <Outlet /> : <AiSkillPage />
}

export const Route = createFileRoute('/ai-skill')({
  head: () => ({
    meta: [
      {
        title: 'Agent Skill: pick and adapt the right shadcn table — ShadTable',
      },
      {
        name: 'description',
        content:
          'An agent skill for Claude Code, Cursor and Codex: it picks the shadcn/ui + TanStack Table block that fits your need, installs it and adapts it to your app.',
      },
      {
        property: 'og:title',
        content:
          'Agent Skill: pick and adapt the right shadcn table — ShadTable',
      },
      {
        property: 'og:image',
        content: 'https://www.shad-table.dev/og-ai-skill.png',
      },
      {
        property: 'og:image:alt',
        content:
          'The shad-table agent skill: understand your data, plan your tables, build them and scale them',
      },
      {
        name: 'twitter:image',
        content: 'https://www.shad-table.dev/og-ai-skill.png',
      },
      {
        property: 'og:description',
        content:
          'Describe the table you need; the agent picks one of 55 shadcn/ui table blocks, installs it and adapts it to your app.',
      },
      {
        'script:ld+json': {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: 'ShadTable agent skill',
          description:
            'An agent skill that picks the right shadcn/ui table block for a need, installs it and adapts it to your data and UI.',
          proficiencyLevel: 'Beginner',
        },
      },
    ],
    links: [
      {
        rel: 'canonical',
        href: 'https://www.shad-table.dev/ai-skill',
      },
    ],
  }),
  component: AiSkillRoot,
})

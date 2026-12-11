import { Link } from '@tanstack/react-router'
import { ArrowUpRight, Construction } from 'lucide-react'

import { DocsLayout } from '#/components/docs/docs-layout.tsx'
import { DemoPlayer } from '#/components/ai-skill/demo-player.tsx'
import {
  BuildScene,
  PlanScene,
  ScaleScene,
  UnderstandScene,
} from '#/components/ai-skill/demo-scenes.tsx'
import { REPO, modeBySlug, modes } from '#/components/ai-skill/modes.ts'
import type { ModeSlug } from '#/components/ai-skill/modes.ts'

const scenes = {
  understand: UnderstandScene,
  plan: PlanScene,
  build: BuildScene,
  scale: ScaleScene,
}

export function ModePage({ slug }: { slug: ModeSlug }) {
  const mode = modeBySlug(slug)
  const Scene = scenes[slug]
  const index = modes.findIndex((m) => m.slug === slug)

  return (
    <DocsLayout>
      <section className="space-y-10">
        <aside
          role="note"
          className="flex items-start gap-3 rounded-lg border border-dashed bg-muted/40 px-4 py-3 text-sm"
        >
          <Construction
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            aria-hidden
          />
          <p className="text-muted-foreground">
            <span className="font-medium text-foreground">
              Still in development.
            </span>{' '}
            This skill is changing quickly. Please leave feedback or{' '}
            <a
              href={`${REPO}/issues/new`}
              target="_blank"
              rel="noreferrer"
              className="text-foreground underline underline-offset-4"
            >
              open an issue on GitHub
            </a>{' '}
            if something is unclear or broken.
          </p>
        </aside>

        <div>
          <Link
            to="/ai-skill"
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Agent skill
          </Link>
          <h1 className="mt-2 text-3xl font-normal tracking-tight text-balance sm:text-4xl">
            {mode.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground text-balance">
            {mode.tagline}
          </p>
        </div>

        <DemoPlayer title={`agent · ${mode.slug}`} steps={mode.steps}>
          {(step) => <Scene step={step} />}
        </DemoPlayer>

        <div className="grid gap-8 md:grid-cols-[1fr_1.4fr]">
          <div className="space-y-3">
            <h2 className="text-xl font-medium tracking-tight">You say</h2>
            <p className="rounded-lg border bg-muted/40 px-4 py-3 text-sm">
              &ldquo;{mode.ask}&rdquo;
            </p>
            <h2 className="pt-4 text-xl font-medium tracking-tight">You get</h2>
            <p className="text-sm text-muted-foreground">{mode.gets}</p>
          </div>
          <div className="space-y-3">
            <h2 className="text-xl font-medium tracking-tight">
              What the agent does
            </h2>
            <ol className="space-y-3">
              {mode.does.map((line, i) => (
                <li key={line} className="flex gap-3 text-sm">
                  <span className="mt-0.5 text-muted-foreground">{i + 1}.</span>
                  <span className="text-muted-foreground">{line}</span>
                </li>
              ))}
            </ol>
            <a
              href={`${REPO}/blob/main/${mode.file}`}
              className="inline-flex items-center gap-1 pt-2 text-sm text-foreground underline underline-offset-4"
            >
              Read the instructions the agent follows
              <ArrowUpRight className="size-3.5" />
            </a>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          Mode {index + 1} of {modes.length}. The skill picks the mode from your
          request, and modes hand over to each other.
        </p>
      </section>
    </DocsLayout>
  )
}

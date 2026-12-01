import { createFileRoute } from '@tanstack/react-router'
import { ProductionDashboardTableDemo } from '#/components/production-dashboard'
import indexSource from '#/components/production-dashboard/index.tsx?raw'
import columnsSource from '#/components/production-dashboard/columns.tsx?raw'
import dataTableSource from '#/components/production-dashboard/data-table.tsx?raw'
import rulesSource from '#/components/production-dashboard/rules.ts?raw'
import progressBarSource from '#/components/production-dashboard/progress-bar.tsx?raw'
import sparklineSource from '#/components/production-dashboard/sparkline.tsx?raw'
import { DocsLayout } from '#/components/docs/docs-layout.tsx'
import { InstallCommand } from '#/components/docs/copy-install-command.tsx'
import { ComponentPreview } from '#/components/docs/component-preview.tsx'
import { CodeBlock } from '#/components/docs/code-block.tsx'
import vueProductionDashboardProductionDashboardTableDemoSource from '#/components/vue/production-dashboard/ProductionDashboardTableDemo.vue?raw'
import vueProductionDashboardcolumnsSource from '#/components/vue/production-dashboard/columns.ts?raw'
import vueProductionDashboardDataTableSource from '#/components/vue/production-dashboard/DataTable.vue?raw'
import vueProductionDashboardProgressBarSource from '#/components/vue/production-dashboard/ProgressBar.vue?raw'
import vueProductionDashboardSparklineSource from '#/components/vue/production-dashboard/Sparkline.vue?raw'
import vueProductionDashboardrulesSource from '#/components/vue/production-dashboard/rules.ts?raw'
import svelteProductionDashboardProductionDashboardTableDemoSource from '#/components/svelte/production-dashboard/ProductionDashboardTableDemo.svelte?raw'
import svelteProductionDashboardcolumnsSource from '#/components/svelte/production-dashboard/columns.ts?raw'
import svelteProductionDashboardDataTableSource from '#/components/svelte/production-dashboard/DataTable.svelte?raw'
import svelteProductionDashboardProgressBarSource from '#/components/svelte/production-dashboard/ProgressBar.svelte?raw'
import svelteProductionDashboardSparklineSource from '#/components/svelte/production-dashboard/Sparkline.svelte?raw'
import svelteProductionDashboardrulesSource from '#/components/svelte/production-dashboard/rules.ts?raw'
import svelteLinecellSource from '#/components/svelte/production-dashboard/LineCell.svelte?raw'
import svelteProgresscellSource from '#/components/svelte/production-dashboard/ProgressCell.svelte?raw'
import svelteStatusbadgeSource from '#/components/svelte/production-dashboard/StatusBadge.svelte?raw'

const files = [
  { path: 'src/components/production-dashboard/index.tsx', code: indexSource },
  {
    path: 'src/components/production-dashboard/columns.tsx',
    code: columnsSource,
  },
  {
    path: 'src/components/production-dashboard/data-table.tsx',
    code: dataTableSource,
  },
  { path: 'src/components/production-dashboard/rules.ts', code: rulesSource },
  {
    path: 'src/components/production-dashboard/progress-bar.tsx',
    code: progressBarSource,
  },
  {
    path: 'src/components/production-dashboard/sparkline.tsx',
    code: sparklineSource,
  },
]

const vueFiles = [
  {
    path: 'src/components/production-dashboard/ProductionDashboardTableDemo.vue',
    code: vueProductionDashboardProductionDashboardTableDemoSource,
  },
  {
    path: 'src/components/production-dashboard/columns.ts',
    code: vueProductionDashboardcolumnsSource,
  },
  {
    path: 'src/components/production-dashboard/DataTable.vue',
    code: vueProductionDashboardDataTableSource,
  },
  {
    path: 'src/components/production-dashboard/ProgressBar.vue',
    code: vueProductionDashboardProgressBarSource,
  },
  {
    path: 'src/components/production-dashboard/Sparkline.vue',
    code: vueProductionDashboardSparklineSource,
  },
  {
    path: 'src/components/production-dashboard/rules.ts',
    code: vueProductionDashboardrulesSource,
  },
]

const vueDeps = {
  npm: ['@lucide/vue'],
  shadcn: ['badge', 'table'],
  valueUpdater: true,
}

const svelteFiles = [
  {
    path: 'src/lib/components/production-dashboard/ProductionDashboardTableDemo.svelte',
    code: svelteProductionDashboardProductionDashboardTableDemoSource,
  },
  {
    path: 'src/lib/components/production-dashboard/columns.ts',
    code: svelteProductionDashboardcolumnsSource,
  },
  {
    path: 'src/lib/components/production-dashboard/DataTable.svelte',
    code: svelteProductionDashboardDataTableSource,
  },
  {
    path: 'src/lib/components/production-dashboard/ProgressBar.svelte',
    code: svelteProductionDashboardProgressBarSource,
  },
  {
    path: 'src/lib/components/production-dashboard/Sparkline.svelte',
    code: svelteProductionDashboardSparklineSource,
  },
  {
    path: 'src/lib/components/production-dashboard/rules.ts',
    code: svelteProductionDashboardrulesSource,
  },
  {
    path: 'src/lib/components/production-dashboard/LineCell.svelte',
    code: svelteLinecellSource,
  },
  {
    path: 'src/lib/components/production-dashboard/ProgressCell.svelte',
    code: svelteProgresscellSource,
  },
  {
    path: 'src/lib/components/production-dashboard/StatusBadge.svelte',
    code: svelteStatusbadgeSource,
  },
]

const svelteDeps = {
  npm: ['@lucide/svelte'],
  shadcn: ['badge', 'table'],
  adapter: true,
}

const steps = [
  {
    title: 'Three primitives, not one new idea',
    description:
      "This example is deliberately a composition, not a new feature: the same matchRule engine from the Conditional Formatting Table, the same hand-rolled Sparkline from the Summary/KPI Table, and a small new ProgressBar are combined onto one realistic dataset. Nothing here needs to be understood in isolation if you've already seen those two examples.",
    file: 'src/components/production-dashboard/columns.tsx',
    code: `import { ProgressBar } from './progress-bar'
import { Sparkline } from './sparkline'
import { matchRule } from './rules'`,
  },
  {
    title: "Progress bars need a default color; text formatting doesn't",
    description:
      "The Conditional Formatting Table lets rule?.className be undefined for a healthy row — cn() just drops it and the cell renders unstyled. A progress bar can't do that; an unstyled bar still has to be some color. So every rule list here ends with a catch-all test: () => true, guaranteeing matchRule always returns something to color the bar with.",
    file: 'src/components/production-dashboard/columns.tsx',
    code: `const outputRules: FormatRule<ProductionLine>[] = [
  { test: (row) => row.outputToday / row.targetOutput < 0.8, className: 'bg-destructive' },
  { test: (row) => row.outputToday / row.targetOutput < 1, className: 'bg-warning' },
  { test: () => true, className: 'bg-success' }, // catch-all — always matches
]`,
  },
  {
    title: 'The bar renders a percentage; the label renders the real numbers',
    description:
      "ProgressBar only ever sees a 0–100 value and clamps it — it has no idea what a 'line' or a 'target' is. The Output column computes that percentage itself and separately renders the actual output/target integers next to the bar, since over-target output (>100%) still needs to clamp visually but shouldn't lie about the real number.",
    file: 'src/components/production-dashboard/columns.tsx',
    code: `const pct = (row.original.outputToday / row.original.targetOutput) * 100
<span>{row.original.outputToday} / {row.original.targetOutput}</span>
<ProgressBar value={pct} barClassName={rule?.className} />`,
  },
  {
    title: 'A sparkline can be colored the same way a bar can',
    description:
      'Sparkline renders its polyline with stroke="currentColor", so wrapping it in a <span className={rule?.className}> recolors the whole trend line through CSS inheritance — no prop threading into the SVG itself. The rule here compares the trend\'s last value to its first, so a declining line renders in the same destructive colour used for a low output bar.',
    file: 'src/components/production-dashboard/columns.tsx',
    code: `const trendRules: FormatRule<ProductionLine>[] = [
  { test: (row) => row.trend[row.trend.length - 1] < row.trend[0], className: 'text-destructive' },
  { test: () => true, className: 'text-success' },
]

<span className={rule?.className}>
  <Sparkline data={row.original.trend} />
</span>`,
  },
]

export const Route = createFileRoute('/production-dashboard-table')({
  head: () => ({
    meta: [
      { title: 'Shadcn Production Dashboard Table — ShadTable' },
      {
        name: 'description',
        content:
          'Production dashboard table for shadcn/ui and TanStack Table combining conditional formatting, progress bars and sparklines.',
      },
      {
        property: 'og:title',
        content: 'Shadcn Production Dashboard Table — ShadTable',
      },
      {
        property: 'og:description',
        content:
          'Status badges, output/utilization progress bars, and 7-day trend sparklines, all driven by the same rule engine, built on shadcn/ui and TanStack Table.',
      },
      {
        'script:ld+json': {
          '@context': 'https://schema.org',
          '@type': 'SoftwareSourceCode',
          name: 'Production Dashboard Table',
          description:
            'A production-line dashboard table combining conditional formatting, progress bars, and sparklines.',
          codeRepository: 'https://github.com/coros-hq/shadcn-table-library',
          programmingLanguage: 'TypeScript',
          url: 'https://www.shad-table.dev/production-dashboard-table',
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
        href: 'https://www.shad-table.dev/production-dashboard-table',
      },
    ],
  }),
  component: ProductionDashboardTablePage,
})

function ProductionDashboardTablePage() {
  return (
    <DocsLayout>
      <section className="space-y-4">
        <div>
          <h1 className="text-3xl font-normal tracking-tight text-balance sm:text-4xl">
            Shadcn Production Dashboard Table
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground text-balance">
            A production-line status table combining status badges,
            output/utilization progress bars, and 7-day trend sparklines — a
            composition of the Conditional Formatting and Summary/KPI examples
            on one realistic dataset, not a new feature on its own.
          </p>
        </div>

        <InstallCommand name="production-dashboard-table" />

        <ComponentPreview
          preview={<ProductionDashboardTableDemo />}
          files={files}
          vueFiles={vueFiles}
          svelteFiles={svelteFiles}
          svelteDeps={svelteDeps}
          vueDeps={vueDeps}
        />

        <div className="space-y-4">
          <h2 className="text-xl font-medium tracking-tight">How it works</h2>
          <div className="divide-y rounded-lg border">
            {steps.map((step, i) => (
              <div key={step.title} className="p-4">
                <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <span className="text-muted-foreground">{i + 1}.</span>
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {step.description}
                </p>
                <CodeBlock
                  filename={step.file}
                  code={step.code}
                  className="mt-3"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </DocsLayout>
  )
}

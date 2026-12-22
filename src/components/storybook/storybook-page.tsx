import { DocsLayout } from '#/components/docs/docs-layout.tsx'
import { CodeBlock } from '#/components/docs/code-block.tsx'
import overrides from '../../../storybook.json'
import published from '../../../public/r/stories/data-table-story.json'
import publishedSvelte from '../../../public/r/stories/data-table-story-svelte.json'
import publishedVue from '../../../public/r/stories/data-table-story-vue.json'
import catalog from '../../../skills/shad-table/references/catalog.json'

const REPO = 'https://github.com/coros-hq/shadcn-table-library'

function docsPath(name: string) {
  const docs = catalog.items.find((item) => item.name === name)?.docs
  return docs ? new URL(docs).pathname : '/'
}

/** Tables whose demo can't render outside an app, so they ship no story. */
export const tablesWithoutStory = Object.entries(
  overrides as Record<string, { skip?: string }>,
)
  .filter(([, value]) => value.skip)
  .map(([name]) => name)

/** What `npx shad-table add data-table` writes next to the table. */
export const sampleStory = published.files[0].content

/** The same story in a Svelte project. */
export const sampleSvelteStory = publishedSvelte.files[0].content

/** The same story in a Vue project. */
export const sampleVueStory = publishedVue.files[0].content

const tree = `components/tables/data-table/
├── columns.tsx
├── data-table-filter.tsx
├── data-table.tsx
├── index.tsx              the demo, with sample rows
└── data-table.stories.tsx the story: controls, props and docs`

const adapted = `import type { Meta, StoryObj } from '@storybook/react-vite'
import { columns } from './columns'
import { DataTable } from './data-table'
import { invoices } from '@/test/fixtures'

const meta = {
  title: 'Billing/Invoices table',
  component: DataTable,
  tags: ['autodocs'],
  args: { columns, data: invoices },
} satisfies Meta<typeof DataTable>

export default meta
export const Default: StoryObj<typeof meta> = {}
export const Empty: StoryObj<typeof meta> = { args: { data: [] } }`

const commands = [
  {
    command: 'npx shad-table add <table…>',
    does: 'Installs the tables with the shadcn, shadcn-svelte or shadcn-vue CLI (the v8 or v9 build from your package.json; Vue is v8 only), then asks about Storybook.',
  },
  {
    command: 'npx shad-table storybook init',
    does: 'Sets Storybook up, imports your global CSS in .storybook/preview so tables render styled, and adds a story for every table you already installed.',
  },
  {
    command: 'npx shad-table stories [table…]',
    does: 'Adds stories for installed tables that don’t have one yet. Never overwrites a story you edited unless you pass -o.',
  },
]

const asks = [
  {
    when: 'Your project has Storybook',
    then: 'Asks “Add a Storybook story for data-table?”. Enter means yes.',
  },
  {
    when: 'Your project has no Storybook',
    then: 'Asks whether to set Storybook up. Enter means no, and nothing in your project changes.',
  },
  {
    when: 'No terminal to ask in (CI, an agent, a pipe) or -y',
    then: 'Leaves Storybook alone and prints the command to run. Pass --stories to add stories anyway.',
  },
]

const flags = [
  ['--stories', 'Add the story without asking'],
  ['--no-stories', 'Don’t ask about Storybook'],
  [
    '--v8 / --v9',
    'Pick the TanStack Table build (default: what package.json has)',
  ],
  ['-y', 'Skip prompts; Storybook is left alone unless --stories'],
  ['-o', 'Overwrite existing files'],
  ['-c <dir>', 'Run in another project folder'],
]

export function StorybookPage() {
  return (
    <DocsLayout>
      <section className="space-y-10">
        <div>
          <h1 className="text-3xl font-normal tracking-tight text-balance sm:text-4xl">
            Storybook
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground text-balance">
            Install tables with the shad-table CLI and each one can come with a
            Storybook story and a docs page, rendered with its demo data. The
            CLI asks first: it never sets up Storybook or writes a story without
            your OK. Using Svelte?{' '}
            <a
              href="#svelte"
              className="text-foreground underline underline-offset-4"
            >
              Jump to the Svelte section
            </a>
            . Using Vue?{' '}
            <a
              href="#vue"
              className="text-foreground underline underline-offset-4"
            >
              Jump to the Vue section
            </a>
            .
          </p>
        </div>

        <div className="space-y-3 rounded-lg border p-4 text-sm">
          <p className="font-medium">Install a table</p>
          <CodeBlock
            filename="terminal"
            language="bash"
            code="npx shad-table add data-table"
          />
          <p className="text-muted-foreground">
            Needs a shadcn, shadcn-svelte or shadcn-vue project (a{' '}
            <code>components.json</code>). The CLI sees which one you have.
            Every docs page has this command: pick{' '}
            <span className="font-mono">CLI</span> in its install box.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-medium tracking-tight">When it asks</h2>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <tbody className="divide-y">
                {asks.map((row) => (
                  <tr key={row.when} className="align-top">
                    <th
                      scope="row"
                      className="w-64 px-4 py-2 text-left font-medium"
                    >
                      {row.when}
                    </th>
                    <td className="px-4 py-2 text-muted-foreground">
                      {row.then}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-medium tracking-tight">What you get</h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            The story sits next to the table and renders the demo the table
            ships with. Its Controls change the table&apos;s props live, and the{' '}
            <code>autodocs</code> page describes the component: when to use it,
            usage, data shape, files and every prop with its type. It has no
            Storybook imports, so it works with any React Storybook (Vite,
            Next.js, TanStack Start) and still typechecks in a project without
            Storybook. Nothing in it points back here: the file is yours.
          </p>
          <CodeBlock filename="files" language="text" code={tree} />
          <CodeBlock
            filename="data-table.stories.tsx"
            language="tsx"
            code={sampleStory}
          />
        </div>

        <div id="svelte" className="scroll-mt-20 space-y-3">
          <h2 className="group text-xl font-medium tracking-tight">
            <a href="#svelte" className="no-underline">
              Svelte
              <span
                aria-hidden
                className="ml-2 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
              >
                #
              </span>
            </a>
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            In a shadcn-svelte project the CLI works the same way: it installs
            the Svelte table with <code>shadcn-svelte</code>, picks v8 or v9
            from <code>@tanstack/svelte-table</code>, asks about Storybook, and
            writes <code>data-table.stories.ts</code> next to the table. The
            story renders the Svelte demo, and Storybook reads the
            component&apos;s props for its Controls and docs page.{' '}
            <code>storybook init</code> runs Storybook&apos;s own Svelte or
            SvelteKit setup. Tables that have no v9 Svelte port install the v8
            one.
          </p>
          <CodeBlock
            filename="data-table.stories.ts"
            language="ts"
            code={sampleSvelteStory}
          />
        </div>

        <div id="vue" className="scroll-mt-20 space-y-3">
          <h2 className="group text-xl font-medium tracking-tight">
            <a href="#vue" className="no-underline">
              Vue
              <span
                aria-hidden
                className="ml-2 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
              >
                #
              </span>
            </a>
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            In a shadcn-vue project the CLI installs the Vue table with{' '}
            <code>shadcn-vue</code> (TanStack Table v8), asks about Storybook,
            and writes <code>data-table.stories.ts</code> next to the table. The
            story renders the Vue demo, and Storybook reads the component&apos;s
            props for its Controls and docs page. <code>storybook init</code>{' '}
            runs Storybook&apos;s own Vue or Nuxt setup.
          </p>
          <p className="max-w-2xl text-sm text-muted-foreground">
            On Nuxt 4, <code>shadcn-vue</code> currently writes{' '}
            <code>lib/value-updater.ts</code> and{' '}
            <code>components/tables/</code> to the project root. Move both into{' '}
            <code>app/</code> so the <code>@/</code> imports resolve.
          </p>
          <CodeBlock
            filename="data-table.stories.ts"
            language="ts"
            code={sampleVueStory}
          />
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-medium tracking-tight">
            After you adapt the table
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Once the table shows your data, the demo in <code>index.tsx</code>{' '}
            usually goes away. Point the story at the table itself, with fixture
            rows of your own type, and add the states you care about. The story
            is your file now: edit it like any other.
          </p>
          <CodeBlock
            filename="data-table.stories.tsx"
            language="tsx"
            code={adapted}
          />
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-medium tracking-tight">Commands</h2>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <tbody className="divide-y">
                {commands.map((row) => (
                  <tr key={row.command} className="align-top">
                    <th
                      scope="row"
                      className="px-4 py-2 text-left font-mono text-xs font-normal whitespace-nowrap"
                    >
                      {row.command}
                    </th>
                    <td className="min-w-72 px-4 py-2 text-muted-foreground">
                      {row.does}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="px-4 py-2 font-medium">Option</th>
                  <th className="px-4 py-2 font-medium">Effect</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {flags.map(([flag, effect]) => (
                  <tr key={flag}>
                    <td className="px-4 py-2 font-mono text-xs whitespace-nowrap">
                      {flag}
                    </td>
                    <td className="px-4 py-2 text-muted-foreground">
                      {effect}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-medium tracking-tight">
            Without the CLI
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Each story is a registry item too, one per table and framework; in
            React and Svelte it serves both the v8 and v9 builds. Install the
            table first: the story imports its demo.
          </p>
          <CodeBlock
            filename="terminal"
            language="bash"
            code="npx shadcn add https://www.shad-table.dev/r/stories/data-table-story.json"
          />
          <p className="max-w-2xl text-sm text-muted-foreground">
            In a Svelte project, use shadcn-svelte and the{' '}
            <code>-story-svelte</code> item:
          </p>
          <CodeBlock
            filename="terminal"
            language="bash"
            code="npx shadcn-svelte@latest add https://www.shad-table.dev/r/stories/data-table-story-svelte.json"
          />
          <p className="max-w-2xl text-sm text-muted-foreground">
            In a Vue project, use shadcn-vue and the <code>-story-vue</code>{' '}
            item:
          </p>
          <CodeBlock
            filename="terminal"
            language="bash"
            code="npx shadcn-vue@latest add https://www.shad-table.dev/r/stories/data-table-story-vue.json"
          />
          <p className="max-w-2xl text-sm text-muted-foreground">
            {tablesWithoutStory.length} tables have no story because their demo
            loads rows through a server function in the docs app:{' '}
            {tablesWithoutStory.map((name, i) => (
              <span key={name}>
                {i > 0 ? ', ' : ''}
                <a
                  href={docsPath(name)}
                  className="font-mono text-xs text-foreground underline underline-offset-4"
                >
                  {name}
                </a>
              </span>
            ))}
            . The CLI installs them as usual and says so. Source:{' '}
            <a
              href={`${REPO}/tree/main/packages/cli`}
              className="text-foreground underline underline-offset-4"
            >
              packages/cli
            </a>
            .
          </p>
        </div>
      </section>
    </DocsLayout>
  )
}

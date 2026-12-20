// Generates a Storybook story for every Svelte registry item.
//
// The Svelte twin of build-stories.mjs. Each Svelte port ships a self-contained
// demo component (the same name the React entry exports, e.g. LogsDemo.svelte).
// The story renders that component with Storybook's own Svelte support, which
// reads the component's props for the Controls and the Docs page. The story is
// plain CSF3 with no Storybook imports and no branding: it is the user's file
// once installed.
//
// Needs the Svelte items from build-registry-svelte.mjs (registry-svelte.json).
//
// Outputs:
//   registry-stories-svelte/<name>.stories.ts   staged story files (gitignored)
//   registry-stories-svelte.json                one `<name>-story-svelte` item
//                                               per table, built by
//                                               `shadcn-svelte registry build`
//                                               into registry-stories-svelte/dist
//                                               and published into public/r/stories
//
// v8 and v9 ports install into the same folder with the same demo file, so one
// story item serves both. The script fails if that ever stops being true.
//
//   node scripts/build-stories-svelte.mjs           write registry-stories-svelte.json
//   node scripts/build-stories-svelte.mjs publish   copy the built items into
//                                                   public/r/stories and merge them
//                                                   into its index
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { basename, join, posix } from 'node:path'

const SITE = 'https://www.shad-table.dev'
const STAGING = 'registry-stories-svelte'
const DIST = join(STAGING, 'dist')
const PUBLIC = 'public/r/stories'

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'))
}

if (process.argv[2] === 'publish') {
  const index = readJson(join(PUBLIC, 'registry.json'))
  const built = readJson(join(DIST, 'index.json'))
  const items = (built.items ?? built).map((item) => ({
    ...item,
    files: item.files?.map(({ path, type, target }) => ({
      path,
      type,
      target,
    })),
  }))
  for (const file of readdirSync(DIST)) {
    if (file !== 'index.json')
      copyFileSync(join(DIST, file), join(PUBLIC, file))
  }
  index.items = [
    ...index.items.filter((i) => !i.name.endsWith('-story-svelte')),
    ...items,
  ]
  writeFileSync(
    join(PUBLIC, 'registry.json'),
    JSON.stringify(index, null, 2) + '\n',
  )
  console.log(`Published ${items.length} Svelte stories to ${PUBLIC}/`)
  process.exit(0)
}

const registry = readJson('registry.json')
const svelte = readJson('registry-svelte.json')
const overrides = readJson('storybook.json')
const catalog = existsSync('skills/shad-table/references/catalog.json')
  ? readJson('skills/shad-table/references/catalog.json')
  : null
const catalogByName = new Map(
  (catalog?.items ?? []).map((item) => [item.name, item]),
)
const svelteItems = new Map(svelte.items.map((item) => [item.name, item]))

// Exported React components (capitalised function/const exports).
function componentExports(source) {
  return [
    ...source.matchAll(
      /export\s+(?:default\s+)?(?:function|const)\s+([A-Z]\w*)/g,
    ),
  ].map((m) => m[1])
}

/**
 * The demo component's name. The Svelte port names its demo after the React
 * entry export; storybook.json's `svelte` field covers the ports that don't
 * (React's BasicTableUsage is BasicTable.svelte).
 */
function demoName(item, override) {
  if (override.svelte) return override.svelte
  const wanted = override.entry ?? 'index.tsx'
  const file = item.files.find((f) => basename(f.target) === wanted)
  if (!file) throw new Error(`${item.name}: no file installs as ${wanted}.`)
  const exports = componentExports(readFileSync(file.path, 'utf8'))
  const name = override.export ?? (exports.length === 1 ? exports[0] : null)
  if (!name) {
    throw new Error(
      `${item.name}: ${file.path} exports ${exports.length ? exports.join(', ') : 'no components'}; set "export" in storybook.json.`,
    )
  }
  return name
}

function description(item, files) {
  const info = catalogByName.get(item.name)
  const out = [item.description]
  const section = (title, ...lines) =>
    out.push('', `### ${title}`, '', ...lines)
  if (info?.useWhen) section('When to use it', info.useWhen)
  if (info?.interactions?.length) {
    section(
      'Features',
      info.interactions.map((name) => `\`${name}\``).join(' · '),
    )
  }
  out.push('', '<details>', '<summary>Files and dependencies</summary>', '')
  section('Files', ...files.map((name) => `- \`${name}\``))
  const dependencies = (
    svelteItems.get(`${item.name}-svelte`)?.dependencies ?? []
  ).map((name) => `\`${name}\``)
  if (dependencies.length) section('Dependencies', dependencies.join(' · '))
  out.push('', '</details>')
  return out.join('\n')
}

function storySource({ item, demo, files }) {
  const title = `Tables/${item.title ?? item.name}`
  return `import Demo from './${demo}.svelte'

export default {
  title: ${JSON.stringify(title)},
  component: Demo,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: ${JSON.stringify(description(item, files))},
      },
    },
  },
}

export const Default = {}
`
}

const storyItems = []
const skipped = []

rmSync(STAGING, { recursive: true, force: true })
mkdirSync(STAGING, { recursive: true })

const tables = registry.items.filter(
  (item) => item.files?.length && !item.name.endsWith('-v9'),
)
for (const item of tables) {
  const override = overrides[item.name] ?? {}
  if (override.skip) {
    skipped.push(`${item.name} (${override.skip})`)
    continue
  }
  const port = svelteItems.get(`${item.name}-svelte`)
  if (!port) {
    skipped.push(`${item.name} (no Svelte port)`)
    continue
  }

  const demo = demoName(item, override)
  const demoFile = port.files.find(
    (f) => basename(f.target) === `${demo}.svelte`,
  )
  if (!demoFile) {
    throw new Error(
      `${item.name}: the Svelte port has no ${demo}.svelte. Set "svelte" in storybook.json.`,
    )
  }
  const v9 = svelteItems.get(`${item.name}-v9-svelte`)
  const v9Demo = v9?.files.find((f) => basename(f.target) === `${demo}.svelte`)
  if (v9 && v9Demo?.target !== demoFile.target) {
    throw new Error(
      `${item.name}: the v9 port installs ${demo}.svelte at ${v9Demo?.target}, v8 at ${demoFile.target}. Give them separate story items.`,
    )
  }

  const storyName = `${item.name}.stories.ts`
  writeFileSync(
    join(STAGING, storyName),
    storySource({
      item,
      demo,
      files: port.files.map((f) => basename(f.target)),
    }),
  )
  storyItems.push({
    name: `${item.name}-story-svelte`,
    type: 'registry:block',
    title: `${item.title ?? item.name} story (Svelte)`,
    description: `Storybook story + autodocs page for ${item.name}. Works with the v8 and v9 Svelte install.`,
    registryDependencies: [],
    files: [
      {
        path: posix.join(STAGING, storyName),
        type: 'registry:component',
        target: posix.join(posix.dirname(demoFile.target), storyName),
      },
    ],
  })
}

writeFileSync(
  'registry-stories-svelte.json',
  JSON.stringify(
    {
      $schema: 'https://shadcn-svelte.com/schema/registry.json',
      name: 'shadcn-table-library-stories-svelte',
      homepage: SITE,
      items: storyItems,
    },
    null,
    2,
  ) + '\n',
)
console.log(
  `Generated ${storyItems.length} Svelte stories` +
    (skipped.length
      ? `; skipped ${skipped.length}:\n  ${skipped.join('\n  ')}`
      : ''),
)

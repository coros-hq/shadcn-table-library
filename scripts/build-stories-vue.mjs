// Generates a Storybook story for every Vue registry item.
//
// The Vue twin of build-stories.mjs. Each Vue port ships a self-contained demo
// component (the same name the React entry exports, e.g. LogsDemo.vue). The
// story renders that component with Storybook's own Vue support, which reads
// the component's props for the Controls and the Docs page. The story is plain
// CSF3 with no Storybook imports and no branding: it is the user's file once
// installed. The Vue ports are TanStack Table v8 only.
//
// Needs the Vue items from build-registry-vue.mjs (registry-vue.json).
//
// Outputs:
//   registry-stories-vue/<name>.stories.ts   staged story files (gitignored)
//   registry-stories-vue.json                one `<name>-story-vue` item per
//                                            table, built by `shadcn-vue build`
//                                            into registry-stories-vue/dist and
//                                            published into public/r/stories
//
//   node scripts/build-stories-vue.mjs           write registry-stories-vue.json
//   node scripts/build-stories-vue.mjs publish   copy the built items into
//                                                public/r/stories and merge them
//                                                into its index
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
const STAGING = 'registry-stories-vue'
const DIST = join(STAGING, 'dist')
const PUBLIC = 'public/r/stories'

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'))
}

if (process.argv[2] === 'publish') {
  const index = readJson(join(PUBLIC, 'registry.json'))
  // shadcn-vue build writes one JSON per item and no index, so the index entries
  // come from registry-stories-vue.json.
  const { items } = readJson('registry-stories-vue.json')
  for (const file of readdirSync(DIST))
    copyFileSync(join(DIST, file), join(PUBLIC, file))
  index.items = [
    ...index.items.filter((i) => !i.name.endsWith('-story-vue')),
    ...items,
  ]
  writeFileSync(
    join(PUBLIC, 'registry.json'),
    JSON.stringify(index, null, 2) + '\n',
  )
  console.log(`Published ${items.length} Vue stories to ${PUBLIC}/`)
  process.exit(0)
}

const registry = readJson('registry.json')
const vue = readJson('registry-vue.json')
const overrides = readJson('storybook.json')
const catalog = existsSync('skills/shad-table/references/catalog.json')
  ? readJson('skills/shad-table/references/catalog.json')
  : null
const catalogByName = new Map(
  (catalog?.items ?? []).map((item) => [item.name, item]),
)
const vueItems = new Map(vue.items.map((item) => [item.name, item]))

// Exported React components (capitalised function/const exports).
function componentExports(source) {
  return [
    ...source.matchAll(
      /export\s+(?:default\s+)?(?:function|const)\s+([A-Z]\w*)/g,
    ),
  ].map((m) => m[1])
}

/**
 * The demo component's name. The port names its demo after the React entry
 * export; storybook.json's `vue` field (or `svelte`, when both ports differ the
 * same way) covers the ones that don't.
 */
function demoName(item, override) {
  const renamed = override.vue ?? override.svelte
  if (renamed) return renamed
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
    vueItems.get(`${item.name}-vue`)?.dependencies ?? []
  ).map((name) => `\`${name}\``)
  if (dependencies.length) section('Dependencies', dependencies.join(' · '))
  out.push('', '</details>')
  return out.join('\n')
}

function storySource({ item, demo, files }) {
  const title = `Tables/${item.title ?? item.name}`
  return `import Demo from './${demo}.vue'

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
  const port = vueItems.get(`${item.name}-vue`)
  if (!port) {
    skipped.push(`${item.name} (no Vue port)`)
    continue
  }

  const demo = demoName(item, override)
  const demoFile = port.files.find((f) => basename(f.target) === `${demo}.vue`)
  if (!demoFile) {
    throw new Error(
      `${item.name}: the Vue port has no ${demo}.vue. Set "vue" in storybook.json.`,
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
    name: `${item.name}-story-vue`,
    type: 'registry:block',
    title: `${item.title ?? item.name} story (Vue)`,
    description: `Storybook story + autodocs page for ${item.name}. For the Vue install (TanStack Table v8).`,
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
  'registry-stories-vue.json',
  JSON.stringify(
    {
      $schema: 'https://shadcn-vue.com/schema/registry.json',
      name: 'shadcn-table-library-stories-vue',
      homepage: SITE,
      items: storyItems,
    },
    null,
    2,
  ) + '\n',
)
console.log(
  `Generated ${storyItems.length} Vue stories` +
    (skipped.length
      ? `; skipped ${skipped.length}:\n  ${skipped.join('\n  ')}`
      : ''),
)

// Generates a Storybook story for every registry item.
//
// Each table already ships a self-contained demo (index.tsx exports
// `<Name>Demo` with sample data). Its story renders that demo, applies the
// Controls values to the table component inside it, and documents the
// component's props (read from its TypeScript types). The stories are the
// user's own files once installed, so they carry no library branding.
// The story is plain CSF3 with no Storybook imports: it type-checks in projects
// without Storybook and runs under any React framework (Vite, Next, TanStack…).
//
// Outputs:
//   registry-stories/<name>.stories.tsx  staged story files (gitignored)
//   registry-stories.json                one `<name>-story` item per table,
//                                        built by `shadcn build` into
//                                        public/r/stories/ and installed by
//                                        `npx shad-table add` when the user
//                                        has Storybook
//   src/stories/tables/*.stories.tsx     the same stories wired to this repo's
//                                        sources, for `npm run storybook`
//                                        (gitignored)
//
// v8 and v9 twins install into the same folder with the same demo export, so
// one story item serves both. The script fails if that ever stops being true.
//
//   node scripts/build-stories.mjs           everything above
//   node scripts/build-stories.mjs --local   only src/stories/tables
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { basename, dirname, extname, join, posix } from 'node:path'
import { PROP_DOCS } from './story-docs.mjs'
import { createAnalyzer } from './story-props.mjs'

const SITE = 'https://www.shad-table.dev'
const STAGING = 'registry-stories'
const LOCAL = 'src/stories/tables'
const localOnly = process.argv.includes('--local')

const registry = readJson('registry.json')
registry.items = registry.items.filter((i) => !i.name.endsWith('-v9')) // v9 twins are generated
const v9Items = new Map(
  (existsSync('registry-v9.json')
    ? readJson('registry-v9.json').items
    : []
  ).map((item) => [item.name, item]),
)
const overrides = readJson('storybook.json')
const catalog = existsSync('skills/shad-table/references/catalog.json')
  ? readJson('skills/shad-table/references/catalog.json')
  : null
const catalogByName = new Map(
  (catalog?.items ?? []).map((item) => [item.name, item]),
)

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'))
}

const stripExt = (file) => basename(file, extname(file))

// Exported React components (capitalised function/const exports).
function componentExports(source) {
  return [
    ...source.matchAll(
      /export\s+(?:default\s+)?(?:function|const)\s+([A-Z]\w*)/g,
    ),
  ].map((m) => m[1])
}

function resolveEntry(item, override) {
  const wanted = override.entry ?? 'index.tsx'
  const file = item.files.find((f) => basename(f.target) === wanted)
  if (!file) {
    throw new Error(
      `${item.name}: no file installs as ${wanted}. Set "entry" in storybook.json.`,
    )
  }
  const source = readFileSync(file.path, 'utf8')
  const exports = componentExports(source)
  const exportName =
    override.export ?? (exports.length === 1 ? exports[0] : null)
  if (!exportName) {
    throw new Error(
      `${item.name}: ${file.path} exports ${exports.length ? exports.join(', ') : 'no components'}; set "export" in storybook.json.`,
    )
  }
  if (!exports.includes(exportName)) {
    throw new Error(`${item.name}: ${file.path} does not export ${exportName}.`)
  }
  return { file, exportName }
}

// Markdown shown at the top of the table's Docs page.
function describe({ item, entry, analysis, files }) {
  const info = catalogByName.get(item.name)
  const out = [item.description]
  const section = (title, ...lines) => out.push('', `### ${title}`, '', ...lines)

  if (info?.useWhen) section('When to use it', info.useWhen)
  if (info?.interactions?.length) {
    section(
      'Features',
      info.interactions.map((name) => `\`${name}\``).join(' · '),
    )
  }
  // Reference material is folded away to keep the table near the top.
  out.push('', '<details>', '<summary>Usage, data shape and files</summary>', '')
  if (analysis) {
    section(
      'Usage',
      `\`${entry}\` wires \`<${analysis.component}>\` to sample data:`,
      '',
      '```tsx',
      analysis.usage,
      '```',
    )
    if (analysis.dataTypes.length) {
      section('Data shape', '```ts', analysis.dataTypes.join('\n\n'), '```')
    }
  }
  section('Files', ...files.map((name) => `- \`${name}\``))
  const dependencies = (item.dependencies ?? []).map(
    (name) => `\`${name}\``,
  )
  if (dependencies.length) section('Dependencies', dependencies.join(' · '))
  out.push('', '</details>')
  return out.join('\n')
}

function argTypes(item, analysis) {
  return Object.fromEntries(
    analysis.props.map((prop) => [
      prop.name,
      {
        description:
          prop.doc ||
          PROP_DOCS[`${item.name}.${prop.name}`] ||
          PROP_DOCS[prop.name] ||
          '',
        control: prop.control ? prop.control.type : false,
        ...(prop.control?.options && { options: prop.control.options }),
        type: { name: 'other', value: prop.type, required: prop.required },
        table: {
          category: prop.type.includes('=>') ? 'Events & renderers' : 'Props',
          type: { summary: prop.type },
          ...(prop.defaultValue && {
            defaultValue: { summary: prop.defaultValue },
          }),
        },
      },
    ]),
  )
}

// `importFor` turns a specifier relative to the demo into the story's own.
function storySource({ item, file, demo, exportName, analysis, importFor }) {
  const entry = basename(file.target)
  const demoImport = importFor(demo)
  const description = describe({
    item,
    entry,
    analysis,
    files: item.files.map((f) => basename(f.target)),
  })
  const title = `Tables/${item.title ?? item.name}`
  const parameters = `{
    layout: 'padded',
    controls: { expanded: true },
    docs: {
      description: {
        component: ${JSON.stringify(description)},
      },
    },
  }`

  if (!analysis) {
    return `import { ${exportName} } from '${demoImport}'

export default {
  title: ${JSON.stringify(title)},
  component: ${exportName},
  tags: ['autodocs'],
  parameters: ${parameters},
}

export const Default = {}
`
  }

  const { component } = analysis
  const imports = new Map()
  const add = (specifier, name) => {
    const path = importFor(specifier)
    if (!imports.has(path)) imports.set(path, new Set())
    imports.get(path).add(name)
  }
  add(demo, exportName)
  add(analysis.specifier, component)

  const args = []
  for (const prop of analysis.props) {
    const value = analysis.attributes.get(prop.name)
    if (!prop.control || !value) continue
    if (value.literal) args.push([prop.name, value.literal])
    else if (value.id) {
      add(value.specifier ?? demo, value.id)
      args.push([prop.name, value.id])
    }
  }

  // Props read only once, on mount: remount when their control changes.
  const initial = analysis.props
    .map((prop) => prop.name)
    .filter((name) => name.startsWith('initial'))
  const key = initial.length
    ? `, key: JSON.stringify([${initial.map((name) => `args.${name}`).join(', ')}])`
    : ''

  return `import { cloneElement, isValidElement } from 'react'
import type { ReactNode } from 'react'
${[...imports]
  .map(([path, names]) => `import { ${[...names].join(', ')} } from '${path}'`)
  .join('\n')}

type Args = Record<string, unknown>

// Applies the Controls values to <${component}> inside the demo, so the demo
// keeps its own state and handlers for every prop you haven't changed.
function withArgs(node: ReactNode, args: Args): ReactNode {
  if (Array.isArray(node)) return node.map((child) => withArgs(child, args))
  if (!isValidElement<{ children?: ReactNode }>(node)) return node
  if ((node.type as unknown) === ${component}) {
    return cloneElement(node, { ...args${key} })
  }
  const { children } = node.props
  if (Array.isArray(children)) {
    return cloneElement(node, undefined, ...children.map((c) => withArgs(c, args)))
  }
  return children === undefined
    ? node
    : cloneElement(node, undefined, withArgs(children, args))
}

function Playground(args: Args) {
  const changed = Object.fromEntries(
    Object.entries(args).filter(([, value]) => value !== undefined),
  )
  return withArgs(${exportName}(${analysis.demoTakesProps ? '{}' : ''}), changed)
}

export default {
  title: ${JSON.stringify(title)},
  component: ${component},
  tags: ['autodocs'],
  parameters: ${parameters},
  argTypes: ${JSON.stringify(argTypes(item, analysis), null, 2).replace(/\n/g, '\n  ')},${
    args.length
      ? `
  args: {
${args.map(([name, value]) => `    ${name}: ${value},`).join('\n')}
  },`
      : ''
  }
}

export const Default = {
  render: (args: Args) => <Playground {...args} />,
}
`
}

const storyItems = []
const skipped = []

rmSync(LOCAL, { recursive: true, force: true })
mkdirSync(LOCAL, { recursive: true })
if (!localOnly) {
  rmSync(STAGING, { recursive: true, force: true })
  mkdirSync(STAGING, { recursive: true })
}

const tables = registry.items.filter((item) => item.files?.length) // not themes
const analyze = createAnalyzer(
  tables
    .filter((item) => !overrides[item.name]?.skip)
    .map((item) => resolveEntry(item, overrides[item.name] ?? {}).file.path),
)

for (const item of tables) {
  const override = overrides[item.name] ?? {}
  if (override.skip) {
    skipped.push(`${item.name} (${override.skip})`)
    continue
  }

  const { file, exportName } = resolveEntry(item, override)

  const v9 = v9Items.get(`${item.name}-v9`)
  if (v9) {
    const v9Entry = resolveEntry(v9, override)
    if (
      v9Entry.exportName !== exportName ||
      dirname(v9Entry.file.target) !== dirname(file.target)
    ) {
      throw new Error(
        `${item.name}: v9 twin installs ${v9Entry.exportName} at ${v9Entry.file.target}, v8 installs ${exportName} at ${file.target}. Give them separate story items.`,
      )
    }
  }

  const analysis = analyze(file.path, exportName)
  const storyName = `${item.name}.stories.tsx`
  // The demo's file name differs between source and install for some tables.
  const story = (demoFile, importFor) =>
    storySource({
      item,
      file,
      demo: `./${stripExt(demoFile)}`,
      exportName,
      analysis,
      importFor,
    })

  // This repo: import straight from the source folder via the #/ alias.
  const folder = dirname(file.path).replace(/^src\//, '')
  writeFileSync(
    join(LOCAL, storyName),
    story(file.path, (specifier) => `#/${posix.join(folder, specifier)}`),
  )

  if (localOnly) continue

  // Consumer: the story sits next to the installed entry file.
  writeFileSync(
    join(STAGING, storyName),
    story(file.target, (specifier) => specifier),
  )
  storyItems.push({
    name: `${item.name}-story`,
    type: 'registry:component',
    title: `${item.title ?? item.name} story`,
    description: `Storybook story + autodocs page for ${item.name}. Works with the v8 and v9 install.`,
    files: [
      {
        path: posix.join(STAGING, storyName),
        type: 'registry:component',
        target: posix.join(posix.dirname(file.target), storyName),
      },
    ],
  })
}

if (!localOnly) {
  writeFileSync(
    'registry-stories.json',
    JSON.stringify(
      {
        $schema: 'https://ui.shadcn.com/schema/registry.json',
        name: 'shadcn-table-library-stories',
        homepage: SITE,
        items: storyItems,
      },
      null,
      2,
    ) + '\n',
  )
}

console.log(
  `Generated ${localOnly ? 'local' : storyItems.length} stories` +
    (skipped.length
      ? `; skipped ${skipped.length}:\n  ${skipped.join('\n  ')}`
      : ''),
)

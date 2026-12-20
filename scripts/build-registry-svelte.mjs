// Generates the Svelte registry (shadcn-svelte) from the Svelte ports in
// src/components/svelte.
//
// registry.json (v8, hand-edited) says which examples exist and which folder
// holds each one. For every example that has a Svelte port this writes:
//   <name>-svelte      the TanStack Table v8 port  (src/components/svelte/<dir>)
//   <name>-v9-svelte   the v9 port                 (src/components/svelte/v9/<dir>)
// plus four shared items the ports import from $lib:
//   svelte-data-table          ui/data-table: createSvelteTable, FlexRender (v8 adapter)
//   svelte-icons               ui/icons: animated icons
//   svelte-multi-select-filter ui/multi-select-filter
//   svelte-table-v9-features   lib/table-v9-features.ts
//
// The ports already import with shadcn-svelte's default aliases ($lib/utils.js,
// $lib/components/ui/...), so files are served as they are. Files install to
// $lib/components/tables/<name>/, nested folders kept.
//
//   npm run registry:build
//     1. node scripts/build-registry-svelte.mjs          write registry-svelte.json
//     2. shadcn-svelte registry build registry-svelte.json -o registry-svelte/dist
//     3. node scripts/build-registry-svelte.mjs publish  copy into public/r and merge
//                                                        into its index
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'

const SVELTE = 'src/components/svelte'
const STAGING = 'registry-svelte'
const DIST = join(STAGING, 'dist')
const BASE = (
  process.env.SHAD_TABLE_REGISTRY_URL ?? 'https://www.shad-table.dev'
).replace(/\/+$/, '')

// npm packages the ports import. Anything else not in here is added unpinned.
const PINNED = {
  '@tanstack/table-core': '^8.21.3',
  '@tanstack/svelte-table': '^9.3.1',
}

// $lib/components/ui/<x> imports that come from this registry, not shadcn-svelte.
const SHARED = {
  'data-table': 'svelte-data-table',
  icons: 'svelte-icons',
  'multi-select-filter': 'svelte-multi-select-filter',
}
const NPM_NAME = /^(@[a-z0-9~-][a-z0-9._~-]*\/)?[a-z0-9~-][a-z0-9._~-]*$/
const FEATURES_ITEM = 'svelte-table-v9-features'
const sharedUrl = (name) => `${BASE}/r/${name}.json`

if (process.argv[2] === 'publish') {
  const index = JSON.parse(readFileSync('public/r/registry.json', 'utf8'))
  const built = JSON.parse(readFileSync(join(DIST, 'index.json'), 'utf8'))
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
      copyFileSync(join(DIST, file), join('public/r', file))
  }
  index.items = [
    ...index.items.filter(
      (i) => !i.name.endsWith('-svelte') && !i.name.startsWith('svelte-'),
    ),
    ...items,
  ]
  writeFileSync('public/r/registry.json', JSON.stringify(index, null, 2) + '\n')
  console.log(`Published ${items.length} Svelte items to public/r/`)
  process.exit(0)
}

const registry = JSON.parse(readFileSync('registry.json', 'utf8'))
const v8Items = registry.items.filter(
  (item) => item.type !== 'registry:theme' && !item.name.endsWith('-v9'),
)

// The folder holding a block's own files (same rule as build-skill-catalog.mjs).
function sourceDir(item) {
  const own = (item.files ?? [])
    .map((f) => f.path)
    .filter(
      (p) =>
        p.startsWith('src/components/') && !p.startsWith('src/components/ui/'),
    )
  if (!own.length) return null
  const table = own.find((p) => p.endsWith('/data-table.tsx'))
  if (table) return dirname(table)
  const parts = own.map((p) => dirname(p).split('/'))
  const common = []
  for (let i = 0; parts.every((p) => p[i] && p[i] === parts[0][i]); i++)
    common.push(parts[0][i])
  return common.join('/')
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : [path]
  })
}

const SOURCE = /\.(svelte|ts)$/
// Module specifiers a file imports. Reads only real import/export statements
// (and import()), and for .svelte files only the <script> blocks, so text in
// templates and strings (`' : '`, `>Don`) is never mistaken for an import.
function importsOf(source, file = '') {
  const code = file.endsWith('.svelte')
    ? [...source.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)]
        .map((m) => m[1])
        .join('\n')
    : source
  return [
    ...code.matchAll(
      /(?:^|[\n;{}])[ \t]*(?:import|export)\s+(?:type\s+)?(?:[^'";]*?\s+from\s+)?['"]([^'"\n]+)['"]/g,
    ),
    ...code.matchAll(/\bimport\(\s*['"]([^'"\n]+)['"]\s*\)/g),
  ].map((m) => m[1])
}

/** './data' -> the file it names on disk (.ts, .svelte.ts, .svelte, /index.ts). */
function resolveRelative(fromFile, spec) {
  const base = relative(
    process.cwd(),
    resolve(dirname(fromFile), spec.replace(/\.js$/, '')),
  )
  return [
    base,
    `${base}.ts`,
    `${base}.svelte.ts`,
    `${base}.svelte`,
    join(base, 'index.ts'),
  ].find((p) => existsSync(p) && statSync(p).isFile() && SOURCE.test(p))
}

/** The folder's files plus any sibling they import from outside it (ssr/data.ts). */
function collect(dir) {
  const files = new Set(walk(dir).filter((p) => SOURCE.test(p)))
  const queue = [...files]
  while (queue.length) {
    const file = queue.pop()
    for (const spec of importsOf(readFileSync(file, 'utf8'), file)) {
      if (!spec.startsWith('.')) continue
      const found = resolveRelative(file, spec)
      if (found && !files.has(found)) {
        files.add(found)
        queue.push(found)
      }
    }
  }
  return [...files].sort()
}

function commonDir(files) {
  const parts = files.map((f) => dirname(f).split('/'))
  const common = []
  for (let i = 0; parts.every((p) => p[i] && p[i] === parts[0][i]); i++)
    common.push(parts[0][i])
  return common.join('/')
}

function dependenciesOf(files) {
  const npm = new Set()
  const ui = new Set()
  let features = false
  for (const file of files) {
    for (const spec of importsOf(readFileSync(file, 'utf8'), file)) {
      const ui_ = spec.match(/^\$lib\/components\/ui\/([^/]+)/)
      if (ui_) ui.add(ui_[1])
      else if (spec.startsWith('$lib/table-v9-features')) features = true
      else if (spec.startsWith('.') || spec.startsWith('$lib')) continue
      else if (spec === 'svelte' || spec.startsWith('svelte/')) continue
      else {
        const pkg = spec.startsWith('@')
          ? spec.split('/').slice(0, 2).join('/')
          : spec.split('/')[0]
        npm.add(pkg)
      }
    }
  }
  const registryDependencies = [
    ...[...ui].filter((n) => !SHARED[n]),
    ...[...ui].filter((n) => SHARED[n]).map((n) => sharedUrl(SHARED[n])),
    ...(features ? [sharedUrl(FEATURES_ITEM)] : []),
  ].sort()
  const invalid = [...npm].filter((pkg) => !NPM_NAME.test(pkg))
  if (invalid.length) {
    throw new Error(
      `Not a package name: ${invalid.map((n) => JSON.stringify(n)).join(', ')} (imported by ${files[0]})`,
    )
  }
  const dependencies = [...npm]
    .map((pkg) => (PINNED[pkg] ? `${pkg}@${PINNED[pkg]}` : pkg))
    .sort()
  return { registryDependencies, dependencies }
}

function portItem(item, { dir, suffix, title }) {
  if (!dir || !existsSync(dir)) return null
  const files = collect(dir)
  if (!files.length) return null
  const base = commonDir(files)
  const name = `${item.name}${suffix}-svelte`
  return {
    name,
    type: 'registry:block',
    title: `${item.title}${title} (Svelte)`,
    description: item.description,
    ...dependenciesOf(files),
    files: files.map((path) => ({
      path,
      type: 'registry:component',
      target: `tables/${item.name}/${relative(base, path)}`,
    })),
  }
}

function sharedItem(name, title, dir, type, targetDir, extra = {}) {
  const files = walk(dir).filter((p) => SOURCE.test(p) || p.endsWith('.svelte'))
  return {
    name,
    type: 'registry:block',
    title,
    description: `Shared Svelte helper used by the shad-table.dev Svelte ports.`,
    registryDependencies: [],
    dependencies: [],
    ...extra,
    files: files.sort().map((path) => ({
      path,
      type,
      target: `${targetDir}${relative(dir, path)}`,
    })),
  }
}

const shared = [
  sharedItem(
    'svelte-data-table',
    'Svelte data table adapter',
    `${SVELTE}/shared/data-table`,
    'registry:ui',
    'data-table/',
    {
      dependencies: [`@tanstack/table-core@${PINNED['@tanstack/table-core']}`],
    },
  ),
  sharedItem(
    'svelte-icons',
    'Svelte animated icons',
    `${SVELTE}/shared/icons`,
    'registry:ui',
    'icons/',
  ),
  sharedItem(
    'svelte-multi-select-filter',
    'Svelte multi-select filter',
    `${SVELTE}/shared/multi-select-filter`,
    'registry:ui',
    'multi-select-filter/',
  ),
  {
    name: FEATURES_ITEM,
    type: 'registry:block',
    title: 'TanStack Table v9 features (Svelte)',
    description: 'The v9 table features the Svelte v9 ports share.',
    registryDependencies: [],
    dependencies: [
      `@tanstack/svelte-table@${PINNED['@tanstack/svelte-table']}`,
    ],
    files: [
      {
        path: `${SVELTE}/v9/shared/table-v9-features.ts`,
        type: 'registry:lib',
        target: 'table-v9-features.ts',
      },
    ],
  },
]

// Shared items can import other shared items (and shadcn-svelte primitives).
for (const item of shared) {
  const deps = dependenciesOf(item.files.map((f) => f.path))
  item.registryDependencies = deps.registryDependencies
  item.dependencies = [...new Set([...item.dependencies, ...deps.dependencies])]
}

const items = []
for (const item of v8Items) {
  const dir = sourceDir(item)
  if (!dir) continue
  const rel = dir.replace(/^src\/components\//, '')
  const v8 = portItem(item, { dir: `${SVELTE}/${rel}`, suffix: '', title: '' })
  const v9 = portItem(item, {
    dir: `${SVELTE}/v9/${rel}`,
    suffix: '-v9',
    title: ' (v9)',
  })
  if (v8) items.push(v8)
  if (v9) items.push(v9)
}

// Which tables have a Svelte item, for the docs install box (src/lib/svelte-items.ts).
const baseNames = (suffix) =>
  items
    .filter((i) => i.name.endsWith(suffix))
    .map((i) => i.name.slice(0, -suffix.length))
    .sort()
writeFileSync(
  'src/lib/svelte-items.ts',
  `// Generated by scripts/build-registry-svelte.mjs. Do not edit.
// Tables that have a Svelte item in the registry (<name>-svelte).
export const SVELTE_ITEMS: ReadonlySet<string> = new Set(${JSON.stringify(
    baseNames('-svelte').filter((n) => !n.endsWith('-v9')),
    null,
    2,
  )})

// Tables that also have a TanStack Table v9 Svelte item (<name>-v9-svelte).
export const SVELTE_V9_ITEMS: ReadonlySet<string> = new Set(${JSON.stringify(baseNames('-v9-svelte'), null, 2)})
`,
)

mkdirSync(STAGING, { recursive: true })
writeFileSync(
  'registry-svelte.json',
  JSON.stringify(
    {
      $schema: 'https://shadcn-svelte.com/schema/registry.json',
      name: `${registry.name}-svelte`,
      homepage: registry.homepage,
      // The imports the ports use. shadcn-svelte rewrites exactly these to the
      // project's own aliases (e.g. `#lib` in SvelteKit 3, where `$lib` is gone).
      aliases: {
        lib: '$lib',
        ui: '$lib/components/ui',
        components: '$lib/components',
        utils: '$lib/utils',
        hooks: '$lib/hooks',
      },
      items: [...shared, ...items],
    },
    null,
    2,
  ) + '\n',
)
console.log(
  `Wrote registry-svelte.json: ${items.length} Svelte items + ${shared.length} shared`,
)
const missing = v8Items.filter(
  (i) => !items.some((x) => x.name === `${i.name}-svelte`),
)
if (missing.length)
  console.log(`No Svelte port: ${missing.map((i) => i.name).join(', ')}`)

// Generates the Vue registry (shadcn-vue) from the Vue ports in
// src/components/vue (TanStack Table v8 only).
//
// registry.json (v8, hand-edited) says which examples exist and which folder
// holds each one. For every example that has a Vue port this writes
//   <name>-vue   (src/components/vue/<dir>)
// plus shared items the ports import:
//   vue-icons                 ui/icons: animated icons
//   vue-multi-select-filter   ui/multi-select-filter
//   vue-value-updater         lib/value-updater.ts (TanStack updater -> Ref)
//
// The ports import valueUpdater from '@/lib/utils', which shadcn-vue's own
// utils.ts does not export (and an install must not overwrite it). The files
// are staged in registry-vue/src with that import pointed at
// '@/lib/value-updater' instead, and the registry is built from the staged copy.
//
//   npm run registry:vue
//     1. node scripts/build-registry-vue.mjs          write registry-vue.json
//     2. shadcn-vue build registry-vue.json -o registry-vue/dist
//     3. node scripts/build-registry-vue.mjs publish  copy into public/r and merge
//                                                     into its index
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'

const VUE = 'src/components/vue'
const STAGING = 'registry-vue'
const SRC = join(STAGING, 'src')
const DIST = join(STAGING, 'dist')
const BASE = (
  process.env.SHAD_TABLE_REGISTRY_URL ?? 'https://www.shad-table.dev'
).replace(/\/+$/, '')

// npm packages the ports import. Anything else not in here is added unpinned.
const PINNED = {
  '@tanstack/vue-table': '^8.21.3',
  '@tanstack/vue-query': '^5.0.0',
}

// @/components/ui/<x> imports that come from this registry, not shadcn-vue.
const SHARED = {
  icons: 'vue-icons',
  'multi-select-filter': 'vue-multi-select-filter',
}
const NPM_NAME = /^(@[a-z0-9~-][a-z0-9._~-]*\/)?[a-z0-9~-][a-z0-9._~-]*$/
const UPDATER_ITEM = 'vue-value-updater'
const sharedUrl = (name) => `${BASE}/r/${name}.json`

const isVueItem = (i) => i.name.endsWith('-vue') || i.name.startsWith('vue-')

if (process.argv[2] === 'publish') {
  const index = JSON.parse(readFileSync('public/r/registry.json', 'utf8'))
  // shadcn-vue build writes one JSON per item and no index, so the index entries
  // come from registry-vue.json (the paths there point at the staged copies).
  const items = JSON.parse(readFileSync('registry-vue.json', 'utf8')).items.map(
    (item) => ({
      ...item,
      files: item.files.map((f) => ({
        ...f,
        path: f.path.replace(`${STAGING}/`, ''),
      })),
    }),
  )
  for (const file of readdirSync(DIST))
    copyFileSync(join(DIST, file), join('public/r', file))
  index.items = [...index.items.filter((i) => !isVueItem(i)), ...items]
  writeFileSync('public/r/registry.json', JSON.stringify(index, null, 2) + '\n')
  console.log(`Published ${items.length} Vue items to public/r/`)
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

const SOURCE = /\.(vue|ts)$/
// Module specifiers a file imports. Reads only real import/export statements
// (and import()), and for .vue files only the <script> blocks, so text in
// templates and strings is never mistaken for an import.
function importsOf(source, file = '') {
  const code = file.endsWith('.vue')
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

/** './data' -> the file it names on disk (.ts, .vue, /index.ts). */
function resolveRelative(fromFile, spec) {
  const base = relative(process.cwd(), resolve(dirname(fromFile), spec))
  return [base, `${base}.ts`, `${base}.vue`, join(base, 'index.ts')].find(
    (p) => existsSync(p) && statSync(p).isFile() && SOURCE.test(p),
  )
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

// Moves valueUpdater out of the '@/lib/utils' import: `import { cn, valueUpdater }`
// keeps cn there and gets its own line for the helper.
const UTILS_IMPORT = /^([ \t]*)import \{([^}]*)\} from '@\/lib\/utils'/gm
function rewriteUpdater(source) {
  return source.replace(UTILS_IMPORT, (whole, indent, names) => {
    const list = names
      .split(',')
      .map((n) => n.trim())
      .filter(Boolean)
    if (!list.includes('valueUpdater')) return whole
    const rest = list.filter((n) => n !== 'valueUpdater')
    return [
      rest.length
        ? `${indent}import { ${rest.join(', ')} } from '@/lib/utils'`
        : '',
      `${indent}import { valueUpdater } from '@/lib/value-updater'`,
    ]
      .filter(Boolean)
      .join('\n')
  })
}

/** Writes the registry copy of a file (valueUpdater import moved) and returns its path. */
function stage(path) {
  const out = join(SRC, path.replace(/^src\//, ''))
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, rewriteUpdater(readFileSync(path, 'utf8')))
  return out
}

function dependenciesOf(files) {
  const npm = new Set()
  const ui = new Set()
  let updater = false
  for (const file of files) {
    for (const spec of importsOf(readFileSync(file, 'utf8'), file)) {
      const ui_ = spec.match(/^@\/components\/ui\/([^/]+)/)
      if (ui_) ui.add(ui_[1])
      else if (spec.startsWith('@/lib/value-updater')) updater = true
      else if (spec.startsWith('.') || spec.startsWith('@/')) continue
      else if (spec === 'vue' || spec.startsWith('vue/')) continue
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
    ...(updater ? [sharedUrl(UPDATER_ITEM)] : []),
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

function portItem(item, dir) {
  if (!dir || !existsSync(dir)) return null
  const files = collect(dir)
  if (!files.length) return null
  const base = commonDir(files)
  const staged = files.map((path) => ({ path, staged: stage(path) }))
  return {
    name: `${item.name}-vue`,
    type: 'registry:block',
    title: `${item.title} (Vue)`,
    description: item.description,
    ...dependenciesOf(staged.map((f) => f.staged)),
    files: staged.map(({ path, staged }) => ({
      path: staged,
      type: 'registry:component',
      target: `components/tables/${item.name}/${relative(base, path)}`,
    })),
  }
}

function sharedItem(name, title, dir, type, targetDir) {
  const files = walk(dir)
    .filter((p) => SOURCE.test(p))
    .sort()
    .map((path) => ({
      path: stage(path),
      type,
      target: `${targetDir}${relative(dir, path)}`,
    }))
  const deps = dependenciesOf(files.map((f) => f.path))
  return {
    name,
    type: 'registry:block',
    title,
    description: 'Shared Vue helper used by the shad-table.dev Vue ports.',
    ...deps,
    files,
  }
}

rmSync(STAGING, { recursive: true, force: true })
mkdirSync(SRC, { recursive: true })

const updaterPath = join(SRC, 'lib/value-updater.ts')
mkdirSync(dirname(updaterPath), { recursive: true })
writeFileSync(
  updaterPath,
  `import type { Updater } from '@tanstack/vue-table'
import type { Ref } from 'vue'

// Bridges TanStack's updater callbacks to Vue refs
// (the same helper shadcn-vue's Data Table guide uses).
export function valueUpdater<T extends Updater<any>>(
  updaterOrValue: T,
  ref: Ref,
) {
  ref.value =
    typeof updaterOrValue === 'function'
      ? updaterOrValue(ref.value)
      : updaterOrValue
}
`,
)

const shared = [
  sharedItem(
    'vue-icons',
    'Vue animated icons',
    `${VUE}/shared/icons`,
    'registry:ui',
    'components/ui/icons/',
  ),
  sharedItem(
    'vue-multi-select-filter',
    'Vue multi-select filter',
    `${VUE}/shared/multi-select-filter`,
    'registry:ui',
    'components/ui/multi-select-filter/',
  ),
  {
    name: UPDATER_ITEM,
    type: 'registry:block',
    title: 'TanStack Table value updater (Vue)',
    description:
      'valueUpdater: applies a TanStack Table updater to a Vue ref. Lives in its own file so installing never touches your lib/utils.ts.',
    registryDependencies: [],
    dependencies: [`@tanstack/vue-table@${PINNED['@tanstack/vue-table']}`],
    files: [
      {
        path: updaterPath,
        type: 'registry:lib',
        target: 'lib/value-updater.ts',
      },
    ],
  },
]

const items = []
for (const item of v8Items) {
  const dir = sourceDir(item)
  if (!dir) continue
  const port = portItem(item, `${VUE}/${dir.replace(/^src\/components\//, '')}`)
  if (port) items.push(port)
}

// Which tables have a Vue item, for the docs install box (src/lib/vue-items.ts).
writeFileSync(
  'src/lib/vue-items.ts',
  `// Generated by scripts/build-registry-vue.mjs. Do not edit.
// Tables that have a Vue item in the registry (<name>-vue). TanStack Table v8 only.
export const VUE_ITEMS: ReadonlySet<string> = new Set(${JSON.stringify(
    items.map((i) => i.name.slice(0, -'-vue'.length)).sort(),
    null,
    2,
  )})
`,
)

writeFileSync(
  'registry-vue.json',
  JSON.stringify(
    {
      $schema: 'https://shadcn-vue.com/schema/registry.json',
      name: `${registry.name}-vue`,
      homepage: registry.homepage,
      items: [...shared, ...items],
    },
    null,
    2,
  ) + '\n',
)
console.log(
  `Wrote registry-vue.json: ${items.length} Vue items + ${shared.length} shared`,
)
const missing = v8Items.filter(
  (i) => !items.some((x) => x.name === `${i.name}-vue`),
)
if (missing.length)
  console.log(`No Vue port: ${missing.map((i) => i.name).join(', ')}`)

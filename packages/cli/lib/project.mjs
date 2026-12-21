// Read-only facts about the user's project: TanStack Table major, Storybook
// presence, where shadcn puts components, and the global CSS file.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'

const STORYBOOK_MAIN = ['ts', 'js', 'mjs', 'cjs', 'mts', 'cts'].map(
  (ext) => `main.${ext}`,
)
const STORYBOOK_PREVIEW = ['tsx', 'ts', 'jsx', 'js', 'mjs', 'mts'].map(
  (ext) => `preview.${ext}`,
)

function readJson(path) {
  if (!existsSync(path)) return null
  // tsconfig allows comments and trailing commas
  const text = readFileSync(path, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:"'])\/\/.*$/gm, '$1')
    .replace(/,(\s*[}\]])/g, '$1')
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export function packageJson(cwd) {
  return readJson(join(cwd, 'package.json')) ?? {}
}

function allDeps(cwd) {
  const pkg = packageJson(cwd)
  return { ...pkg.dependencies, ...pkg.devDependencies }
}

/** 'svelte' for a shadcn-svelte project, 'vue' for shadcn-vue, else 'react'. */
export function framework(cwd) {
  const deps = allDeps(cwd)
  const config = componentsJson(cwd)
  // shadcn-svelte's components.json points at the shadcn-svelte schema/registry
  if (/shadcn-svelte/.test(JSON.stringify(config ?? {}))) return 'svelte'
  if (/shadcn-vue/.test(JSON.stringify(config ?? {}))) return 'vue'
  if (deps.react) return 'react'
  if (deps.svelte) return 'svelte'
  return deps.vue ? 'vue' : 'react'
}

/** 8, 9, or null when TanStack Table isn't installed yet. */
export function tableMajor(cwd) {
  const deps = allDeps(cwd)
  const range =
    deps['@tanstack/react-table'] ??
    deps['@tanstack/svelte-table'] ??
    deps['@tanstack/vue-table']
  const major = range?.match(/\d+/)?.[0]
  return major ? Number(major) : null
}

export function hasStorybook(cwd) {
  if (STORYBOOK_MAIN.some((f) => existsSync(join(cwd, '.storybook', f)))) {
    return true
  }
  return Object.keys(allDeps(cwd)).some(
    (dep) => dep === 'storybook' || dep.startsWith('@storybook/'),
  )
}

export function storybookPreview(cwd) {
  const file = STORYBOOK_PREVIEW.map((f) => join(cwd, '.storybook', f)).find(
    existsSync,
  )
  return file ?? null
}

export function componentsJson(cwd) {
  return readJson(join(cwd, 'components.json'))
}

/** Absolute path of the global CSS file shadcn wrote the theme into. */
export function globalCss(cwd) {
  const css = componentsJson(cwd)?.tailwind?.css
  return css ? resolve(cwd, css) : null
}

/**
 * Where components may live: the shadcn `components` alias (e.g.
 * "@/components") resolved through tsconfig/jsconfig paths, then common layouts.
 */
function componentCandidates(cwd) {
  const alias = componentsJson(cwd)?.aliases?.components
  const candidates = []
  if (alias) {
    for (const cfg of ['tsconfig.app.json', 'tsconfig.json', 'jsconfig.json']) {
      const paths = readJson(join(cwd, cfg))?.compilerOptions?.paths ?? {}
      for (const [key, targets] of Object.entries(paths)) {
        const prefix = key.replace(/\*$/, '')
        if (!key.endsWith('*') || !alias.startsWith(prefix)) continue
        for (const target of targets) {
          candidates.push(
            resolve(
              cwd,
              target.replace(/\*$/, '') + alias.slice(prefix.length),
            ),
          )
        }
      }
    }
  }
  // SvelteKit: `$lib` (or a `#lib` import alias) is src/lib
  const lib = alias?.match(/^[$#]lib(\/.*)?$/)
  if (lib) candidates.push(join(cwd, 'src/lib', lib[1] ?? ''))
  // app/components: Nuxt 4 and React Router
  candidates.push(
    join(cwd, 'src/components'),
    join(cwd, 'app/components'),
    join(cwd, 'components'),
  )
  return candidates
}

export function componentsDir(cwd) {
  return componentCandidates(cwd).find((dir) => existsSync(dir)) ?? null
}

/** Folder names under <components>/tables, i.e. tables already installed. */
export function installedTables(cwd) {
  // Not always inside componentsDir: in Nuxt 4, shadcn-vue writes tables to
  // components/tables and its own primitives to app/components.
  const withTables = componentCandidates(cwd).find((dir) =>
    existsSync(join(dir, 'tables')),
  )
  const dir = withTables ?? componentsDir(cwd)
  const tables = dir && join(dir, 'tables')
  if (!tables || !existsSync(tables)) return { dir: tables, names: [] }
  const names = readdirSync(tables).filter((name) =>
    statSync(join(tables, name)).isDirectory(),
  )
  return { dir: tables, names }
}

/** Import specifier from `fromFile`'s folder to `toFile`, posix-style. */
export function relativeImport(fromDir, toFile) {
  let rel = relative(fromDir, toFile).split(sep).join('/')
  if (!rel.startsWith('.')) rel = `./${rel}`
  return rel
}

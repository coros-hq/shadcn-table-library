// Text patches for .storybook/main.*: make Storybook find the table stories,
// and keep app-framework Vite plugins out of its build. Pure functions over the
// file's source, so they can be tested without a project.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'

const MAIN = ['ts', 'js', 'mjs', 'cjs', 'mts', 'cts'].map(
  (ext) => `main.${ext}`,
)
const VITE_CONFIG = ['ts', 'mts', 'js', 'mjs', 'cts', 'cjs'].map(
  (ext) => `vite.config.${ext}`,
)

export const STORY_EXTENSIONS = '*.stories.@(js|jsx|mjs|ts|tsx)'

// Plugins that only work inside their framework's own dev server/build.
const FRAMEWORK_PLUGIN = /^(react-router|remix|tanstack-(react-)?start)/
const FRAMEWORK_IMPORT =
  /['"](@react-router\/dev[^'"]*|@remix-run\/dev[^'"]*|@tanstack\/react-start[^'"]*)['"]/

export function storybookMain(cwd) {
  return MAIN.map((f) => join(cwd, '.storybook', f)).find(existsSync) ?? null
}

export function viteConfigFile(cwd) {
  return VITE_CONFIG.map((f) => join(cwd, f)).find(existsSync) ?? null
}

/** Name of the app framework whose Vite plugin breaks Storybook, or null. */
export function frameworkVitePlugin(cwd) {
  const config = viteConfigFile(cwd)
  if (!config) return null
  return readFileSync(config, 'utf8').match(FRAMEWORK_IMPORT)?.[1] ?? null
}

/** The string entries of the `stories` array (globs or `directory:` values). */
function storyEntries(source) {
  const block = source.match(/["']?stories["']?\s*:\s*\[([\s\S]*?)\]/)
  if (!block) return null
  return [...block[1].matchAll(/(["'`])([^"'`]+)\1/g)].map((m) => ({
    quote: m[1],
    value: m[2],
  }))
}

/**
 * Does some `stories` entry already match files in `dir`? An entry covers it
 * when the part before its first wildcard is `dir` or a parent of it, and it
 * recurses (`**`), or when it's a `directory:` entry above `dir`.
 */
function covers(entries, mainDir, dir) {
  return entries.some(({ value }) => {
    const wild = value.search(/[*{(]/)
    const prefix = wild === -1 ? value : value.slice(0, wild)
    const base = resolve(mainDir, prefix)
    const inside =
      dir === base || dir.startsWith(base.endsWith(sep) ? base : base + sep)
    return inside && (wild === -1 || value.slice(wild).startsWith('**'))
  })
}

/**
 * Add a glob for `tablesDir` to `stories` unless one already covers it.
 * Returns the new source, or null when nothing changed (or it can't patch).
 */
export function addStoriesGlob(source, mainFile, tablesDir) {
  const entries = storyEntries(source)
  if (!entries) return null
  const mainDir = dirname(mainFile)
  if (covers(entries, mainDir, tablesDir)) return null
  const quote = entries[0]?.quote ?? "'"
  const glob = `${relative(mainDir, tablesDir).split(sep).join('/')}/**/${STORY_EXTENSIONS}`
  return source.replace(
    /(["']?stories["']?\s*:\s*\[)([ \t]*\r?\n?)([ \t]*)/,
    (_, open, newline, indent) =>
      newline.includes('\n')
        ? `${open}${newline}${indent}${quote}${glob}${quote},\n${indent}`
        : `${open}${quote}${glob}${quote}, `,
  )
}

/** Plain JS so it works in main.js and main.ts alike. */
function viteFinalBlock(indent) {
  return [
    `// Added by shad-table: Storybook reuses your Vite config, but app-framework`,
    `// plugins (React Router, Remix, TanStack Start) only run in their own dev server.`,
    `async viteFinal(config) {`,
    `  const plugins = await Promise.all([config.plugins ?? []].flat(Infinity))`,
    `  config.plugins = plugins.filter(`,
    `    (plugin) =>`,
    `      !${FRAMEWORK_PLUGIN}.test(`,
    `        plugin && typeof plugin === 'object' && 'name' in plugin ? String(plugin.name) : '',`,
    `      ),`,
    `  )`,
    `  return config`,
    `},`,
  ]
    .map((line) => indent + line)
    .join('\n')
}

/**
 * Add a `viteFinal` that drops framework plugins. Returns the new source, or
 * null when it's not needed or the file already has its own `viteFinal`
 * (the caller prints the snippet instead of merging).
 */
export function addViteFinal(source) {
  // Storybook's TanStack framework already handles Start's plugins.
  if (/['"]@storybook\/tanstack-react['"]/.test(source)) return null
  if (/viteFinal/.test(source)) return null
  const match = source.match(/^([ \t]*)["']?stories["']?\s*:/m)
  if (!match) return null
  return source.replace(match[0], `${viteFinalBlock(match[1])}\n${match[0]}`)
}

export function viteFinalSnippet() {
  return viteFinalBlock('  ')
}

export function hasOwnViteFinal(source) {
  return /viteFinal/.test(source) && !/Added by shad-table/.test(source)
}

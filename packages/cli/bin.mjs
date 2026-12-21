#!/usr/bin/env node
// shad-table: add tables from shad-table.dev, and offer a Storybook story for
// each one. Storybook is never set up or written to without the user's say-so:
// `add` asks first, and without a terminal to ask in it leaves Storybook alone
// unless --stories is passed.
//
//   npx shad-table add <table...>     install tables, then ask about stories
//   npx shad-table storybook init     set up Storybook, then add stories for
//                                     tables already installed
//   npx shad-table stories [table...] add stories for installed tables
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { parseArgs } from 'node:util'
import {
  framework,
  globalCss,
  hasStorybook,
  installedTables,
  relativeImport,
  storybookPreview,
  tableMajor,
} from './lib/project.mjs'
import {
  baseName,
  publishedItems,
  storyUrl,
  tablesWithStories,
  tableUrl,
} from './lib/registry.mjs'
import {
  addStoriesGlob,
  addViteFinal,
  frameworkVitePlugin,
  hasOwnViteFinal,
  STORY_EXTENSIONS,
  storybookMain,
  viteConfigFile,
  viteFinalSnippet,
} from './lib/storybook-main.mjs'

const HELP = `shad-table: tables from https://www.shad-table.dev

Usage
  npx shad-table add <table...>       Install tables, then ask whether to add
                                      a Storybook story for each (or to set
                                      Storybook up, if the project has none)
  npx shad-table storybook init       Set up Storybook, then add stories for
                                      the tables you already installed
  npx shad-table stories [table...]   Add stories for installed tables
                                      (all of them when none are named)

Options
  --v8 / --v9        TanStack Table major (default: what package.json has, else v8)
                     Svelte (shadcn-svelte) and Vue (shadcn-vue, v8 only, no stories)
                     projects are detected: their tables are installed instead
  --stories          Add <table>.stories.tsx (.ts in Svelte) without asking
  --no-stories       Don't ask about Storybook
  -y, --yes          Skip prompts. Storybook is left alone unless --stories
  -o, --overwrite    Overwrite existing files
  -c, --cwd <dir>    Project folder (default: current folder)
  -h, --help

Registry: set SHAD_TABLE_REGISTRY_URL to use another host (e.g. a local build).`

const { values: opts, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    v8: { type: 'boolean' },
    v9: { type: 'boolean' },
    stories: { type: 'boolean' },
    'no-stories': { type: 'boolean' },
    yes: { type: 'boolean', short: 'y' },
    overwrite: { type: 'boolean', short: 'o' },
    cwd: { type: 'string', short: 'c' },
    help: { type: 'boolean', short: 'h' },
  },
})

const cwd = resolve(opts.cwd ?? process.cwd())
const projectFramework = framework(cwd)
const svelte = projectFramework === 'svelte'
const vue = projectFramework === 'vue'
// shadcn-svelte / shadcn-vue install their own items; React items and stories go through shadcn.
const installer = svelte
  ? 'shadcn-svelte@latest'
  : vue
    ? 'shadcn-vue@latest'
    : 'shadcn@latest'
const storyFile = (name) => `${name}.stories.${svelte ? 'ts' : 'tsx'}`
const [command, ...args] = positionals

function log(message) {
  console.log(`\x1b[2m[shad-table]\x1b[0m ${message}`)
}

function fail(message) {
  console.error(`\x1b[31m[shad-table]\x1b[0m ${message}`)
  process.exit(1)
}

// Only ask when a person can answer: not in CI, pipes, or with --yes.
const canAsk =
  Boolean(process.stdin.isTTY && process.stdout.isTTY) &&
  !process.env.CI &&
  !opts.yes

async function confirm(question, defaultYes) {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  try {
    const answer = (
      await rl.question(
        `\x1b[36m?\x1b[0m ${question} \x1b[2m(${defaultYes ? 'Y/n' : 'y/N'})\x1b[0m `,
      )
    )
      .trim()
      .toLowerCase()
    return answer ? answer.startsWith('y') : defaultYes
  } catch {
    // Ctrl+C / Ctrl+D at the prompt: treat as "no", never as consent
    process.stdout.write('\n')
    return false
  } finally {
    rl.close()
  }
}

function npx(pkgArgs) {
  const result = spawnSync('npx', ['--yes', ...pkgArgs], {
    cwd,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })
  if (result.status !== 0) {
    fail(`\`npx ${pkgArgs.join(' ')}\` failed (exit ${result.status}).`)
  }
}

function shadcnAdd(urls) {
  npx([
    installer,
    'add',
    ...urls,
    ...(opts.yes ? ['--yes'] : []),
    ...(opts.overwrite ? ['--overwrite'] : []),
  ])
}

/** Install story items for `names`; skips tables that don't ship a story. */
async function addStories(names) {
  const available = await tablesWithStories(svelte ? 'svelte' : 'react')
  const installed = new Set(installedTables(cwd).names)
  const wanted = [...new Set(names.map(baseName))]
  const toAdd = []
  for (const name of wanted) {
    if (available && !available.has(name)) {
      log(
        name.startsWith('server-')
          ? `No story for ${name}: its demo needs your app's server and router.`
          : `No shad-table story for ${name}.`,
      )
    } else if (!installed.has(name)) {
      // e.g. a shadcn prompt was cancelled: a story without its table would
      // break the Storybook build.
      log(`Skipping the story for ${name}: the table isn't installed.`)
    } else {
      toAdd.push(name)
    }
  }
  if (toAdd.length === 0) return fixStorybookMain()
  log(`Adding Storybook stories: ${toAdd.join(', ')}`)
  shadcnAdd(toAdd.map((name) => storyUrl(name, svelte ? 'svelte' : 'react')))
  checkPreviewCss()
  fixStorybookMain()
}

/**
 * The stories land next to each table, which Storybook's default globs
 * (`stories/`, `src/`) often miss; and Storybook reuses vite.config, where an
 * app-framework plugin (React Router, Remix, TanStack Start) crashes it.
 * Patch .storybook/main for both, or say what to add when it can't.
 */
function fixStorybookMain() {
  const main = storybookMain(cwd)
  const { dir: tablesDir, names } = installedTables(cwd)
  const hasStories = names.some((name) =>
    existsSync(join(tablesDir, name, storyFile(name))),
  )
  if (!main || !hasStories) return
  const file = relative(cwd, main)
  let source = readFileSync(main, 'utf8')
  const changes = []

  const withGlob = addStoriesGlob(source, main, tablesDir)
  if (withGlob) {
    source = withGlob
    changes.push(`added ${relative(cwd, tablesDir)} to \`stories\``)
  } else if (!/stories/.test(source)) {
    log(
      `Add '${relativeImport(dirname(main), tablesDir)}/**/${STORY_EXTENSIONS}' to \`stories\` in ${file}.`,
    )
  }

  const framework = frameworkVitePlugin(cwd)
  if (framework) {
    const withViteFinal = addViteFinal(source)
    if (withViteFinal) {
      source = withViteFinal
      changes.push(
        `added a viteFinal that leaves out ${framework}'s Vite plugin`,
      )
    } else if (hasOwnViteFinal(source)) {
      log(
        `${file} has its own viteFinal. Storybook can't run ${framework}'s Vite plugin; filter it out there:\n${viteFinalSnippet()}`,
      )
    }
  }

  if (changes.length) {
    writeFileSync(main, source)
    log(`Updated ${file}: ${changes.join('; ')}.`)
  }

  // Storybook's Vitest addon reads vite.config directly, without viteFinal.
  // That file is the app's build config, so suggest the fix instead of editing it.
  const viteConfig = viteConfigFile(cwd)
  if (framework && viteConfig) {
    const config = readFileSync(viteConfig, 'utf8')
    if (/storybookTest/.test(config) && !/VITEST/.test(config)) {
      log(
        `Story tests (vitest) will hit the same plugin error. In ${relative(cwd, viteConfig)}, ` +
          `load it only outside Vitest, e.g. \`!process.env.VITEST && reactRouter()\`.`,
      )
    }
  }
}

/** Stories render unstyled unless Storybook loads the app's global CSS. */
function checkPreviewCss() {
  const preview = storybookPreview(cwd)
  const css = globalCss(cwd)
  if (!preview || !css) return
  const source = readFileSync(preview, 'utf8')
  const cssFile = relative(dirname(css), css)
  if (!source.includes(cssFile)) {
    log(
      `${relative(cwd, preview)} doesn't import ${relative(cwd, css)}, so tables ` +
        `will render unstyled. Add: import '${relativeImport(dirname(preview), css)}'`,
    )
  }
}

/** Prepend the global CSS import to .storybook/preview.* if it's missing. */
function importCssInPreview() {
  const preview = storybookPreview(cwd)
  const css = globalCss(cwd)
  if (!preview)
    return log('No .storybook/preview file found; skipping CSS setup.')
  if (!css || !existsSync(css)) {
    return log(
      'components.json has no tailwind.css file; import your global CSS in .storybook/preview yourself.',
    )
  }
  const source = readFileSync(preview, 'utf8')
  const spec = relativeImport(dirname(preview), css)
  if (source.includes(spec)) return
  writeFileSync(preview, `import '${spec}'\n${source}`)
  log(`Imported ${relative(cwd, css)} in ${relative(cwd, preview)}.`)
}

/**
 * Install URLs for `names`. Not every table has a v9 Svelte port: where one is
 * missing, a Svelte project gets the v8 port, which installs on its own.
 */
async function tableUrls(names, major) {
  const framework = svelte ? 'svelte' : vue ? 'vue' : 'react'
  if (vue && major === 9) {
    log('The Vue tables use TanStack Table v8: installing those.')
    return names.map((name) => tableUrl(name, 8, framework))
  }
  if (!svelte || major !== 9) {
    return names.map((name) => tableUrl(name, major, framework))
  }
  const published = await publishedItems()
  return names.map((name) => {
    const v9 = `${baseName(name)}-v9-svelte`
    if (!published || published.has(v9)) return tableUrl(name, 9, framework)
    log(`${baseName(name)} has no v9 Svelte port yet: installing the v8 port.`)
    return tableUrl(name, 8, framework)
  })
}

async function add(names) {
  if (names.length === 0)
    fail('Name at least one table, e.g. `npx shad-table add data-table`.')
  if (!existsSync(join(cwd, 'components.json'))) {
    fail(
      'No components.json here. Set up shadcn first: `npx shadcn@latest init` (React) or `npx shadcn-svelte@latest init` (Svelte) or `npx shadcn-vue@latest init` (Vue).',
    )
  }

  const major = opts.v9 ? 9 : opts.v8 ? 8 : (tableMajor(cwd) ?? 8)
  shadcnAdd(await tableUrls(names, major))

  if (vue) {
    return log('Storybook stories are not available for the Vue tables yet.')
  }
  await offerStories(names)
}

/**
 * After `add`: stories only with the user's consent. An explicit flag wins;
 * otherwise ask, and without anyone to ask, change nothing and say how.
 */
async function offerStories(names) {
  if (opts['no-stories']) return
  if (opts.stories) return addStories(names)

  const list = names.map(baseName).join(', ')
  if (hasStorybook(cwd)) {
    if (!canAsk) {
      return log(
        `Storybook found. To add a story for ${list}, run \`npx shad-table stories ${names.map(baseName).join(' ')}\`.`,
      )
    }
    if (await confirm(`Add a Storybook story for ${list}?`, true)) {
      await addStories(names)
    }
    return
  }

  if (!canAsk) {
    return log(
      'Using Storybook? `npx shad-table storybook init` sets it up with a story per table.',
    )
  }
  const setUp = await confirm(
    'This project has no Storybook. Set it up and add a story for each table?',
    false,
  )
  if (setUp) {
    await storybookInit()
  } else {
    log('Skipped. Run `npx shad-table storybook init` any time to set it up.')
  }
}

async function stories(names) {
  const installed = installedTables(cwd)
  const targets = names.length ? names : installed.names
  if (targets.length === 0) {
    return log(`No tables found in ${installed.dir ?? 'components/tables'}.`)
  }
  // Don't clobber stories the user already has (and may have edited).
  const fresh = opts.overwrite
    ? targets
    : targets.filter((name) => {
        const file =
          installed.dir &&
          join(installed.dir, baseName(name), storyFile(baseName(name)))
        return !(file && existsSync(file))
      })
  if (fresh.length === 0) {
    log('Every installed table already has a story.')
    return fixStorybookMain()
  }
  await addStories(fresh)
}

async function storybookInit() {
  if (hasStorybook(cwd)) {
    log('Storybook is already set up.')
  } else {
    log('Setting up Storybook…')
    npx(['storybook@latest', 'init', '--yes', '--no-dev'])
  }
  importCssInPreview()
  await stories([])
  log('Done. Start it with `npm run storybook`.')
}

if (opts.help || !command) {
  console.log(HELP)
} else if (command === 'add') {
  await add(args)
} else if (vue && (command === 'stories' || command === 'storybook')) {
  fail('Storybook stories are not available for the Vue tables yet.')
} else if (command === 'stories') {
  await stories(args)
} else if (command === 'storybook' && args[0] === 'init') {
  await storybookInit()
} else {
  fail(`Unknown command: ${[command, ...args].join(' ')}\n\n${HELP}`)
}

import { describe, expect, it } from 'vitest'
// @ts-expect-error: plain ESM module without types
import {
  addStoriesGlob,
  addViteFinal,
} from '../../packages/cli/lib/storybook-main.mjs'

const MAIN = '/app/.storybook/main.ts'

// What `storybook init` writes for a React Router app (Storybook 11).
const reactRouterMain = `import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  "stories": [
    "../stories/**/*.mdx",
    "../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "framework": "@storybook/react-vite"
});`

describe('addStoriesGlob', () => {
  it('adds the tables folder when the globs miss it', () => {
    const out = addStoriesGlob(
      reactRouterMain,
      MAIN,
      '/app/app/components/tables',
    )
    expect(out).toContain(
      `"stories": [\n    "../app/components/tables/**/*.stories.@(js|jsx|mjs|ts|tsx)",\n    "../stories/**/*.mdx",`,
    )
  })

  it('leaves the file alone when a recursive glob covers the folder', () => {
    const src = `const config = { stories: ['../src/**/*.stories.@(ts|tsx)'] }`
    expect(addStoriesGlob(src, MAIN, '/app/src/components/tables')).toBeNull()
  })

  it('does not count a non-recursive glob as covering subfolders', () => {
    const src = `const config = { stories: ['../src/*.stories.tsx'] }`
    expect(addStoriesGlob(src, MAIN, '/app/src/components/tables')).toBe(
      `const config = { stories: ['../src/components/tables/**/*.stories.@(js|jsx|mjs|ts|tsx)', '../src/*.stories.tsx'] }`,
    )
  })

  it('is idempotent', () => {
    const once = addStoriesGlob(
      reactRouterMain,
      MAIN,
      '/app/app/components/tables',
    )
    expect(addStoriesGlob(once, MAIN, '/app/app/components/tables')).toBeNull()
  })
})

describe('addViteFinal', () => {
  it('adds a viteFinal that drops framework plugins, indented like the file', () => {
    const out = addViteFinal(reactRouterMain)!
    expect(out).toContain('\n  async viteFinal(config) {\n')
    expect(out.indexOf('viteFinal')).toBeLessThan(out.indexOf('"stories"'))
  })

  it('produces a filter that keeps other plugins', async () => {
    const out = addViteFinal(reactRouterMain)!
    const body = out
      .slice(out.indexOf('async viteFinal'), out.indexOf('"stories"'))
      .trim()
      .replace(/,$/, '')
    const viteFinal = new Function(`return { ${body} }`)().viteFinal
    const config = await viteFinal({
      plugins: [
        { name: 'tailwindcss' },
        [
          { name: 'react-router' },
          Promise.resolve({ name: 'react-router:hmr' }),
        ],
        false,
        { name: 'tanstack-start-core:config' },
      ],
    })
    expect(config.plugins).toEqual([{ name: 'tailwindcss' }, false])
  })

  it('skips files with their own viteFinal and the TanStack framework', () => {
    expect(
      addViteFinal(`export default { viteFinal: (c) => c, stories: [] }`),
    ).toBeNull()
    expect(
      addViteFinal(
        `export default { stories: [], framework: '@storybook/tanstack-react' }`,
      ),
    ).toBeNull()
  })
})

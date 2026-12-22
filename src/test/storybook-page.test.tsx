import { readFileSync } from 'node:fs'
import { fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { InstallCommand } from '#/components/docs/copy-install-command.tsx'
import { SVELTE_ITEMS, SVELTE_V9_ITEMS } from '#/lib/svelte-items.ts'
import {
  StorybookPage,
  sampleStory,
  sampleSvelteStory,
  sampleVueStory,
  tablesWithoutStory,
} from '#/components/storybook/storybook-page.tsx'

let pathname = '/data-table'

vi.mock('@tanstack/react-router', () => ({
  useRouterState: ({
    select,
  }: {
    select: (s: { location: { pathname: string } }) => unknown
  }) => select({ location: { pathname } }),
}))

// The page ships inside the docs shell, which needs the app router
vi.mock('#/components/docs/docs-layout.tsx', () => ({
  DocsLayout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}))

// Radix tabs activate on mousedown, not click
const choose = (name: string) =>
  fireEvent.mouseDown(screen.getAllByRole('tab', { name })[0], { button: 0 })

const shown = () => document.querySelector('code')?.textContent

describe('InstallCommand install method', () => {
  beforeEach(() => {
    localStorage.clear()
    pathname = '/data-table'
  })

  it('starts on the shadcn command', () => {
    render(<InstallCommand name="data-table" />)
    expect(shown()).toBe(
      '$ npx shadcn add https://www.shad-table.dev/r/data-table.json',
    )
  })

  it('switches to the CLI, remembers it, and syncs other boxes', () => {
    render(
      <>
        <InstallCommand name="data-table" />
        <InstallCommand name="logs-table" />
      </>,
    )
    choose('CLI')
    const codes = [...document.querySelectorAll('code')].map(
      (c) => c.textContent,
    )
    expect(codes).toEqual([
      '$ npx shad-table add data-table',
      '$ npx shad-table add logs-table',
    ])
    expect(localStorage.getItem('shad-table:install-method')).toBe('cli')
  })

  it('restores the saved choice and passes --v9 on v9 pages', () => {
    localStorage.setItem('shad-table:install-method', 'cli')
    pathname = '/v9/data-table'
    render(<InstallCommand name="data-table" />)
    expect(shown()).toBe('$ npx shad-table add data-table --v9')
  })

  it('offers an agent prompt that names the skill and the block', () => {
    render(<InstallCommand name="data-table" />)
    choose('Agent')
    expect(shown()).toBe(
      '> Use the shad-table skill to add the data-table table to my app',
    )
    expect(localStorage.getItem('shad-table:install-method')).toBe('agent')
  })

  describe('with Svelte chosen in the example previews', () => {
    beforeEach(() => localStorage.setItem('shad-table:framework', 'svelte'))

    it('installs the Svelte item with shadcn-svelte', () => {
      render(<InstallCommand name="data-table" />)
      expect(shown()).toBe(
        '$ npx shadcn-svelte@latest add https://www.shad-table.dev/r/data-table-svelte.json',
      )
    })

    it('uses the v9 Svelte item on v9 pages when there is one', () => {
      pathname = '/v9/data-table'
      render(<InstallCommand name="data-table" />)
      expect(shown()).toBe(
        '$ npx shadcn-svelte@latest add https://www.shad-table.dev/r/data-table-v9-svelte.json',
      )
    })

    it('installs the v8 Svelte port on v9 pages when there is no v9 port', () => {
      pathname = '/v9/csv-import-table'
      render(<InstallCommand name="csv-import-table" />)
      expect(SVELTE_V9_ITEMS.has('csv-import-table')).toBe(false)
      expect(shown()).toBe(
        '$ npx shadcn-svelte@latest add https://www.shad-table.dev/r/csv-import-table-svelte.json',
      )
    })

    it('falls back to the React command for a table with no Svelte port', () => {
      render(<InstallCommand name="params-filter-table" />)
      expect(SVELTE_ITEMS.has('params-filter-table')).toBe(false)
      expect(shown()).toBe(
        '$ npx shadcn add https://www.shad-table.dev/r/params-filter-table.json',
      )
    })

    it('leaves the CLI command alone: it detects the project itself', () => {
      localStorage.setItem('shad-table:install-method', 'cli')
      render(<InstallCommand name="data-table" />)
      expect(shown()).toBe('$ npx shad-table add data-table')
    })
  })

  it('lists the same Svelte items the registry publishes', () => {
    const index = JSON.parse(readFileSync('public/r/registry.json', 'utf8'))
    const names = index.items.map((item: { name: string }) => item.name)
    const published = (suffix: string) =>
      names
        .filter(
          (n: string) =>
            n.endsWith(suffix) &&
            !n.startsWith('svelte-') &&
            (suffix !== '-svelte' || !n.endsWith('-v9-svelte')),
        )
        .map((n: string) => n.slice(0, -suffix.length))
        .sort()
    expect([...SVELTE_ITEMS].sort()).toEqual(published('-svelte'))
    expect([...SVELTE_V9_ITEMS].sort()).toEqual(published('-v9-svelte'))
  })

  it('has no method tabs for a custom command', () => {
    render(<InstallCommand name="" command="npx shadcn add x.json" />)
    expect(screen.queryByRole('tab')).toBeNull()
    expect(shown()).toBe('$ npx shadcn add x.json')
  })
})

describe('StorybookPage', () => {
  it('shows exactly the story the registry publishes', () => {
    const published = JSON.parse(
      readFileSync('public/r/stories/data-table-story.json', 'utf8'),
    )
    expect(sampleStory).toBe(published.files[0].content)
  })

  it('shows exactly the Svelte story the registry publishes', () => {
    const published = JSON.parse(
      readFileSync('public/r/stories/data-table-story-svelte.json', 'utf8'),
    )
    expect(sampleSvelteStory).toBe(published.files[0].content)
  })

  it('shows exactly the Vue story the registry publishes', () => {
    const published = JSON.parse(
      readFileSync('public/r/stories/data-table-story-vue.json', 'utf8'),
    )
    expect(sampleVueStory).toBe(published.files[0].content)
  })

  it('lists the tables without a story, linked to their docs', () => {
    render(<StorybookPage />)
    expect(tablesWithoutStory).toEqual([
      'server-pagination-table',
      'server-filter-table',
      'server-combined-table',
    ])
    expect(
      screen.getByText('server-pagination-table').getAttribute('href'),
    ).toBe('/server-table')
  })
})

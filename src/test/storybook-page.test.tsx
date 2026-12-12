import { readFileSync } from 'node:fs'
import { fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { InstallCommand } from '#/components/docs/copy-install-command.tsx'
import {
  StorybookPage,
  sampleStory,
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

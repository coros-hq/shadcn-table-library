import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { ComponentPreview } from '#/components/docs/component-preview.tsx'

const files = [{ path: 'src/components/x/react.tsx', code: 'react code' }]
const vueFiles = [{ path: 'src/components/x/Table.vue', code: 'vue code' }]
const svelteFiles = [
  { path: 'src/lib/components/x/Table.svelte', code: 'svelte code' },
]

function renderPreview(props: Partial<Parameters<typeof ComponentPreview>[0]>) {
  return render(
    <ComponentPreview preview={<div>live</div>} files={files} {...props} />,
  )
}

// Radix tabs activate on mousedown, not click
const choose = (name: string) =>
  fireEvent.mouseDown(screen.getByRole('tab', { name }), { button: 0 })

describe('ComponentPreview framework toggle', () => {
  beforeEach(() => localStorage.clear())

  it('offers only the frameworks a page has code for', () => {
    renderPreview({ svelteFiles })
    expect(screen.getByRole('tab', { name: 'Svelte' })).toBeTruthy()
    expect(screen.queryByRole('tab', { name: 'Vue' })).toBeNull()
  })

  it('shows no toggle when there is only React code', () => {
    renderPreview({})
    expect(screen.queryByRole('tab', { name: 'React' })).toBeNull()
  })

  it('switches the code tab to Svelte and lists its install commands', () => {
    renderPreview({
      vueFiles,
      svelteFiles,
      svelteDeps: { npm: ['@lucide/svelte'], shadcn: ['table'], adapter: true },
    })
    choose('Code')
    choose('Svelte')
    expect(screen.getByRole('tab', { name: 'Table.svelte' })).toBeTruthy()
    expect(document.body.textContent).toContain(
      'npm i @tanstack/table-core@^8 @lucide/svelte',
    )
    expect(document.body.textContent).toContain(
      'npx shadcn-svelte@latest add table',
    )
    expect(
      screen.getByRole('tab', { name: 'data-table.svelte.ts' }),
    ).toBeTruthy()
    expect(localStorage.getItem('shad-table:framework')).toBe('svelte')
  })

  it('installs the v9 Svelte adapter instead of table-core for v9 pages', () => {
    renderPreview({
      svelteFiles,
      svelteDeps: {
        npm: ['@lucide/svelte'],
        shadcn: [],
        tanstack: '@tanstack/svelte-table@^9',
      },
    })
    choose('Code')
    choose('Svelte')
    expect(document.body.textContent).toContain(
      'npm i @tanstack/svelte-table@^9 @lucide/svelte',
    )
    expect(document.body.textContent).not.toContain('@tanstack/table-core')
    expect(
      screen.queryByRole('tab', { name: 'data-table.svelte.ts' }),
    ).toBeNull()
  })

  it('falls back to React when the saved framework has no code on this page', () => {
    localStorage.setItem('shad-table:framework', 'svelte')
    renderPreview({ vueFiles })
    choose('Code')
    expect(screen.getByRole('tab', { name: 'react.tsx' })).toBeTruthy()
  })

  it('notes the missing preview for the selected port only, and points Svelte at its install command', () => {
    renderPreview({ vueFiles, svelteFiles })
    expect(screen.queryByText(/Source only/)).toBeNull()
    choose('Vue')
    expect(document.body.textContent).toContain(
      "Source only. There's no live preview or registry item for Vue.",
    )
    choose('Svelte')
    expect(screen.queryByText(/Source only/)).toBeNull()
    expect(document.body.textContent).toContain(
      'No live preview for Svelte. The install command on this page now installs the Svelte version',
    )
    choose('React')
    expect(screen.queryByText(/No live preview for Svelte/)).toBeNull()
  })
})

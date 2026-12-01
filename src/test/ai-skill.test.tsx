import { fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { AiSkillPage } from '#/components/ai-skill/ai-skill-page.tsx'
import catalog from '../../skills/shad-table/references/catalog.json'

// The page ships inside the docs shell, which needs the app router
vi.mock('#/components/docs/docs-layout.tsx', () => ({
  DocsLayout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}))

const blocks = catalog.items.filter((item) => item.category !== 'theme')

describe('AiSkillPage catalog', () => {
  it('lists every block from the generated catalog', () => {
    render(<AiSkillPage />)
    for (const block of blocks) {
      expect(screen.getByText(block.name)).toBeTruthy()
    }
    expect(screen.queryByText('shadtable-theme')).toBeNull()
  })

  it('links each block to its docs page', () => {
    render(<AiSkillPage />)
    expect(
      screen
        .getByText('cohort-retention-table')
        .closest('a')
        ?.getAttribute('href'),
    ).toBe('/cohort-retention-table')
  })

  it('filters blocks by search across name, use and interactions', () => {
    render(<AiSkillPage />)
    fireEvent.change(screen.getByLabelText('Search blocks'), {
      target: { value: 'retention' },
    })
    expect(screen.getByText('cohort-retention-table')).toBeTruthy()
    expect(screen.queryByText('spreadsheet-table')).toBeNull()

    fireEvent.change(screen.getByLabelText('Search blocks'), {
      target: { value: 'zzz-nothing' },
    })
    expect(screen.getByText(/No block matches/)).toBeTruthy()
  })
})

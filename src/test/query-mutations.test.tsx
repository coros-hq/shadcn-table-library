import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { createProjectsApi } from '#/components/query-mutations/api'
import { QueryMutationsDemo } from '#/components/query-mutations'

const budget = () =>
  screen.getByLabelText('Budget of Billing migration') as HTMLInputElement

async function editBudget(value: string) {
  const input = budget()
  fireEvent.focus(input)
  fireEvent.change(input, { target: { value } })
  fireEvent.keyDown(input, { key: 'Enter' })
}

describe('api', () => {
  it('normalises names, bumps versions and rejects big budgets', async () => {
    const api = createProjectsApi({ latency: 0 })
    const saved = await api.update('prj_1', { name: '  Billing   v2 ' })
    expect(saved).toMatchObject({ name: 'Billing v2', version: 2 })
    await expect(api.update('prj_1', { budget: 60000 })).rejects.toThrow(
      /approval/,
    )
    api.setFailing(true)
    await expect(api.update('prj_1', { budget: 1 })).rejects.toThrow(/undone/)
  })
})

describe('QueryMutationsDemo', () => {
  it('shows the edit at once, then confirms it', async () => {
    render(<QueryMutationsDemo latency={20} />)
    await screen.findByLabelText('Budget of Billing migration')

    await editBudget('45000')
    expect(budget().value).toBe('$45,000')
    expect(await screen.findByText('Saving…')).toBeTruthy()
    await waitFor(() => expect(screen.queryByText('Saving…')).toBeNull())
    expect(budget().value).toBe('$45,000')
  })

  it('rolls back a rejected edit and offers a retry', async () => {
    render(<QueryMutationsDemo latency={20} />)
    await screen.findByLabelText('Budget of Billing migration')

    await editBudget('90000')
    expect(budget().value).toBe('$90,000')
    expect(await screen.findByText(/need approval/)).toBeTruthy()
    expect(budget().value).toBe('$42,000')
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy()
  })

  it('rolls back every save while the server is failing', async () => {
    render(<QueryMutationsDemo latency={20} />)
    await screen.findByLabelText('Budget of Billing migration')
    fireEvent.click(screen.getByLabelText('Make saves fail'))

    const name = screen.getByLabelText(
      'Name of Billing migration',
    ) as HTMLInputElement
    fireEvent.focus(name)
    fireEvent.change(name, { target: { value: 'Billing v2' } })
    fireEvent.blur(name)
    expect(name.value).toBe('Billing v2')
    expect(await screen.findByText(/change undone/)).toBeTruthy()
    expect(
      (screen.getByLabelText('Name of Billing migration') as HTMLInputElement)
        .value,
    ).toBe('Billing migration')
  })
})

import type { Meta, StoryObj } from '@storybook/tanstack-react'
import { expect, fn } from 'storybook/test'
import { NavContent } from './nav-content'

const meta = {
  component: NavContent,
  args: {
    pathname: '/data-table',
    onNavigate: fn(),
  },
} satisfies Meta<typeof NavContent>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const link = canvas.getByRole('link', { name: 'Storybook' })
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('href', '/storybook')
    await userEvent.click(link)
    await expect(args.onNavigate).toHaveBeenCalledOnce()
  },
}

export const StorybookSelected: Story = {
  args: { pathname: '/storybook' },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Storybook' })
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('data-active', 'true')
  },
}

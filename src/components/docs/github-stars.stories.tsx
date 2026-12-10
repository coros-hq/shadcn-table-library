import type { Meta, StoryObj } from '@storybook/tanstack-react'
import { expect } from 'storybook/test'
import { GithubStarsLink } from './github-stars'

const meta = {
  component: GithubStarsLink,
  parameters: { layout: 'centered', a11y: { test: 'error' } },
  args: { stars: 118 },
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole('link', { name: 'Star ShadTable on GitHub' })
    await expect(link).toHaveAttribute(
      'href',
      'https://github.com/coros-hq/shadcn-table-library',
    )
    await expect(link).toHaveAttribute('target', '_blank')
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await userEvent.hover(link)
    await expect(link).toBeVisible()
  },
} satisfies Meta<typeof GithubStarsLink>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Dark: Story = { globals: { theme: 'dark' } }
export const CountUnavailable: Story = { args: { stars: null } }
export const Thousands: Story = { args: { stars: 12500 } }
export const ZeroStars: Story = { args: { stars: 0 } }

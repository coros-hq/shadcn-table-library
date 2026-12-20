import type { Meta, StoryObj } from '@storybook/tanstack-react'
import { expect } from 'storybook/test'
import { BuilderPreview } from '../builder/builder-page'
import { PreviewTable } from '../builder/preview-table'
import { defaultState, featureBlocks } from '../builder/schema'
import { RealtimeCollabPreview } from '../realtime-collab/realtime-collab-table-page'

const meta = {} satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

const showSource =
  (filename: string): Story['play'] =>
  async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'Svelte' }))
    await userEvent.click(canvas.getByRole('tab', { name: 'Code' }))
    await expect(canvas.getByRole('tab', { name: filename })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(
      canvas.getByRole('tab', { name: 'data-table.svelte.ts' }),
    ).toBeVisible()
  }

export const Collaboration: Story = {
  render: () => <RealtimeCollabPreview />,
  play: showSource('RealtimeCollabDemo.svelte'),
}

export const Builder: Story = {
  render: () => (
    <BuilderPreview state={defaultState}>
      <PreviewTable state={defaultState} />
    </BuilderPreview>
  ),
  play: showSource('MyTable.svelte'),
}

const allFeatures = {
  ...defaultState,
  features: featureBlocks.map((f) => f.id),
}
export const BuilderWithExport: Story = {
  render: () => (
    <BuilderPreview state={allFeatures}>
      <PreviewTable state={allFeatures} />
    </BuilderPreview>
  ),
  play: showSource('MyTable.svelte'),
}

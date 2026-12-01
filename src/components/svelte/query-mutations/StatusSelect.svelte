<script lang="ts">
  import * as Select from '$lib/components/ui/select/index.js'
  import { statuses } from './data'
  import type { ProjectStatus } from './data'

  let {
    value,
    label,
    onchange,
  }: {
    value: ProjectStatus
    label: string
    onchange: (status: ProjectStatus) => void
  } = $props()

  const selected = $derived(statuses.find((s) => s.value === value)?.label)
</script>

<Select.Root
  type="single"
  {value}
  onValueChange={(next) => onchange(next as ProjectStatus)}
>
  <Select.Trigger size="sm" aria-label={label} class="w-32">
    {selected}
  </Select.Trigger>
  <Select.Content>
    {#each statuses as status (status.value)}
      <Select.Item value={status.value} label={status.label}>
        {status.label}
      </Select.Item>
    {/each}
  </Select.Content>
</Select.Root>

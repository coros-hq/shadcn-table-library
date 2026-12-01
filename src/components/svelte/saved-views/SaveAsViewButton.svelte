<script lang="ts">
  import Plus from '@lucide/svelte/icons/plus'
  import { Button } from '$lib/components/ui/button/index.js'
  import { Input } from '$lib/components/ui/input/index.js'
  import * as Popover from '$lib/components/ui/popover/index.js'

  let {
    takenNames,
    onsave,
  }: { takenNames: string[]; onsave: (name: string) => void } = $props()

  let open = $state(false)
  let name = $state('')
  let error = $state<string | null>(null)

  function submit(event: SubmitEvent) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return (error = 'Give the view a name')
    if (takenNames.some((n) => n.toLowerCase() === trimmed.toLowerCase()))
      return (error = 'A view with this name exists')
    onsave(trimmed)
    open = false
    name = ''
    error = null
  }
</script>

<Popover.Root
  bind:open={
    () => open,
    (next) => {
      open = next
      if (!next) error = null
    }
  }
>
  <Popover.Trigger>
    {#snippet child({ props })}
      <Button {...props} type="button" variant="outline" size="sm">
        <Plus />
        Save as view
      </Button>
    {/snippet}
  </Popover.Trigger>
  <Popover.Content align="end" class="w-72">
    <form onsubmit={submit} class="space-y-3" novalidate>
      <div class="space-y-1.5">
        <label for="view-name" class="text-sm font-medium">View name</label>
        <!-- svelte-ignore a11y_autofocus -->
        <Input
          id="view-name"
          value={name}
          autofocus
          placeholder="e.g. Needs review"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'view-name-error' : undefined}
          oninput={(event) => {
            name = event.currentTarget.value
            error = null
          }}
        />
        {#if error}
          <p id="view-name-error" class="text-xs text-destructive">{error}</p>
        {/if}
      </div>
      <p class="text-xs text-muted-foreground">
        Saves the current filters, sort, columns and density.
      </p>
      <div class="flex justify-end">
        <Button type="submit" size="sm">Save view</Button>
      </div>
    </form>
  </Popover.Content>
</Popover.Root>

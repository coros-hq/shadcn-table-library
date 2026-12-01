<script lang="ts">
  import MoreHorizontal from '@lucide/svelte/icons/ellipsis'
  import { Button } from '$lib/components/ui/button/index.js'
  import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js'
  import { cn } from '$lib/utils.js'
  import type { SavedView } from './views'

  type Props = {
    views: SavedView[]
    activeId: string
    modified: Set<string>
    counts: Map<string, number>
    panelId: string
    onselect: (id: string) => void
    ondelete: (id: string) => void
  }

  let { views, activeId, modified, counts, panelId, onselect, ondelete }: Props =
    $props()

  const tabs: (HTMLButtonElement | null)[] = $state([])

  // Arrow keys move between tabs, as in any tablist
  function onkeydown(event: KeyboardEvent, index: number) {
    const step = ({ ArrowRight: 1, ArrowLeft: -1 } as Record<string, number>)[
      event.key
    ]
    if (!step) return
    event.preventDefault()
    const next = (index + step + views.length) % views.length
    onselect(views[next].id)
    tabs[next]?.focus()
  }

  const activeIsCustom = $derived(
    views.some((view) => view.id === activeId && !view.builtIn),
  )
</script>

<div class="flex min-w-0 items-center gap-1 overflow-x-auto">
  <div role="tablist" aria-label="Views" class="flex items-center gap-1">
    {#each views as view, i (view.id)}
      <button
        bind:this={tabs[i]}
        type="button"
        role="tab"
        id="view-tab-{view.id}"
        aria-selected={view.id === activeId}
        aria-controls={panelId}
        tabindex={view.id === activeId ? 0 : -1}
        onclick={() => onselect(view.id)}
        onkeydown={(event) => onkeydown(event, i)}
        class={cn(
          'flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-sm whitespace-nowrap transition-colors',
          view.id === activeId
            ? 'bg-muted text-foreground'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        {view.name}
        <span class="text-xs text-muted-foreground tabular-nums">
          {counts.get(view.id)}
        </span>
        {#if modified.has(view.id)}
          <span class="size-1.5 rounded-full bg-info" title="Unsaved changes">
            <span class="sr-only">, unsaved changes</span>
          </span>
        {/if}
      </button>
    {/each}
  </div>

  {#if activeIsCustom}
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        {#snippet child({ props })}
          <Button
            {...props}
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="View options"
          >
            <MoreHorizontal />
          </Button>
        {/snippet}
      </DropdownMenu.Trigger>
      <DropdownMenu.Content align="start">
        <DropdownMenu.Item variant="destructive" onSelect={() => ondelete(activeId)}>
          Delete view
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  {/if}
</div>

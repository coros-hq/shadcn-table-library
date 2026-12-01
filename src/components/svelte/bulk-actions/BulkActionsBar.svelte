<script lang="ts" module>
  export type Notice = { message: string; undo: () => void }
</script>

<script lang="ts">
  import { tick } from 'svelte'
  import Check from '@lucide/svelte/icons/check'
  import ChevronDown from '@lucide/svelte/icons/chevron-down'
  import Trash2 from '@lucide/svelte/icons/trash-2'
  import UserRound from '@lucide/svelte/icons/user-round'
  import X from '@lucide/svelte/icons/x'
  import { Button } from '$lib/components/ui/button/index.js'
  import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js'
  import { cn } from '$lib/utils.js'
  import { owners, statuses } from './data'
  import type { LeadStatus } from './data'
  import { statusDot } from './styles'

  type Props = {
    count: number
    /** Rows matching the current filter, across every page */
    total: number
    allMatching: boolean
    notice: Notice | null
    /** Pauses the undo timer while the pointer or focus is on the bar */
    onhold: (held: boolean) => void
    onselectall: () => void
    onclear: () => void
    onassign: (owner: string | null) => void
    onstatus: (status: LeadStatus) => void
    ondelete: () => void
  }

  let {
    count,
    total,
    allMatching,
    notice,
    onhold,
    onselectall,
    onclear,
    onassign,
    onstatus,
    ondelete,
  }: Props = $props()

  let undoButton = $state<HTMLButtonElement | null>(null)

  // The button the user pressed is gone once the action runs; Undo takes its place
  $effect(() => {
    if (notice && count === 0) tick().then(() => undoButton?.focus())
  })

  const focusVisible = (element: Element) => {
    try {
      return element.matches(':focus-visible')
    } catch {
      return false
    }
  }

  function onfocusin(event: FocusEvent) {
    // Undo is focused for you after a click; only keyboard focus pauses
    if (focusVisible(event.target as Element)) onhold(true)
  }

  function onfocusout(event: FocusEvent) {
    const bar = event.currentTarget as HTMLElement
    if (!bar.contains(event.relatedTarget as Node | null)) onhold(false)
  }

  const format = (n: number) => n.toLocaleString('en-US')
</script>

{#if count > 0 || notice}
  <div
    class="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
  >
    <div
      role="toolbar"
      tabindex="-1"
      aria-label="Bulk actions"
      onpointerenter={() => onhold(true)}
      onpointerleave={() => onhold(false)}
      {onfocusin}
      {onfocusout}
      class="pointer-events-auto flex max-w-full flex-wrap items-center gap-1 rounded-lg border bg-popover p-1.5 text-sm text-popover-foreground shadow-md animate-in fade-in slide-in-from-bottom-2 duration-200 motion-reduce:animate-none"
    >
      {#if count > 0}
        <span class="flex items-center gap-1 pl-1.5">
          <span class="tabular-nums" aria-live="polite">
            <span class="font-medium">{format(count)}</span>
            <span class="text-muted-foreground">
              {allMatching ? `of ${format(total)} ` : ''}selected
            </span>
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="Clear selection"
            onclick={onclear}
          >
            <X />
          </Button>
        </span>

        {#if !allMatching && count < total}
          <Button
            type="button"
            variant="link"
            size="sm"
            class="px-1.5"
            onclick={onselectall}
          >
            Select all {format(total)} matching
          </Button>
        {/if}

        <span aria-hidden="true" class="mx-1 h-5 w-px bg-border"></span>

        <DropdownMenu.Root>
          <DropdownMenu.Trigger>
            {#snippet child({ props })}
              <Button {...props} type="button" variant="ghost" size="sm">
                <UserRound />
                Assign
                <ChevronDown class="text-muted-foreground" />
              </Button>
            {/snippet}
          </DropdownMenu.Trigger>
          <DropdownMenu.Content align="start" side="top">
            {#each owners as owner (owner)}
              <DropdownMenu.Item onSelect={() => onassign(owner)}>
                {owner}
              </DropdownMenu.Item>
            {/each}
            <DropdownMenu.Separator />
            <DropdownMenu.Item onSelect={() => onassign(null)}>
              Unassign
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Root>

        <DropdownMenu.Root>
          <DropdownMenu.Trigger>
            {#snippet child({ props })}
              <Button {...props} type="button" variant="ghost" size="sm">
                <Check />
                Status
                <ChevronDown class="text-muted-foreground" />
              </Button>
            {/snippet}
          </DropdownMenu.Trigger>
          <DropdownMenu.Content align="start" side="top">
            {#each statuses as status (status.value)}
              <DropdownMenu.Item onSelect={() => onstatus(status.value)}>
                <span
                  aria-hidden="true"
                  class={cn('size-2 rounded-full', statusDot[status.value])}
                ></span>
                {status.label}
              </DropdownMenu.Item>
            {/each}
          </DropdownMenu.Content>
        </DropdownMenu.Root>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          class="text-destructive hover:bg-destructive/10 hover:text-destructive"
          onclick={ondelete}
        >
          <Trash2 />
          Delete
        </Button>
      {:else if notice}
        <span class="px-1.5" role="status">{notice.message}</span>
        <Button
          bind:ref={undoButton}
          type="button"
          variant="outline"
          size="sm"
          onclick={notice.undo}
        >
          Undo
        </Button>
      {/if}
    </div>
  </div>
{/if}

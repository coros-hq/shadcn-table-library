<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { Check, ChevronDown, Trash2, UserRound, X } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { owners, statuses } from './data'
import type { LeadStatus } from './data'
import { statusDot } from './columns'

export type Notice = { message: string; undo: () => void }

const props = defineProps<{
  count: number
  /** Rows matching the current filter, across every page */
  total: number
  allMatching: boolean
  notice: Notice | null
}>()

const emit = defineEmits<{
  /** Pauses the undo timer while the pointer or focus is on the bar */
  hold: [held: boolean]
  selectAllMatching: []
  clear: []
  assign: [owner: string | null]
  status: [status: LeadStatus]
  delete: []
}>()

const undoButton = ref<InstanceType<typeof Button>>()

// The button the user pressed is gone once the action runs; Undo takes its place
watch(
  () => [props.notice, props.count] as const,
  async ([notice, count]) => {
    if (!notice || count !== 0) return
    await nextTick()
    ;(undoButton.value?.$el as HTMLElement | undefined)?.focus()
  },
)

const focusVisible = (element: Element) => {
  try {
    return element.matches(':focus-visible')
  } catch {
    return false
  }
}

function onFocusIn(event: FocusEvent) {
  // Undo is focused for you after a click; only keyboard focus pauses
  if (focusVisible(event.target as Element)) emit('hold', true)
}

function onFocusOut(event: FocusEvent) {
  const bar = event.currentTarget as HTMLElement
  if (!bar.contains(event.relatedTarget as Node | null)) emit('hold', false)
}

const format = (n: number) => n.toLocaleString('en-US')
</script>

<template>
  <div
    v-if="count > 0 || notice"
    class="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
  >
    <div
      role="toolbar"
      aria-label="Bulk actions"
      class="pointer-events-auto flex max-w-full flex-wrap items-center gap-1 rounded-lg border bg-popover p-1.5 text-sm text-popover-foreground shadow-md animate-in fade-in slide-in-from-bottom-2 duration-200 motion-reduce:animate-none"
      @pointerenter="emit('hold', true)"
      @pointerleave="emit('hold', false)"
      @focusin="onFocusIn"
      @focusout="onFocusOut"
    >
      <template v-if="count > 0">
        <span class="flex items-center gap-1 pl-1.5">
          <span class="tabular-nums" aria-live="polite">
            <span class="font-medium">{{ format(count) }}</span>
            {{ ' ' }}
            <span class="text-muted-foreground">
              {{ allMatching ? `of ${format(total)} ` : '' }}selected
            </span>
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="Clear selection"
            @click="emit('clear')"
          >
            <X />
          </Button>
        </span>

        <Button
          v-if="!allMatching && count < total"
          type="button"
          variant="link"
          size="sm"
          class="px-1.5"
          @click="emit('selectAllMatching')"
        >
          Select all {{ format(total) }} matching
        </Button>

        <span aria-hidden="true" class="mx-1 h-5 w-px bg-border" />

        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button type="button" variant="ghost" size="sm">
              <UserRound />
              Assign
              <ChevronDown class="text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="top">
            <DropdownMenuItem
              v-for="owner in owners"
              :key="owner"
              @select="emit('assign', owner)"
            >
              {{ owner }}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem @select="emit('assign', null)">
              Unassign
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button type="button" variant="ghost" size="sm">
              <Check />
              Status
              <ChevronDown class="text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="top">
            <DropdownMenuItem
              v-for="status in statuses"
              :key="status.value"
              @select="emit('status', status.value)"
            >
              <span
                aria-hidden="true"
                :class="cn('size-2 rounded-full', statusDot[status.value])"
              />
              {{ status.label }}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          class="text-destructive hover:bg-destructive/10 hover:text-destructive"
          @click="emit('delete')"
        >
          <Trash2 />
          Delete
        </Button>
      </template>

      <template v-else-if="notice">
        <span class="px-1.5" role="status">{{ notice.message }}</span>
        <Button
          ref="undoButton"
          type="button"
          variant="outline"
          size="sm"
          @click="notice.undo()"
        >
          Undo
        </Button>
      </template>
    </div>
  </div>
</template>

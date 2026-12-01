<script setup lang="ts">
import { computed } from 'vue'
import { MoreHorizontal } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import type { SavedView } from './views'

const props = defineProps<{
  views: SavedView[]
  activeId: string
  modified: Set<string>
  counts: Map<string, number>
  panelId: string
}>()

const emit = defineEmits<{ select: [id: string]; delete: [id: string] }>()

const tabs: (HTMLButtonElement | null)[] = []

// Arrow keys move between tabs, as in any tablist
function onKeydown(event: KeyboardEvent, index: number) {
  const step = ({ ArrowRight: 1, ArrowLeft: -1 } as Record<string, number>)[
    event.key
  ]
  if (!step) return
  event.preventDefault()
  const next = (index + step + props.views.length) % props.views.length
  emit('select', props.views[next].id)
  tabs[next]?.focus()
}

const activeIsCustom = computed(() =>
  props.views.some((view) => view.id === props.activeId && !view.builtIn),
)
</script>

<template>
  <div class="flex min-w-0 items-center gap-1 overflow-x-auto">
    <div role="tablist" aria-label="Views" class="flex items-center gap-1">
      <button
        v-for="(view, i) in views"
        :key="view.id"
        :ref="(el) => (tabs[i] = el as HTMLButtonElement | null)"
        type="button"
        role="tab"
        :id="`view-tab-${view.id}`"
        :aria-selected="view.id === activeId"
        :aria-controls="panelId"
        :tabindex="view.id === activeId ? 0 : -1"
        :class="
          cn(
            'flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-sm whitespace-nowrap transition-colors',
            view.id === activeId
              ? 'bg-muted text-foreground'
              : 'text-muted-foreground hover:text-foreground',
          )
        "
        @click="emit('select', view.id)"
        @keydown="onKeydown($event, i)"
      >
        {{ view.name }}
        <span class="text-xs text-muted-foreground tabular-nums">
          {{ counts.get(view.id) }}
        </span>
        <span
          v-if="modified.has(view.id)"
          class="size-1.5 rounded-full bg-info"
          title="Unsaved changes"
        >
          <span class="sr-only">, unsaved changes</span>
        </span>
      </button>
    </div>

    <DropdownMenu v-if="activeIsCustom">
      <DropdownMenuTrigger as-child>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="View options"
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem
          variant="destructive"
          @select="emit('delete', activeId)"
        >
          Delete view
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Bell, Plus } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

defineProps<{ name: string }>()

const added = ref(false)
const watching = ref(false)
</script>

<template>
  <div class="flex items-center justify-end gap-1.5">
    <Button
      type="button"
      variant="outline"
      size="icon"
      :aria-pressed="added"
      :aria-label="`${added ? 'Remove' : 'Add'} ${name} ${added ? 'from' : 'to'} the purchase order`"
      :class="
        cn(
          'size-7 rounded-full text-warning hover:text-warning',
          added && 'border-warning bg-warning/10',
        )
      "
      @click="added = !added"
    >
      <Plus :class="cn('size-4 transition-transform', added && 'rotate-45')" />
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon"
      :aria-pressed="watching"
      :aria-label="`${watching ? 'Stop watching' : 'Watch'} stock of ${name}`"
      class="size-7 text-warning hover:text-warning"
      @click="watching = !watching"
    >
      <Bell :class="cn('size-4', watching && 'fill-current')" />
    </Button>
  </div>
</template>

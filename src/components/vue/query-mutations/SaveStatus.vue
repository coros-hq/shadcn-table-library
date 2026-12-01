<script setup lang="ts">
import { AlertCircle, Loader2, RotateCcw } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import type { RowSave, UpdateVars } from './use-projects'

defineProps<{ save: RowSave | undefined }>()
const emit = defineEmits<{ retry: [vars: UpdateVars] }>()
</script>

<template>
  <span
    v-if="save?.state === 'saving'"
    class="flex items-center gap-1.5 text-muted-foreground"
  >
    <Loader2 class="size-3.5 animate-spin motion-reduce:animate-none" />
    Saving…
  </span>
  <span v-else-if="save?.state === 'error'" class="flex items-center gap-2">
    <span class="flex min-w-0 items-center gap-1.5 text-destructive">
      <AlertCircle class="size-3.5 shrink-0" />
      <span class="truncate" :title="save.message">{{ save.message }}</span>
    </span>
    <Button
      type="button"
      variant="ghost"
      size="xs"
      @click="emit('retry', save.vars)"
    >
      <RotateCcw />
      Retry
    </Button>
  </span>
</template>

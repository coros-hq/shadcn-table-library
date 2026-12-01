<script setup lang="ts">
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { statuses } from './data'
import type { ProjectStatus } from './data'

defineProps<{ value: ProjectStatus; label: string }>()
const emit = defineEmits<{ change: [status: ProjectStatus] }>()
</script>

<template>
  <Select
    :model-value="value"
    @update:model-value="(v) => emit('change', v as ProjectStatus)"
  >
    <SelectTrigger size="sm" :aria-label="label" class="w-32">
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      <SelectItem
        v-for="status in statuses"
        :key="status.value"
        :value="status.value"
      >
        {{ status.label }}
      </SelectItem>
    </SelectContent>
  </Select>
</template>

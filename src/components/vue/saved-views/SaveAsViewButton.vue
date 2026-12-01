<script setup lang="ts">
import { ref } from 'vue'
import { Plus } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

const props = defineProps<{ takenNames: string[] }>()
const emit = defineEmits<{ save: [name: string] }>()

const open = ref(false)
const name = ref('')
const error = ref<string | null>(null)

function submit() {
  const trimmed = name.value.trim()
  if (!trimmed) return (error.value = 'Give the view a name')
  if (props.takenNames.some((n) => n.toLowerCase() === trimmed.toLowerCase()))
    return (error.value = 'A view with this name exists')
  emit('save', trimmed)
  open.value = false
  name.value = ''
  error.value = null
}

function onOpenChange(next: boolean) {
  open.value = next
  if (!next) error.value = null
}
</script>

<template>
  <Popover :open="open" @update:open="onOpenChange">
    <PopoverTrigger as-child>
      <Button type="button" variant="outline" size="sm">
        <Plus />
        Save as view
      </Button>
    </PopoverTrigger>
    <PopoverContent align="end" class="w-72">
      <form class="space-y-3" novalidate @submit.prevent="submit">
        <div class="space-y-1.5">
          <label for="view-name" class="text-sm font-medium">View name</label>
          <Input
            id="view-name"
            :model-value="name"
            autofocus
            placeholder="e.g. Needs review"
            :aria-invalid="error ? true : undefined"
            :aria-describedby="error ? 'view-name-error' : undefined"
            @update:model-value="
              (v) => {
                name = String(v)
                error = null
              }
            "
          />
          <p v-if="error" id="view-name-error" class="text-xs text-destructive">
            {{ error }}
          </p>
        </div>
        <p class="text-xs text-muted-foreground">
          Saves the current filters, sort, columns and density.
        </p>
        <div class="flex justify-end">
          <Button type="submit" size="sm">Save view</Button>
        </div>
      </form>
    </PopoverContent>
  </Popover>
</template>

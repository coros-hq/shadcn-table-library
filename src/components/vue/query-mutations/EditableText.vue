<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

/**
 * A text field that saves on Enter or blur and reverts on Escape. Outside of
 * editing it shows the cached value, so a rollback or refetch shows up in it.
 */
const props = withDefaults(
  defineProps<{
    value: string | number
    label: string
    format?: (value: any) => string
    parse: (raw: string) => string | number | null
    class?: string
  }>(),
  { format: String, class: '' },
)

const emit = defineEmits<{ save: [next: string | number] }>()

const draft = ref<string | null>(null)
const invalid = ref(false)
// onMutate awaits cancelQueries, so the cache changes a tick after a save;
// show the saved value until it does, rather than flashing the old one
const sent = ref<{ next: string | number; from: string | number } | null>(null)
// Once the cache moves (optimistic write, then maybe a rollback), follow it
watch(
  () => props.value,
  (value) => {
    if (sent.value && sent.value.from !== value) sent.value = null
  },
)
const shown = computed(() =>
  sent.value && sent.value.from === props.value ? sent.value.next : props.value,
)

function commit() {
  if (draft.value === null) return
  const next = props.parse(draft.value)
  if (next === null) {
    invalid.value = true
    return
  }
  invalid.value = false
  draft.value = null
  if (next !== props.value) {
    sent.value = { next, from: props.value }
    emit('save', next)
  }
}

function cancel() {
  draft.value = null
  invalid.value = false
}
</script>

<template>
  <Input
    :model-value="draft ?? format(shown)"
    :aria-label="label"
    :aria-invalid="invalid || undefined"
    :class="
      cn(
        'h-8 border-transparent bg-transparent shadow-none hover:border-input focus-visible:border-ring dark:bg-transparent',
        props.class,
      )
    "
    @update:model-value="(v) => (draft = String(v))"
    @blur="commit"
    @keydown.enter="commit"
    @keydown.esc="cancel"
  />
</template>

<script lang="ts">
  import { Input } from '$lib/components/ui/input/index.js'
  import { cn } from '$lib/utils.js'

  /**
   * A text field that saves on Enter or blur and reverts on Escape. Outside
   * of editing it shows the cached value, so a rollback or refetch shows up
   * in it.
   */
  type Props = {
    value: string | number
    label: string
    format?: (value: any) => string
    parse: (raw: string) => string | number | null
    onsave: (next: string | number) => void
    class?: string
  }

  let {
    value,
    label,
    format = String,
    parse,
    onsave,
    class: className = '',
  }: Props = $props()

  let draft = $state<string | null>(null)
  let invalid = $state(false)
  // onMutate awaits cancelQueries, so the cache changes a tick after a save;
  // show the saved value until it does, rather than flashing the old one
  let sent = $state.raw<{ next: string | number; from: string | number } | null>(
    null,
  )
  // Once the cache moves (optimistic write, then maybe a rollback), follow it
  $effect.pre(() => {
    if (sent && sent.from !== value) sent = null
  })
  const shown = $derived(sent && sent.from === value ? sent.next : value)

  function commit() {
    if (draft === null) return
    const next = parse(draft)
    if (next === null) {
      invalid = true
      return
    }
    invalid = false
    draft = null
    if (next !== value) {
      sent = { next, from: value }
      onsave(next)
    }
  }
</script>

<Input
  value={draft ?? format(shown)}
  aria-label={label}
  aria-invalid={invalid || undefined}
  oninput={(event) => (draft = event.currentTarget.value)}
  onblur={commit}
  onkeydown={(event) => {
    if (event.key === 'Enter') commit()
    if (event.key === 'Escape') {
      draft = null
      invalid = false
    }
  }}
  class={cn(
    'h-8 border-transparent bg-transparent shadow-none hover:border-input focus-visible:border-ring dark:bg-transparent',
    className,
  )}
/>

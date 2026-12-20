<script lang="ts">
  import { tick } from 'svelte'
  import { getCoreRowModel } from '@tanstack/table-core'
  import { createSvelteTable } from '$lib/components/ui/data-table/data-table.svelte.js'
  import {
    people,
    personById,
    firstName,
    fields,
    fieldLabels,
    formatValue,
    owners,
    statuses,
    priorities,
    type Field,
    type Task,
  } from './data'
  import {
    createRoom,
    advance,
    edit,
    lockedBy,
    sameCell,
    isFresh,
    formatAgo,
    TICK,
    type CellRef,
  } from './presence'

  let room = $state.raw(createRoom())
  let selected = $state<CellRef | null>(null)
  let editing = $state(false)
  let paused = $state(false)
  let notice = $state('')
  let grid: HTMLTableElement
  const latest = $derived(room.activity[0])
  const choices: Partial<Record<Field, { value: string; label: string }[]>> = {
    owner: owners.map((value) => ({ value, label: value })),
    status: statuses,
    priority: priorities,
  }
  const table = createSvelteTable<Task>({
    get data() {
      return room.tasks
    },
    columns: fields.map((accessorKey) => ({ accessorKey })),
    getRowId: (task) => task.id,
    getCoreRowModel: getCoreRowModel(),
  })

  $effect(() => {
    if (paused) return
    const timer = setInterval(
      () => (room = advance(room, editing ? selected : null)),
      TICK,
    )
    return () => clearInterval(timer)
  })

  function select(cell: CellRef, start = false) {
    selected = cell
    const peer = lockedBy(room, cell)
    notice =
      start && peer
        ? firstName(personById(peer.id)) + ' is editing this cell.'
        : ''
    editing = start && !peer
  }

  function focusEditor(node: HTMLElement) {
    node.focus()
    if (node instanceof HTMLInputElement) node.select()
  }

  async function finish(raw?: string, restore = true) {
    if (!editing || !selected) return
    editing = false
    if (raw?.trim()) {
      const value =
        selected.field === 'estimate'
          ? Math.min(99, Math.max(0, Math.round(Number(raw))))
          : raw.trim()
      room = edit(room, selected, value)
    }
    await tick()
    if (restore)
      grid?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus()
  }

  function navigate(event: KeyboardEvent, row: number, col: number) {
    const moves: Record<string, number[]> = {
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
    }
    const move = moves[event.key]
    if (event.key === 'Enter') {
      event.preventDefault()
      select({ rowId: room.tasks[row].id, field: fields[col] }, true)
    } else if (move) {
      event.preventDefault()
      grid.rows[row + 1 + move[0]]?.cells[col + move[1]]
        ?.querySelector('button')
        ?.focus()
    }
  }

  function editorKey(
    event: KeyboardEvent & {
      currentTarget: HTMLInputElement | HTMLSelectElement
    },
  ) {
    if (event.key === 'Escape') finish()
    if (event.key === 'Enter') finish(event.currentTarget.value)
  }
</script>

<div class="flex flex-wrap items-center gap-3 text-sm">
  {#each people as person}
    {@const peer = room.peers.find((p) => p.id === person.id)}
    {@const at = peer?.cell ?? selected}
    <span style:color={person.color}>
      {firstName(person)}
      {peer?.typing || (!peer && editing) ? 'editing' : ''}
      {at ? at.rowId + ' · ' + fieldLabels[at.field] : 'viewing'}
    </span>
  {/each}
  <button
    class="ml-auto rounded border px-3 py-1"
    aria-pressed={paused}
    onclick={() => (paused = !paused)}
  >
    {paused ? 'Resume' : 'Pause updates'}
  </button>
  <button
    onclick={() => {
      room = createRoom()
      selected = null
      editing = false
      notice = ''
    }}
  >
    Reset demo
  </button>
</div>
<div class="my-3 overflow-auto rounded-lg border">
  <table bind:this={grid} class="w-full whitespace-nowrap text-left text-sm">
    <thead>
      <tr>
        {#each fields as field}<th>{fieldLabels[field]}</th>{/each}<th>
          Updated
        </th>
      </tr>
    </thead>
    <tbody>
      {#each table.getRowModel().rows as row, i (row.id)}
        {@const task = row.original}
        {@const author = personById(task.updatedBy)}
        <tr
          class="border-t"
          style:background={isFresh(task, room.now)
            ? 'color-mix(in oklch, ' + author.color + ' 12%, transparent)'
            : undefined}
        >
          {#each fields as field, j}
            {@const cell = { rowId: task.id, field }}
            {@const active = sameCell(selected, cell)}
            {@const options = choices[field]}
            {@const label = fieldLabels[field] + ' for ' + task.title}
            <td class="relative">
              {#if active && editing}
                {#if options}
                  <select
                    use:focusEditor
                    aria-label={label}
                    value={task[field]}
                    onchange={(e) => finish(e.currentTarget.value)}
                    onblur={() => finish(undefined, false)}
                    onkeydown={editorKey}
                  >
                    {#each options as option}<option value={option.value}>
                        {option.label}
                      </option>{/each}
                  </select>
                {:else}
                  <input
                    use:focusEditor
                    aria-label={label}
                    type={field === 'estimate' ? 'number' : 'text'}
                    value={task[field]}
                    onkeydown={editorKey}
                    onblur={(e) => finish(e.currentTarget.value, false)}
                  />
                {/if}
              {:else}
                <button
                  class="w-full text-left"
                  class:ring-2={active}
                  tabindex={active || (!selected && !i && !j) ? 0 : -1}
                  onfocus={() => select(cell)}
                  onclick={() => select(cell)}
                  ondblclick={() => select(cell, true)}
                  onkeydown={(e) => navigate(e, i, j)}
                >
                  {formatValue(field, task[field])}
                </button>
              {/if}
              {#each room.peers.filter( (p) => sameCell(p.cell, cell) ) as peer (peer.id)}
                {@const person = personById(peer.id)}
                <span
                  class="pointer-events-none absolute inset-0 border-2"
                  style:color={person.color}
                >
                  <span
                    class="absolute z-10"
                    style:left={peer.pointer.x * 100 + '%'}
                    style:top={peer.pointer.y * 100 + '%'}
                  >
                    ◥<span
                      class="rounded px-1 text-xs text-white"
                      style:background={person.color}
                    >
                      {firstName(person)}{peer.typing ? ' …' : ''}
                    </span>
                  </span>
                </span>
              {/each}
            </td>
          {/each}
          <td class="px-3 text-xs">
            {firstName(author)} · {formatAgo(room.now - task.updatedAt)}
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
<p class="text-xs text-muted-foreground">
  {#if latest}
    {firstName(personById(latest.by))} set {fieldLabels[latest.field]} to {formatValue(
      latest.field,
      latest.value,
    )} on {latest.rowId} · {formatAgo(room.now - latest.at)}
  {:else}
    Click a cell or use the arrow keys. Enter or double-click to edit.
  {/if}
</p>
<p role="status">{notice}</p>

<style>
  th,
  td button,
  input,
  select {
    padding: 0.75rem;
  }
  input,
  select {
    width: 100%;
    background: var(--background);
  }
</style>

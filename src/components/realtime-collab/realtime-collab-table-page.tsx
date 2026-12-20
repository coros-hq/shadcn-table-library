import { ComponentPreview } from '#/components/docs/component-preview.tsx'
import { DocsLayout } from '#/components/docs/docs-layout.tsx'
import { CodeBlock } from '#/components/docs/code-block.tsx'
import { InstallCommand } from '#/components/docs/copy-install-command.tsx'
import dataSource from './data.ts?raw'
import presenceSource from './presence.ts?raw'
import columnsSource from './columns.tsx?raw'
import cellEditorSource from './cell-editor.tsx?raw'
import peerCursorsSource from './peer-cursors.tsx?raw'
import dataTableSource from './data-table.tsx?raw'
import indexSource from './index.tsx?raw'
import { RealtimeCollabDemo } from './index'

import demoSource from '../svelte/realtime-collab/RealtimeCollabDemo.svelte?raw'

const dir = 'src/lib/components/realtime-collab'
const svelteFiles = [
  { path: `${dir}/RealtimeCollabDemo.svelte`, code: demoSource },
  { path: `${dir}/data.ts`, code: dataSource },
  { path: `${dir}/presence.ts`, code: presenceSource },
]

const files = [
  { path: 'src/components/realtime-collab/data.ts', code: dataSource },
  { path: 'src/components/realtime-collab/presence.ts', code: presenceSource },
  { path: 'src/components/realtime-collab/columns.tsx', code: columnsSource },
  {
    path: 'src/components/realtime-collab/cell-editor.tsx',
    code: cellEditorSource,
  },
  {
    path: 'src/components/realtime-collab/peer-cursors.tsx',
    code: peerCursorsSource,
  },
  {
    path: 'src/components/realtime-collab/data-table.tsx',
    code: dataTableSource,
  },
  { path: 'src/components/realtime-collab/index.tsx', code: indexSource },
]

const steps = [
  {
    title: 'Presence is a cell, a pointer and a typing flag',
    description:
      'Each person in the room reports the cell they have selected, where their pointer sits inside it, and whether they are typing there. The demo plays them from a seeded script; in your app they come from Liveblocks, Yjs awareness or your own websocket.',
    file: 'src/components/realtime-collab/presence.ts',
    code: `interface Peer {
  id: string
  cell: { rowId: string; field: Field }
  pointer: { x: number; y: number }
  typing: number
}`,
  },
  {
    title: 'Selections are rings in each person’s color',
    description:
      'A cell someone else has selected gets an inset ring in their color and a name tag on its top edge. Your own selection is an outline that sits inside their ring, so a shared cell shows both. The tag reads "is editing…" while they type, and screen readers get the same text.',
    file: 'src/components/realtime-collab/data-table.tsx',
    code: `style={{ boxShadow: \`inset 0 0 0 \${mine ? 4 : 2}px \${first.color}\` }}
className={cn(mine && 'outline-2 -outline-offset-2 outline-foreground')}`,
  },
  {
    title: 'Cursors are placed relative to cells, not pixels',
    description:
      'A pointer is sent as a position inside a cell, then measured against that cell here. It lands on the right cell at any width or horizontal scroll, and glides between cells with a 300ms transform that is turned off for reduced motion.',
    file: 'src/components/realtime-collab/peer-cursors.tsx',
    code: `const box = cell.getBoundingClientRect()
next[peer.id] = {
  x: box.left - frame.left + box.width * peer.pointer.x,
  y: box.top - frame.top + box.height * peer.pointer.y,
}`,
  },
  {
    title: 'Rows light up in the editor’s color',
    description:
      'When someone else changes a row, it takes a soft wash of their color for about a second and fades out, and the Last edit column says who and when. The color is never the only signal. getRowId keeps your selection on the same task while edits stream in.',
    file: 'src/components/realtime-collab/data-table.tsx',
    code: `style={fresh ? {
  backgroundColor: \`color-mix(in oklch, \${editor.color} 12%, transparent)\`,
} : undefined}`,
  },
  {
    title: 'A cell being edited is locked',
    description:
      'Nobody starts typing in the cell you are editing, and you cannot open a cell while someone else types in it; you get a message instead. Updates can be paused, since content that changes on its own should never be impossible to stop.',
    file: 'src/components/realtime-collab/presence.ts',
    code: `export function edit(room: Room, cell: CellRef, value: Task[Field]) {
  if (lockedBy(room, cell)) return room
  // …
}`,
  },
]

export function RealtimeCollabPreview() {
  return (
    <ComponentPreview
      preview={<RealtimeCollabDemo />}
      files={files}
      svelteFiles={svelteFiles}
      svelteDeps={{ npm: [], shadcn: [], adapter: true }}
    />
  )
}

export function RealtimeCollabTablePage() {
  return (
    <DocsLayout>
      <section className="space-y-4">
        <div>
          <h1 className="text-3xl font-normal tracking-tight text-balance sm:text-4xl">
            Shadcn Realtime Collaborative Table
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground text-balance">
            A table several people edit at once. You see their cursors and the
            cells they have selected, rows light up in their color as their
            edits arrive, and a cell someone is typing in stays locked until
            they finish.
          </p>
        </div>

        <InstallCommand name="realtime-collab-table" />

        <RealtimeCollabPreview />

        <div className="space-y-4">
          <h2 className="text-xl font-medium tracking-tight">How it works</h2>
          <div className="divide-y rounded-lg border">
            {steps.map((step, i) => (
              <div key={step.title} className="p-4">
                <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <span className="text-muted-foreground">{i + 1}.</span>
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {step.description}
                </p>
                <CodeBlock
                  filename={step.file}
                  code={step.code}
                  className="mt-3"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </DocsLayout>
  )
}

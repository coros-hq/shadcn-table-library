'use client'

import { useEffect, useState } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { Check, Copy } from 'lucide-react'

import { useStoredFramework } from '#/components/docs/framework-toggle.tsx'
import { SVELTE_ITEMS, SVELTE_V9_ITEMS } from '#/lib/svelte-items.ts'
import { VUE_ITEMS } from '#/lib/vue-items.ts'
import { Button } from '#/components/ui/button.tsx'
import { Tabs, TabsList, TabsTrigger } from '#/components/ui/tabs.tsx'

const REGISTRY_BASE_URL = 'https://www.shad-table.dev/r'

type Method = 'shadcn' | 'cli' | 'agent'

// One choice for every install command on the site, remembered across pages
const METHOD_KEY = 'shad-table:install-method'
const METHOD_EVENT = 'shad-table:install-method-change'

function readMethod(): Method {
  try {
    const saved = localStorage.getItem(METHOD_KEY)
    return saved === 'cli' || saved === 'agent' ? saved : 'shadcn'
  } catch {
    return 'shadcn'
  }
}

const methodTrigger =
  'h-6 flex-none rounded px-2 font-mono text-[11px] font-normal text-inset-muted hover:text-inset-foreground focus-visible:ring-inset-foreground/40 data-[state=active]:bg-inset-foreground/10 data-[state=active]:text-inset-foreground data-[state=active]:shadow-none'

interface InstallCommandProps {
  name: string
  /** Full override for the command text — for registry items that don't live at REGISTRY_BASE_URL (e.g. a third-party registry). When set, `name` is ignored and there is no CLI tab. */
  command?: string
}

export function InstallCommand({
  name,
  command: commandOverride,
}: InstallCommandProps) {
  const [copied, setCopied] = useState(false)
  // Start on shadcn so server and client markup match, then apply the saved choice
  const [method, setMethod] = useState<Method>('shadcn')
  const isV9 = useRouterState({
    select: (s) =>
      s.location.pathname === '/v9' || s.location.pathname.startsWith('/v9/'),
  })

  useEffect(() => {
    setMethod(readMethod())
    const sync = (event: Event) => {
      const next = (event as CustomEvent<string>).detail
      if (next === 'shadcn' || next === 'cli' || next === 'agent')
        setMethod(next)
    }
    window.addEventListener(METHOD_EVENT, sync)
    return () => window.removeEventListener(METHOD_EVENT, sync)
  }, [])

  function changeMethod(next: string) {
    if (next !== 'shadcn' && next !== 'cli' && next !== 'agent') return
    setMethod(next)
    try {
      localStorage.setItem(METHOD_KEY, next)
    } catch {
      // storage unavailable; the choice just won't persist
    }
    window.dispatchEvent(new CustomEvent(METHOD_EVENT, { detail: next }))
  }

  // The React | Vue | Svelte choice from the example previews applies here too
  const framework = useStoredFramework()
  const svelte = framework === 'svelte' && SVELTE_ITEMS.has(name)
  // Some tables have a v8 Svelte port only; it still installs on its own
  const svelteV9 = isV9 && SVELTE_V9_ITEMS.has(name)
  // Vue ports are TanStack Table v8 only, so v9 pages keep the React command
  const vue = framework === 'vue' && !isV9 && VUE_ITEMS.has(name)

  const command =
    commandOverride ??
    (method === 'agent'
      ? `Use the shad-table skill to add the ${name} table to my app${isV9 ? ' (TanStack Table v9)' : ''}`
      : method === 'cli'
        ? `npx shad-table add ${name}${isV9 ? ' --v9' : ''}`
        : vue
          ? `npx shadcn-vue@latest add ${REGISTRY_BASE_URL}/${name}-vue.json`
          : svelte
            ? `npx shadcn-svelte@latest add ${REGISTRY_BASE_URL}/${name}${svelteV9 ? '-v9' : ''}-svelte.json`
            : `npx shadcn add ${REGISTRY_BASE_URL}/${name}${isV9 ? '-v9' : ''}.json`)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(command)
    } catch {
      // clipboard blocked (insecure context or denied); don't claim success
      return
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="flex items-center gap-3 rounded-lg bg-inset px-4 py-2 text-inset-foreground">
      {commandOverride ? null : (
        <Tabs value={method} onValueChange={changeMethod} className="-ml-2">
          <TabsList
            aria-label="Install with"
            className="h-auto gap-0.5 bg-transparent p-0"
          >
            <TabsTrigger value="shadcn" className={methodTrigger}>
              shadcn
            </TabsTrigger>
            <TabsTrigger
              value="cli"
              className={methodTrigger}
              title="shad-table CLI: also offers a Storybook story. Works in React, Vue and Svelte projects"
            >
              CLI
            </TabsTrigger>
            <TabsTrigger
              value="agent"
              className={methodTrigger}
              title="Ask your AI agent: needs the shad-table skill (shad-table.dev/ai-skill)"
            >
              Agent
            </TabsTrigger>
          </TabsList>
        </Tabs>
      )}
      <code
        tabIndex={0}
        className="min-w-0 flex-1 overflow-x-auto rounded-sm font-mono text-xs whitespace-nowrap text-inset-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <span className="text-inset-muted select-none">
          {method === 'agent' ? '> ' : '$ '}
        </span>
        <span className="select-all">{command}</span>
      </code>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={
          copied
            ? 'Copied'
            : method === 'agent'
              ? 'Copy prompt'
              : 'Copy install command'
        }
        onClick={handleCopy}
        className="size-7 shrink-0 text-inset-muted hover:bg-inset-foreground/10 hover:text-inset-foreground"
      >
        {copied ? (
          <Check className="size-3.5" />
        ) : (
          <Copy className="size-3.5" />
        )}
      </Button>
    </div>
  )
}
